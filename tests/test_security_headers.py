"""Security headers must be present on every HTTP response."""
from __future__ import annotations

from fastapi.testclient import TestClient

from apkg.server.app import create_app

EXPECTED = {
    "x-content-type-options": "nosniff",
    "x-frame-options": "DENY",
    "referrer-policy": "no-referrer",
    "permissions-policy": "camera=(), microphone=(), geolocation=()",
}


def _assert_headers(response) -> None:
    for name, value in EXPECTED.items():
        assert response.headers.get(name) == value, f"missing or wrong {name}"


def test_security_headers_on_successful_response(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    client = TestClient(create_app())

    response = client.get("/api/health")

    assert response.status_code == 200
    _assert_headers(response)


def test_security_headers_on_unauthorized_response(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "audit-secret")
    client = TestClient(create_app())

    response = client.get("/api/projects")

    assert response.status_code == 401
    _assert_headers(response)


def test_security_headers_on_not_found(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    client = TestClient(create_app())

    response = client.get("/api/does-not-exist")

    assert response.status_code == 404
    _assert_headers(response)


def test_security_headers_on_cors_preflight(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    client = TestClient(create_app())

    response = client.options(
        "/api/projects",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code in (200, 204)
    _assert_headers(response)
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"
