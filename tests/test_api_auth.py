"""Regression tests for the optional local API bearer token."""
from __future__ import annotations

from fastapi.testclient import TestClient

from apkg import __version__
from apkg.server.app import create_app


def test_api_is_open_when_token_is_not_configured(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    client = TestClient(create_app())

    response = client.get("/api/projects")

    assert response.status_code == 200


def test_token_protects_api_but_not_health(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "audit-secret")
    client = TestClient(create_app())

    assert client.get("/api/health").status_code == 200
    assert client.get("/api/health").json()["version"] == __version__
    assert client.get("/api/projects").status_code == 401
    assert client.get("/api/projects", headers={"Authorization": "Bearer wrong"}).status_code == 401

    authorized = client.get(
        "/api/projects",
        headers={"Authorization": "Bearer audit-secret"},
    )
    assert authorized.status_code == 200


def test_token_middleware_allows_cors_preflight(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "audit-secret")
    client = TestClient(create_app())

    response = client.options(
        "/api/projects",
        headers={
            "Origin": "http://localhost:5173",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code in (200, 204)
    assert response.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_default_cors_allows_local_dev_and_preview_ports(monkeypatch):
    monkeypatch.delenv("CORS_ORIGINS", raising=False)
    client = TestClient(create_app())

    for origin in (
        "http://127.0.0.1:5173",
        "http://127.0.0.1:5174",
        "http://127.0.0.1:4173",
    ):
        response = client.options(
            "/api/projects",
            headers={
                "Origin": origin,
                "Access-Control-Request-Method": "GET",
            },
        )
        assert response.status_code in (200, 204)
        assert response.headers.get("access-control-allow-origin") == origin


def test_wildcard_cors_origin_does_not_enable_credentials(monkeypatch):
    monkeypatch.setenv("CORS_ORIGINS", "*")
    client = TestClient(create_app())

    response = client.options(
        "/api/projects",
        headers={
            "Origin": "https://example.invalid",
            "Access-Control-Request-Method": "GET",
        },
    )

    assert response.status_code in (200, 204)
    assert response.headers.get("access-control-allow-origin") == "*"
    assert "access-control-allow-credentials" not in response.headers
