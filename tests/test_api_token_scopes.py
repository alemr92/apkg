"""Scoped bearer tokens (API-05): read / write / admin separation."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app


@pytest.fixture(autouse=True)
def _clean_tokens(monkeypatch):
    for var in (
        "APKG_API_TOKEN",
        "APKG_API_TOKEN_READ",
        "APKG_API_TOKEN_WRITE",
        "APKG_API_TOKEN_ADMIN",
    ):
        monkeypatch.delenv(var, raising=False)


def _client(monkeypatch, **tokens: str) -> TestClient:
    for name, value in tokens.items():
        monkeypatch.setenv(name, value)
    return TestClient(create_app(), raise_server_exceptions=False)


def test_no_tokens_keeps_open_local_mode(monkeypatch):
    client = _client(monkeypatch)
    assert client.get("/api/projects").status_code == 200


def test_read_token_allows_gets_and_rejects_mutations(monkeypatch):
    client = _client(monkeypatch, APKG_API_TOKEN_READ="read-secret")

    read = client.get("/api/projects", headers={"Authorization": "Bearer read-secret"})
    assert read.status_code == 200
    assert read.headers.get("x-apkg-token-scope") == "read"

    write = client.post(
        "/api/projects",
        json={"name": "x", "path": "/nonexistent"},
        headers={"Authorization": "Bearer read-secret"},
    )
    assert write.status_code == 403
    assert write.json()["code"] == "forbidden_scope"


def test_write_token_allows_mutations_but_not_admin_paths(monkeypatch):
    client = _client(monkeypatch, APKG_API_TOKEN_WRITE="write-secret")

    ok_read = client.get("/api/projects", headers={"Authorization": "Bearer write-secret"})
    assert ok_read.status_code == 200

    # Admin surface: worker status is admin-only.
    admin_path = client.get(
        "/api/worker/status", headers={"Authorization": "Bearer write-secret"}
    )
    assert admin_path.status_code == 403
    assert admin_path.json()["code"] == "forbidden_scope"


def test_admin_token_allows_everything(monkeypatch):
    client = _client(monkeypatch, APKG_API_TOKEN_ADMIN="admin-secret")
    headers = {"Authorization": "Bearer admin-secret"}

    assert client.get("/api/projects", headers=headers).status_code == 200
    assert client.get("/api/worker/status", headers=headers).status_code == 200


def test_legacy_global_token_is_admin(monkeypatch):
    client = _client(monkeypatch, APKG_API_TOKEN="legacy-secret")
    headers = {"Authorization": "Bearer legacy-secret"}

    response = client.get("/api/worker/status", headers=headers)
    assert response.status_code == 200
    assert response.headers.get("x-apkg-token-scope") == "admin"


def test_wrong_or_missing_token_is_401(monkeypatch):
    client = _client(monkeypatch, APKG_API_TOKEN_READ="read-secret")

    assert client.get("/api/projects").status_code == 401
    assert (
        client.get(
            "/api/projects", headers={"Authorization": "Bearer nope"}
        ).status_code
        == 401
    )
    # Health stays public (liveness probes) even with scopes configured.
    assert client.get("/api/v1/health").status_code == 200
