"""Filesystem browse allowlist + caps (API-12)."""

from __future__ import annotations

from pathlib import Path

from fastapi.testclient import TestClient

from apkg.server.app import create_app


def test_browse_rejects_paths_outside_allowed_roots(tmp_path: Path, monkeypatch):
    allowed = tmp_path / "allowed"
    outside = tmp_path / "outside"
    allowed.mkdir()
    outside.mkdir()
    (outside / "secret.txt").write_text("x", encoding="utf-8")

    monkeypatch.setenv("APKG_ALLOWED_ROOTS", str(allowed))
    client = TestClient(create_app())

    response = client.get("/api/filesystem/browse", params={"path": str(outside)})

    assert response.status_code == 403
    assert "APKG_ALLOWED_ROOTS" in response.json()["detail"]


def test_browse_allows_paths_inside_allowed_roots(tmp_path: Path, monkeypatch):
    allowed = tmp_path / "allowed"
    (allowed / "repo").mkdir(parents=True)

    monkeypatch.setenv("APKG_ALLOWED_ROOTS", str(allowed))
    client = TestClient(create_app())

    response = client.get("/api/filesystem/browse", params={"path": str(allowed)})

    assert response.status_code == 200
    assert response.json()["current_path"] == str(allowed.resolve())


def test_browse_without_allowlist_keeps_local_default(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ALLOWED_ROOTS", raising=False)

    response = TestClient(create_app()).get("/api/filesystem/browse", params={"path": str(tmp_path)})

    assert response.status_code == 200
