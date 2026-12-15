"""Authentication and persistent budgets for the deployed Mentor API."""
import hashlib
import json
import os
import re
import time
import unicodedata
import urllib.error
import urllib.request
from urllib.parse import urlsplit
from uuid import UUID

MAX_BODY_BYTES = 13_000
MAX_QUESTION = 2_000
MAX_PROVIDER_BODY_BYTES = 262_144

AUTH_ERROR = "Inicia sesión para usar Gemini."
OFFLINE_ERROR = "Gemini no está disponible en este momento. Puedes usar el mentor local."
LIMIT_ERROR = "Se alcanzó el límite de consultas a Gemini. Puedes usar el mentor local."
PRIVATE_ERROR = "Quita los datos personales o credenciales antes de usar Gemini. No envié la consulta."

_USER_TOKEN = re.compile(r"Bearer ([\w-]+\.[\w-]+\.[\w-]+)", re.ASCII | re.IGNORECASE)
_KEY = re.compile(r"[A-Za-z0-9_-]{1,128}")
_MODEL = re.compile(r"[A-Za-z0-9][A-Za-z0-9._-]{0,79}")
_ID_LABEL = r"(?:c[eé]dula|\bcc\b|\bnit\b|matr[ií]cula(?:\s+inmobiliaria)?|folio(?:\s+de\s+matr[ií]cula)?|n[uú]mero\s+de\s+cuenta|cuenta\s+bancaria)"
_ID_NUMBER = r"\d[\d .\-]{4,22}\d"
_PRIVATE_PATTERNS = (
    re.compile(rf"{_ID_LABEL}[^\d]{{0,14}}{_ID_NUMBER}|{_ID_NUMBER}[^\d]{{0,14}}{_ID_LABEL}", re.I),
    re.compile(r"[\w.%+\-]+@[\w.\-]+\.[A-Za-z]{2,}"),
    re.compile(r"(?<!\d)(?:\+?57[ .\-]?)?3\d(?:[ .\-]?\d){8}(?!\d)"),
    re.compile(r"\b(?:clave|contrase(?:n|ñ)a|password|token|c[oó]digo\s+(?:otp|de verificaci[oó]n|de seguridad))\s*(?:es\s+|[:=#]\s*)\S{4,}", re.I),
    re.compile(r"\b(?:AIza[A-Za-z0-9_-]{20,}|eyJ[A-Za-z0-9_-]+\.eyJ[A-Za-z0-9_-]+\.[A-Za-z0-9_-]+)"),
)


class GuardError(Exception):
    def __init__(self, status, message):
        super().__init__(message)
        self.status = status
        self.message = message


class _RejectRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


_NO_REDIRECT = urllib.request.build_opener(_RejectRedirect())


def open_trusted(request, timeout):
    """Do not forward Authorization or API keys to a redirect target."""
    return _NO_REDIRECT.open(request, timeout=timeout)


def read_json(response, limit):
    content = response.read(limit + 1)
    if len(content) > limit:
        raise ValueError("response exceeds bound")
    return json.loads(content)


def _trusted_base(value, suffix):
    try:
        url = urlsplit(value)
        host = url.hostname or ""
        if (url.scheme == "https" and host.endswith(suffix) and host != suffix
                and re.fullmatch(r"[a-z0-9.-]+", host)
                and not (url.username or url.password or url.port or url.query or url.fragment)
                and url.path in ("", "/")):
            return f"https://{host}"
    except ValueError:
        pass
    return None


