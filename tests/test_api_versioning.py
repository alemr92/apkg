"""Explicit API versioning (API-09): /api/v1 canonical, /api deprecated."""
from __future__ import annotations

import pytest
from fastapi.testclient import TestClient


@pytest.fixture(scope="module")
def client():
    from apkg.server.app import create_app

    return TestClient(create_app(), raise_server_exceptions=False)


def test_v1_and_legacy_health_agree(client):
    legacy = client.get("/api/health")
    versioned = client.get("/api/v1/health")

    assert legacy.status_code == 200
    assert versioned.status_code == 200
    assert versioned.json() == legacy.json() == {"status": "ok", "version": "2.6.0"}


def test_legacy_mount_is_marked_deprecated(client):
    legacy = client.get("/api/health")
    assert legacy.headers.get("deprecation") == "true"
    assert "2028" in (legacy.headers.get("sunset") or "")
    assert "/api/v1/health" in (legacy.headers.get("link") or "")


def test_versioned_mount_is_not_marked_deprecated(client):
    versioned = client.get("/api/v1/health")
    assert "deprecation" not in versioned.headers
    assert "sunset" not in versioned.headers


def test_v1_projects_route_matches_legacy(client):
    legacy = client.get("/api/projects")
    versioned = client.get("/api/v1/projects")

    assert legacy.status_code == versioned.status_code == 200
    assert {p["id"] for p in legacy.json()} == {p["id"] for p in versioned.json()}


def test_unknown_version_is_404(client):
    assert client.get("/api/v99/health").status_code == 404
