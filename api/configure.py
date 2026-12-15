from http.server import BaseHTTPRequestHandler
import urllib.error
import urllib.request

from mentor_access import (
    GuardError, OFFLINE_ERROR, byok_key, charge_budget, model_name, open_trusted,
    read_json, verified_user, write_json,
)


class handler(BaseHTTPRequestHandler):
    def do_POST(self):
        try:
            user_id = verified_user(self.headers)
            key = byok_key(self.headers, required=True)
            model = model_name()
            if model is None:
                raise GuardError(503, OFFLINE_ERROR)
            charge_budget(user_id, "configure")
        except GuardError as error:
            return write_json(self, error.status, {"error": error.message})

        request = urllib.request.Request(
            f"https://generativelanguage.googleapis.com/v1beta/models/{model}",
            headers={"x-goog-api-key": key}, method="GET",
        )
        try:
            with open_trusted(request, timeout=8) as upstream:
                if upstream.status != 200:
                    return write_json(self, 502, {"error": "Google no pudo validar la llave."})
                result = read_json(upstream, 32_768)
            if not isinstance(result, dict) or result.get("name") != f"models/{model}":
                return write_json(self, 502, {"error": "Google no pudo validar la llave."})
            return write_json(self, 200, {"ok": True})
        except urllib.error.HTTPError as error:
            if error.code in (400, 401, 403):
                return write_json(self, 403, {"error": "Google rechazó la llave. Verifica que tenga Gemini API habilitada."})
            if error.code == 429:
                return write_json(self, 429, {"error": "Google limitó la validación por cuota. Inténtalo más tarde."})
            return write_json(self, 502, {"error": "Google no pudo validar la llave."})
        except (OSError, ValueError, RecursionError):
            return write_json(self, 502, {"error": "Google no pudo validar la llave."})