def _auth_config():
    origin = _trusted_base(os.environ.get("NEXT_PUBLIC_SUPABASE_URL", "").strip(), ".supabase.co")
    key = os.environ.get("NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "").strip()
    # The app already exposes this project credential; accept publishable keys only.
    if not origin or not re.fullmatch(r"sb_publishable_[A-Za-z0-9_-]{8,200}", key):
        return None
    return origin, key


def _rate_config():
    origin = _trusted_base(os.environ.get("UPSTASH_REDIS_REST_URL", "").strip(), ".upstash.io")
    key = os.environ.get("UPSTASH_REDIS_REST_TOKEN", "").strip()
    if not origin or not re.fullmatch(r"[A-Za-z0-9_.-]{8,1024}", key):
        return None
    return origin, key


def rate_configured():
    return bool(_auth_config() and _rate_config())


def model_name():
    value = os.environ.get("GEMINI_MODEL", "gemini-3.5-flash-lite").strip()
    return value if _MODEL.fullmatch(value) else None


def shared_key():
    value = os.environ.get("GEMINI_API_KEY", "").strip()
    return value if _KEY.fullmatch(value) else None


def byok_key(headers, required=False):
    keys = headers.get_all("x-gemini-api-key") or []
    if not keys and not required:
        return None
    if len(keys) != 1 or not _KEY.fullmatch(keys[0].strip()):
        raise GuardError(400, "Pega una llave Gemini válida.")
    return keys[0].strip()


def verified_user(headers):
    credentials = headers.get_all("Authorization") or []
    if (len(credentials) != 1 or len(credentials[0]) > 4096
            or not _USER_TOKEN.fullmatch(credentials[0])):
        raise GuardError(401, AUTH_ERROR)
    config = _auth_config()
    if not config:
        raise GuardError(503, OFFLINE_ERROR)
    origin, key = config
    bearer = _USER_TOKEN.fullmatch(credentials[0]).group(1)
    request = urllib.request.Request(f"{origin}/auth/v1/user", headers={
        "apikey": key, "Authorization": f"Bearer {bearer}", "Accept": "application/json"
    }, method="GET")
    try:
        with open_trusted(request, timeout=4) as response:
            if response.status != 200:
                raise GuardError(503, OFFLINE_ERROR)
            user = read_json(response, 65_536)
    except urllib.error.HTTPError as error:
        if error.code in (401, 403):
            raise GuardError(401, AUTH_ERROR) from None
        raise GuardError(503, OFFLINE_ERROR) from None
    except (OSError, ValueError, RecursionError):
        raise GuardError(503, OFFLINE_ERROR) from None
    if (not isinstance(user, dict) or user.get("role") != "authenticated"
            or user.get("is_anonymous") is not False or not isinstance(user.get("id"), str)):
        raise GuardError(401, AUTH_ERROR)
    try:
        return str(UUID(user["id"]))
    except ValueError:
        raise GuardError(401, AUTH_ERROR) from None


# Check all applicable budgets atomically, then charge once before calling Google.
# Use one stable Redis hash tag for the grouping. Failed model requests still count.
_BUDGET_LUA = """
for i = 1, #KEYS do
  local used = tonumber(redis.call('GET', KEYS[i]) or '0')
  if used >= tonumber(ARGV[(i - 1) * 2 + 1]) then return 0 end
end
for i = 1, #KEYS do
  local count = redis.call('INCR', KEYS[i])
  if count == 1 then redis.call('EXPIRE', KEYS[i], tonumber(ARGV[(i - 1) * 2 + 2])) end
end
return 1
""".strip()


def charge_budget(user_id, kind):
    config = _rate_config()
    if config is None:
        raise GuardError(503, OFFLINE_ERROR)
    origin, token = config
    now = int(time.time())
    hour, day = now // 3600, now // 86400
    # Supabase auth ID alone is never sent to the rate store.
    opaque_id = hashlib.sha256(f"mentor-v1:{user_id}".encode()).hexdigest()
    prefix = "mentor:{gemini-v1}"
    hour_ttl, day_ttl = 3600 - now % 3600 + 5, 86400 - now % 86400 + 5
    if kind == "configure":
        limits = [
            (f"{prefix}:setup:u:{opaque_id}:h:{hour}", 4, hour_ttl),
            (f"{prefix}:setup:d:{day}", 80, day_ttl),
        ]
    elif kind in ("shared", "byok"):
        limits = [
            (f"{prefix}:ask:u:{opaque_id}:h:{hour}", 12, hour_ttl),
            (f"{prefix}:ask:u:{opaque_id}:d:{day}", 24, day_ttl),
            (f"{prefix}:ask:d:{day}", 250, day_ttl),
        ]
        if kind == "shared":
            limits.append((f"{prefix}:shared:d:{day}", 100, day_ttl))
    else:
        raise GuardError(503, OFFLINE_ERROR)
    command = ["EVAL", _BUDGET_LUA, len(limits), *[row[0] for row in limits],
               *[str(value) for row in limits for value in row[1:]]]
    request = urllib.request.Request(origin, data=json.dumps(command).encode("utf-8"), headers={
        "Authorization": f"Bearer {token}", "Content-Type": "application/json"
    }, method="POST")
    try:
        with open_trusted(request, timeout=3) as response:
            if response.status != 200:
                raise GuardError(503, OFFLINE_ERROR)
            result = read_json(response, 4096)
    except (OSError, ValueError, RecursionError):
        raise GuardError(503, OFFLINE_ERROR) from None
    if not isinstance(result, dict) or "error" in result or type(result.get("result")) is not int:
        raise GuardError(503, OFFLINE_ERROR)
    if result["result"] == 0:
        raise GuardError(429, LIMIT_ERROR)
    if result["result"] != 1:
        raise GuardError(503, OFFLINE_ERROR)


def contains_sensitive(question):
    # Detect common clear-text identifiers and secrets; not an anonymization guarantee.
    text = unicodedata.normalize("NFKC", question)
    text = "".join(char for char in text if unicodedata.category(char) != "Cf")
    return any(pattern.search(text) for pattern in _PRIVATE_PATTERNS)


def _unique_json_object(fields):
    result = {}
    for key, value in fields:
        if key in result:
            raise ValueError("duplicate field")
        result[key] = value
    return result


def validated_question(handler):
    contents = handler.headers.get_all("Content-Type") or []
    if (len(contents) != 1 or contents[0].split(";", 1)[0].strip().lower() != "application/json"):
        raise GuardError(415, "Envía la consulta como JSON.")
    lengths = handler.headers.get_all("Content-Length") or []
    if len(lengths) != 1 or not re.fullmatch(r"[0-9]{1,8}", lengths[0]):
        raise GuardError(400, "No pude leer la consulta.")
    size = int(lengths[0])
    if not 1 <= size <= MAX_BODY_BYTES:
        raise GuardError(413, "La consulta está vacía o supera el límite permitido.")
    try:
        raw = handler.rfile.read(size)
        if len(raw) != size:
            raise ValueError("incomplete body")
        data = json.loads(raw.decode("utf-8"), object_pairs_hook=_unique_json_object)
    except (ValueError, RecursionError):
        raise GuardError(400, "No pude leer la consulta.") from None
    if not isinstance(data, dict) or set(data) - {"question", "webSearch"}:
        raise GuardError(400, "Envía solo la pregunta actual y la opción de búsqueda web.")
    question, web = data.get("question"), data.get("webSearch", False)
    if (not isinstance(question, str) or len(question) > MAX_QUESTION or not question.strip()
            or any(0xD800 <= ord(ch) <= 0xDFFF or (ord(ch) < 32 and ch not in "\t\r\n") for ch in question)
            or type(web) is not bool):
        raise GuardError(400, "Escribe una consulta de hasta 2.000 caracteres y revisa la opción de búsqueda.")
    question = question.strip()
    if contains_sensitive(question):
        raise GuardError(400, PRIVATE_ERROR)
    return question, web


def write_json(handler, status, value):
    body = json.dumps(value, ensure_ascii=False).encode("utf-8")
    handler.send_response(status)
    handler.send_header("Content-Type", "application/json; charset=utf-8")
    handler.send_header("Cache-Control", "no-store, private")
    handler.send_header("X-Content-Type-Options", "nosniff")
    handler.send_header("Referrer-Policy", "no-referrer")
    handler.send_header("Content-Length", str(len(body)))
    if status == 401:
        handler.send_header("WWW-Authenticate", "Bearer")
    handler.end_headers()
    handler.wfile.write(body)
