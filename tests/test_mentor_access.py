"""No real credentials and no external network; fake handler and HTTP transports."""
import email.message
import io
import json
import os
import unittest
import urllib.error
from unittest.mock import patch

import mentor_access as access
from api import configure, mentor, status

UID = "12345678-1234-1234-1234-123456789abc"
TOKEN = "synthetic.jwt.signature"
CONFIG = {
    "NEXT_PUBLIC_SUPABASE_URL": "https://mentor-example.supabase.co",
    "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY": "sb_publishable_example_token",
    "UPSTASH_REDIS_REST_URL": "https://mentor-example.upstash.io",
    "UPSTASH_REDIS_REST_TOKEN": "synthetic-redis-token",
    "GEMINI_API_KEY": "synthetic-shared-key",
}
USER = {"id": UID, "role": "authenticated", "is_anonymous": False}


class Upstream(io.BytesIO):
    def __init__(self, data, status=200):
        super().__init__(json.dumps(data).encode("utf-8"))
        self.status = status


class FakeHTTP:
    def __init__(self, body=None, token=TOKEN, key=None, raw=None):
        self.headers = email.message.Message()
        if token:
            self.headers["Authorization"] = f"Bearer {token}"
        if key is not None:
            self.headers["X-Gemini-Api-Key"] = key
        self.headers["Content-Type"] = "application/json"
        raw = json.dumps(body or {}).encode() if raw is None else raw
        self.headers["Content-Length"] = str(len(raw))
        self.result = None
        self.rfile = io.BytesIO(raw)
        self.wfile = io.BytesIO()
        self.response_headers = {}

    def send_response(self, code):
        self.result = code

    def send_header(self, key, value):
        self.response_headers[key] = value

    def end_headers(self):
        pass

    def response(self):
        return json.loads(self.wfile.getvalue())


def guarded_ask(body=None, **kwargs):
    return FakeHTTP(body or {"question": "¿Qué significa cuota inicial?", "webSearch": False}, **kwargs)


