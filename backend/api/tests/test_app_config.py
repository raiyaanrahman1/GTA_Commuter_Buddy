import os
import unittest
from unittest.mock import MagicMock, patch

from fastapi import FastAPI, Request
from fastapi.testclient import TestClient


def _make_request(
    client_host: str = "10.0.0.5",
    forwarded_for: str | None = None,
) -> Request:
    headers: list[tuple[bytes, bytes]] = []
    if forwarded_for is not None:
        headers.append((b"x-forwarded-for", forwarded_for.encode("latin-1")))
    scope = {
        "type": "http",
        "method": "GET",
        "path": "/api/route",
        "headers": headers,
        "client": (client_host, 12345),
    }
    return Request(scope)


class TestRateLimiterClientIp(unittest.TestCase):
    def test_selects_rightmost_proxy_appended_ip_over_spoofed_prefix(self) -> None:
        from misc.limiter import get_client_ip

        request = _make_request(
            client_host="10.0.0.1",
            forwarded_for="198.51.100.99, 203.0.113.42",
        )
        self.assertEqual(get_client_ip(request), "203.0.113.42")

    def test_falls_back_to_direct_client_address_when_header_absent(self) -> None:
        from misc.limiter import get_client_ip

        request = _make_request(client_host="10.0.0.7", forwarded_for=None)
        self.assertEqual(get_client_ip(request), "10.0.0.7")

    def test_falls_back_to_direct_client_address_when_header_blank(self) -> None:
        from misc.limiter import get_client_ip

        request = _make_request(client_host="10.0.0.8", forwarded_for=" , ")
        self.assertEqual(get_client_ip(request), "10.0.0.8")


class TestLimiterRedisUrl(unittest.TestCase):
    def test_create_limiter_uses_redis_url_env_var(self) -> None:
        from misc.limiter import create_limiter

        custom_uri = "redis://default:secret@redis.railway.internal:6379/0"
        with patch.dict(os.environ, {"REDIS_URL": custom_uri}, clear=False):
            custom_limiter = create_limiter()
        self.assertEqual(custom_limiter._storage_uri, custom_uri)

    def test_create_limiter_defaults_to_localhost_redis(self) -> None:
        from misc.limiter import create_limiter

        env_without_redis = {k: v for k, v in os.environ.items() if k != "REDIS_URL"}
        with patch.dict(os.environ, env_without_redis, clear=True):
            default_limiter = create_limiter()
        self.assertEqual(default_limiter._storage_uri, "redis://localhost:6379/0")


class TestCreateAppHttpSeam(unittest.TestCase):
    @classmethod
    def setUpClass(cls) -> None:
        mock_redis_client = MagicMock()
        mock_redis_client.ping.return_value = True
        with patch("redis.from_url", return_value=mock_redis_client):
            import main

            cls.main_module = main

    def _build_app(self, env: dict[str, str]) -> tuple[FastAPI, MagicMock]:
        mock_redis_client = MagicMock()
        mock_redis_client.ping.return_value = True
        with patch.dict(os.environ, env, clear=True):
            with patch("redis.from_url", return_value=mock_redis_client) as mock_from_url:
                app = self.main_module.create_app()
        return app, mock_from_url

    def test_health_endpoint_returns_200_ok_and_is_exempt_from_rate_limiting(self) -> None:
        from misc.limiter import limiter

        app, _ = self._build_app({})
        client = TestClient(app)

        response = client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json(), {"status": "ok"})
        self.assertIn("routes.routes.health_check", limiter._exempt_routes)

    def test_cors_allows_configured_origins_and_denies_unlisted(self) -> None:
        app, _ = self._build_app(
            {"ALLOWED_ORIGINS": "https://commuter.example.com, https://www.commuter.example.com"}
        )
        client = TestClient(app)

        allowed_resp = client.get(
            "/api/health",
            headers={"Origin": "https://www.commuter.example.com"},
        )
        self.assertEqual(
            allowed_resp.headers.get("access-control-allow-origin"),
            "https://www.commuter.example.com",
        )

        denied_resp = client.get(
            "/api/health",
            headers={"Origin": "https://evil.example.com"},
        )
        self.assertIsNone(denied_resp.headers.get("access-control-allow-origin"))

    def test_cors_defaults_to_localhost_3000(self) -> None:
        app, _ = self._build_app({})
        client = TestClient(app)

        response = client.get(
            "/api/health",
            headers={"Origin": "http://localhost:3000"},
        )
        self.assertEqual(
            response.headers.get("access-control-allow-origin"),
            "http://localhost:3000",
        )

    def test_create_app_verifies_configured_redis_url(self) -> None:
        custom_uri = "redis://default:pass@redis.railway.internal:6379/0"
        _, mock_from_url = self._build_app({"REDIS_URL": custom_uri})

        mock_from_url.assert_called_once_with(custom_uri, socket_timeout=2.0)

    def test_create_app_defaults_to_localhost_redis_url(self) -> None:
        _, mock_from_url = self._build_app({})

        mock_from_url.assert_called_once_with("redis://localhost:6379/0", socket_timeout=2.0)


if __name__ == "__main__":
    unittest.main()
