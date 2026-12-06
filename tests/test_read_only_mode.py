"""Read-only deployment mode (API-16)."""
from __future__ import annotations

from fastapi.testclient import TestClient

from apkg.server.app import create_app


def test_read_only_mode_allows_reads_and_rejects_mutations(monkeypatch):
    monkeypatch.setenv("APKG_READ_ONLY", "1")
    client = TestClient(create_app())

    assert client.get("/api/health").status_code == 200
    assert client.get("/api/projects").status_code == 200

    response = client.post("/api/projects", json={"name": "x", "path": "."})

    assert response.status_code == 403
    assert response.json()["code"] == "read_only"


def test_mutations_are_allowed_when_read_only_is_off(monkeypatch):
    monkeypatch.delenv("APKG_READ_ONLY", raising=False)
    client = TestClient(create_app())

    response = client.post("/api/projects", json={})

    # Validation failure, not a read-only rejection.
    assert response.status_code == 422