class ServerlessGuardTests(unittest.TestCase):
    def setUp(self):
        self.addCleanup(patch.stopall)
        patch.dict(os.environ, CONFIG, clear=True).start()
        # Even if a test accidentally removes a mock it cannot call external services.
        patch.object(access._NO_REDIRECT, "open", side_effect=AssertionError("unexpected network")).start()

    def test_no_token_blocks_both_endpoints_before_any_network(self):
        for fn in (mentor.handler, configure.handler):
            fake = guarded_ask(token=None, key="user-key")
            fn.do_POST(fake)
            self.assertEqual(fake.result, 401)
            self.assertEqual(fake.response_headers["WWW-Authenticate"], "Bearer")
            self.assertIn("no-store", fake.response_headers["Cache-Control"])

    def test_fake_or_duplicate_token_rejected(self):
        fake = guarded_ask(token="not-a-jwt")
        mentor.handler.do_POST(fake)
        self.assertEqual(fake.result, 401)
        fake = guarded_ask()
        fake.headers["Authorization"] = "Bearer second.fake.token"
        mentor.handler.do_POST(fake)
        self.assertEqual(fake.result, 401)

    def test_auth_validates_with_supabase_instead_of_decoding_client_claim(self):
        fake = guarded_ask()
        with patch("mentor_access.open_trusted", return_value=Upstream(USER)) as opened:
            self.assertEqual(access.verified_user(fake.headers), UID)
        req = opened.call_args.args[0]
        self.assertEqual(req.full_url, "https://mentor-example.supabase.co/auth/v1/user")
        self.assertEqual(req.get_header("Authorization"), f"Bearer {TOKEN}")
        self.assertEqual(req.get_header("Apikey"), CONFIG["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"])

    def test_expired_anonymous_and_unverifiable_user_never_reach_gemini(self):
        for outcome, code in [
            (urllib.error.HTTPError("https://example.invalid", 401, "private detail", {}, None), 401),
            (Upstream({**USER, "is_anonymous": True}), 401),
            (Upstream({**USER, "role": "service_role"}), 401),
            (Upstream({**USER, "id": "requested-user"}), 401),
            (TimeoutError("private detail"), 503),
        ]:
            with self.subTest(outcome=outcome), patch("mentor_access.open_trusted", side_effect=[outcome]) as opened, patch("api.mentor.open_trusted") as model:
                fake = guarded_ask()
                mentor.handler.do_POST(fake)
                self.assertEqual(fake.result, code)
                self.assertNotIn("private detail", str(fake.response()))
                opened.assert_called_once()
                model.assert_not_called()

    def test_reject_history_profile_sensitive_and_nonboolean_web_before_quota(self):
        for body in [
            {"question": "¡Hola!", "history": []},
            {"question": "¡Hola!", "profile": {}},
            {"question": "¡Hola!", "webSearch": "true"},
            {"question": "Escribe a alumno+prueba@example.invalid"},
            {"question": "El teléfono es 300 555 1234"},
            {"question": "Mi cédula 123 456 789"},
            {"question": "matrícula inmobiliaria 310-123456"},
            {"question": "mi token: synthetic_value"},
            {"question": "x" * 2001},
        ]:
            with self.subTest(body=body), patch("mentor_access.open_trusted", side_effect=[Upstream(USER)]) as opened, patch("api.mentor.open_trusted") as model:
                fake = guarded_ask(body)
                mentor.handler.do_POST(fake)
                self.assertEqual(fake.result, 400)
                opened.assert_called_once()
                model.assert_not_called()
                self.assertNotIn(body["question"], str(fake.response()))

    def test_util_does_not_block_ordinary_budget_amount(self):
        self.assertFalse(access.contains_sensitive("¿Un presupuesto de $300.000.000 admite gastos?"))
        self.assertFalse(access.contains_sensitive("¿Qué es un token o el folio de matrícula?"))

    def test_reject_malformed_json_oversize_and_duplicate_fields(self):
        cases = [
            (b'{"question":"x","question":"y"}', 400),
            (b'{"question":"x","webSearch":null}', 400),
            (b'{"question":"\\uD800"}', 400),
            (b'x' * (access.MAX_BODY_BYTES + 1), 413),
        ]
        for raw, code in cases:
            with patch("mentor_access.open_trusted", side_effect=[Upstream(USER)]) as opened:
                fake = guarded_ask(raw=raw)
                mentor.handler.do_POST(fake)
                self.assertEqual(fake.result, code)
                opened.assert_called_once()

    def test_rate_store_missing_down_rejecting_and_exhausted_fail_closed(self):
        outcomes = [(None, 503), (Upstream({"error": "private data"}), 503),
                    (TimeoutError("private data"), 503), (Upstream({"result": True}), 503),
                    (Upstream({"result": 0}), 429)]
        for outcome, code in outcomes:
            cfg = dict(CONFIG)
            if outcome is None:
                cfg.pop("UPSTASH_REDIS_REST_TOKEN")
            effects = [Upstream(USER)] + ([outcome] if outcome is not None else [])
            with patch.dict(os.environ, cfg, clear=True), patch("mentor_access.open_trusted", side_effect=effects) as transport, patch("api.mentor.open_trusted") as model:
                fake = guarded_ask()
                mentor.handler.do_POST(fake)
                self.assertEqual(fake.result, code)
                self.assertEqual(transport.call_count, len(effects))
                model.assert_not_called()
                self.assertNotIn("private data", str(fake.response()))

    def test_exact_question_only_optin_and_shared_atomic_budget(self):
        text = "¿Qué significa cuota inicial?"
        result = {"candidates": [{"content": {"parts": [{"text": "Aporte inicial"}]}}]}
        for web in (False, True):
            fake = guarded_ask({"question": f"  {text}  ", "webSearch": web})
            with patch("mentor_access.open_trusted", side_effect=[Upstream(USER), Upstream({"result": 1})]) as guards, patch("api.mentor.open_trusted", return_value=Upstream(result)) as model:
                mentor.handler.do_POST(fake)
            self.assertEqual(fake.result, 200)
            command_request = guards.call_args.args[0]
            command = json.loads(command_request.data)
            self.assertEqual(command[0], "EVAL")
            self.assertEqual(command[2], 4)
            self.assertEqual(command[-8::2], ["12", "24", "250", "100"])
            self.assertEqual(command_request.get_header("Authorization"), "Bearer synthetic-redis-token")
            self.assertNotIn(UID, str(command))
            self.assertNotIn(text, str(command))
            self.assertNotIn("synthetic-shared-key", str(command))
            request = model.call_args.args[0]
            outbound = json.loads(request.data)
            self.assertEqual(outbound["contents"], [{"role": "user", "parts": [{"text": text}]}])
            self.assertEqual(bool(outbound.get("tools")), web)
            self.assertEqual(request.get_header("X-goog-api-key"), "synthetic-shared-key")
            self.assertIsNone(request.get_header("Authorization"))

    def test_byok_not_fallback_to_shared_when_header_invalid(self):
        fake = guarded_ask(key="invalid key!")
        with patch("mentor_access.open_trusted", side_effect=[Upstream(USER)]), patch("api.mentor.open_trusted") as model:
            mentor.handler.do_POST(fake)
        self.assertEqual(fake.result, 400)
        model.assert_not_called()

    def test_configure_limits_separately_and_does_not_return_or_store_key(self):
        fake = guarded_ask(key="user-key")
        with patch("mentor_access.open_trusted", side_effect=[Upstream(USER), Upstream({"result": 1})]) as guards, patch("api.configure.open_trusted", return_value=Upstream({"name": f"models/{access.model_name()}"})) as model:
            configure.handler.do_POST(fake)
        self.assertEqual(fake.result, 200)
        self.assertEqual(fake.response(), {"ok": True})
        command = json.loads(guards.call_args.args[0].data)
        self.assertEqual(command[2], 2)
        self.assertEqual(command[-4::2], ["4", "80"])
        self.assertNotIn("user-key", str(command))
        self.assertEqual(model.call_args.args[0].get_header("X-goog-api-key"), "user-key")

    def test_status_never_advertises_shared_only_key_without_guard_config(self):
        fake = FakeHTTP()
        status.handler.do_GET(fake)
        self.assertEqual(fake.response(), {"aiConfigured": True, "byokAvailable": True, "provider": "gemini"})
        with patch.dict(os.environ, {"GEMINI_API_KEY": "synthetic-shared-key"}, clear=True):
            fake = FakeHTTP()
            status.handler.do_GET(fake)
        self.assertEqual(fake.response(), {"aiConfigured": False, "byokAvailable": False, "provider": "gemini"})
        with patch.dict(os.environ, {"GEMINI_API_KEY": ""}):
            fake = FakeHTTP()
            status.handler.do_GET(fake)
        self.assertEqual(fake.response(), {"aiConfigured": False, "byokAvailable": True, "provider": "gemini"})

    def test_rejects_redirect_transport(self):
        redirect = access._RejectRedirect()
        self.assertIsNone(redirect.redirect_request(None, None, 302, "redirect", {}, "https://example.invalid"))

    def test_provider_error_never_leaks_payload(self):
        fake = guarded_ask(key="user-key")
        error = urllib.error.HTTPError("https://example.invalid/private?id=SECRET", 503, "SECRET", {}, None)
        with patch("mentor_access.open_trusted", side_effect=[Upstream(USER), Upstream({"result": 1})]), patch("api.mentor.open_trusted", side_effect=error):
            mentor.handler.do_POST(fake)
        self.assertEqual(fake.result, 502)
        self.assertNotIn("SECRET", str(fake.response()))
        self.assertNotIn("user-key", str(fake.response()))


if __name__ == "__main__":
    unittest.main()
