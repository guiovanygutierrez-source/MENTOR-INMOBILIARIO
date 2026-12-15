from http.server import BaseHTTPRequestHandler

from mentor_access import model_name, rate_configured, shared_key, write_json


class handler(BaseHTTPRequestHandler):
    def do_GET(self):
        ready = bool(rate_configured() and model_name())
        return write_json(self, 200, {
            "aiConfigured": bool(ready and shared_key()),
            "byokAvailable": ready,
            "provider": "gemini",
        })
