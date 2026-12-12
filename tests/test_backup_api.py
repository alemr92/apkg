"""Workspace backup/restore API (WS-07)."""

from __future__ import annotations

import hashlib
import io
import zipfile
from pathlib import Path

from apkg.server.hardening import export_workspace_backup
from apkg.workspace.manager import WorkspaceManager


def _setup(tmp_path: Path) -> tuple[WorkspaceManager, Path]:
    home = tmp_path / "home"
    manager = WorkspaceManager(apkg_home=home)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, {"metadata": {"project_name": "demo"}})
    return manager, home


def test_download_backup_zip_verifies(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import backup as backup_routes

    manager, home = _setup(tmp_path)
    monkeypatch.setattr(backup_routes, "_manager", manager)

    client = TestClient(create_app())
    response = client.get("/api/workspace/backup")

    assert response.status_code == 200, response.text
    assert response.headers["content-type"] == "application/zip"
    assert response.headers["x-checksum-sha256"] == hashlib.sha256(response.content).hexdigest()
    assert response.headers["x-backup-sha256"] == response.headers["x-checksum-sha256"]

    zf = zipfile.ZipFile(io.BytesIO(response.content))
    assert zf.namelist() == ["projects.db", "SHA256SUMS"] or set(zf.namelist()) >= {
        "projects.db",
        "SHA256SUMS",
    }
    sums = zf.read("SHA256SUMS").decode().strip().splitlines()
    for line in sums:
        digest, name = line.split(None, 1)
        assert hashlib.sha256(zf.read(name.strip())).hexdigest() == digest


def test_restore_to_new_home_roundtrip(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import backup as backup_routes

    manager, home = _setup(tmp_path)
    monkeypatch.setattr(backup_routes, "_manager", manager)

    archive = tmp_path / "backup.zip"
    export_workspace_backup(home, archive)

    target = tmp_path / "restored-home"
    client = TestClient(create_app())
    response = client.post(
        "/api/workspace/restore",
        files={"archive": ("backup.zip", archive.read_bytes(), "application/zip")},
        data={"target": str(target)},
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert "projects.db" in body["restored"]
    assert body["archive_sha256"] == hashlib.sha256(archive.read_bytes()).hexdigest()
    assert (target / "projects.db").exists()

    restored = WorkspaceManager(apkg_home=target)
    assert restored.list_projects()


def test_restore_refuses_active_home(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import backup as backup_routes

    manager, home = _setup(tmp_path)
    monkeypatch.setattr(backup_routes, "_manager", manager)

    archive = tmp_path / "backup.zip"
    export_workspace_backup(home, archive)

    client = TestClient(create_app())
    response = client.post(
        "/api/workspace/restore",
        files={"archive": ("backup.zip", archive.read_bytes(), "application/zip")},
        data={"target": str(home)},
    )
    assert response.status_code == 409
    assert "active workspace" in response.json()["detail"]


def test_restore_rejects_tampered_archive(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server.app import create_app
    from apkg.server.routes import backup as backup_routes

    manager, home = _setup(tmp_path)
    monkeypatch.setattr(backup_routes, "_manager", manager)

    archive = tmp_path / "backup.zip"
    export_workspace_backup(home, archive)
    # Tamper with the db entry inside the zip.
    raw = bytearray(archive.read_bytes())
    raw[len(raw) // 2] ^= 0xFF

    client = TestClient(create_app())
    response = client.post(
        "/api/workspace/restore",
        files={"archive": ("backup.zip", bytes(raw), "application/zip")},
        data={"target": str(tmp_path / "elsewhere")},
    )
    # Either the zip is unreadable (422) or the checksum mismatch fires (422).
    assert response.status_code == 422
