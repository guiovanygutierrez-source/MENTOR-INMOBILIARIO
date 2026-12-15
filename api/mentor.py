from datetime import datetime, timezone
from http.server import BaseHTTPRequestHandler
import json
import urllib.error
import urllib.request

from mentor_access import (
    GuardError, MAX_PROVIDER_BODY_BYTES, OFFLINE_ERROR, byok_key, charge_budget,
    model_name, open_trusted, read_json, shared_key, validated_question,
    verified_user, write_json,
)
from mentor_server import build_gemini_body, parse_gemini_result


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            user_id = verified_user(self.headers)
            question, web_search = validated_question(self)
            own_key = byok_key(self.headers)
            key = own_key or shared_key()
            model = model_name()
            if not key or not model:
                raise GuardError(503, OFFLINE_ERROR)
            charge_budget(user_id, "byok" if own_key else "shared")
        except GuardError as error:
            return write_json(self, error.status, {"error": error.message})

        # This release sends exactly one question, never chat history or profile.
        body = build_gemini_body([], question, web_search=web_search)
        request = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
            data=json.dumps(body).encode("utf-8"),
            headers={"x-goog-api-key": key, "Content-Type": "application/json"},
            method="POST",
        )
        try:
            with open_trusted(request, timeout=28) as upstream:
                if upstream.status != 200:
                    return write_json(self, 502, {"error": OFFLINE_ERROR})
                result = read_json(upstream, MAX_PROVIDER_BODY_BYTES)
            parsed = parse_gemini_result(result, web_search_requested=web_search)
            parsed.update(provider="gemini", checkedAt=datetime.now(timezone.utc).isoformat(timespec="seconds"))
            return write_json(self, 200, parsed)
        except urllib.error.HTTPError as error:
            if error.code == 429:
                message = ("Google Search no está disponible por cuota o facturación. No generé una respuesta web."
                           if web_search else "Gemini alcanzó su límite temporal. Puedes usar el mentor local.")
                return write_json(self, 429, {"error": message})
            if own_key and error.code in (400, 401, 403):
                return write_json(self, 502, {"error": "Gemini rechazó la consulta o la llave. Revisa tu configuración de Gemini."})
            return write_json(self, 502, {"error": OFFLINE_ERROR})
        except (OSError, ValueError, TypeError, RecursionError):
            return write_json(self, 502, {"error": OFFLINE_ERROR})
