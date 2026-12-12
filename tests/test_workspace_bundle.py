"""WS-08: portable workspace bundle export/import contract."""

from __future__ import annotations

import hashlib
import io
import json
import zipfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.hardening import (
    WORKSPACE_BUNDLE_FORMAT,
    WORKSPACE_BUNDLE_VERSION,
    export_workspace_bundle,
    import_workspace_bundle,
)
from apkg.workspace import WorkspaceManager


def _seed_home(home: Path) -> WorkspaceManager:
    manager = WorkspaceManager(home)
    project = manager.register_project("bundle-probe", str(home / "src"))
    (home / "src").mkdir(parents=True, exist_ok=True)
    manager.save_model(
        project.id,
        {
            "schema_version": "1.0",
            "project_name": "bundle-probe",
            "entities": {"classes": []},
            "metadata": {"project_path": str(home / "src")},
        },
    )
    return manager


def test_bundle_roundtrip_preserves_model_and_manifest(tmp_path):
    home = tmp_path / "home-a"
    _seed_home(home)
    dest = tmp_path / "bundle.zip"

    result = export_workspace_bundle(home, dest)

    assert result["projects"] == 1
    assert result["manifest"]["format"] == WORKSPACE_BUNDLE_FORMAT
    assert result["manifest"]["bundle_version"] == WORKSPACE_BUNDLE_VERSION
    assert "model.json" in "\n".join(_zip_names(dest))

    target = tmp_path / "home-b"
    imported = import_workspace_bundle(dest, target)

    assert imported["manifest"]["project_ids"] == result["manifest"]["project_ids"]
    restored_manager = WorkspaceManager(target)
    models = [restored_manager.load_model(pid) for pid in imported["manifest"]["project_ids"]]
    assert models and models[0]["project_name"] == "bundle-probe"


def test_bundle_rejects_tampered_payload(tmp_path):
    home = tmp_path / "home-a"
    _seed_home(home)
    dest = tmp_path / "bundle.zip"
    export_workspace_bundle(home, dest)

    tampered = tmp_path / "tampered.zip"
    with zipfile.ZipFile(dest) as zin, zipfile.ZipFile(tampered, "w", compression=zipfile.ZIP_DEFLATED) as zout:
        for name in zin.namelist():
            data = zin.read(name)
            if name.endswith("model.json"):
                data = b'{"tampered": true}'
            zout.writestr(name, data)

    with pytest.raises(ValueError, match="Checksum mismatch"):
        import_workspace_bundle(tampered, tmp_path / "home-b")


def test_bundle_rejects_wrong_format(tmp_path):
    bad = tmp_path / "bad.zip"
    with zipfile.ZipFile(bad, "w") as zf:
        zf.writestr("projects.db", b"x")
        zf.writestr(
            "manifest.json",
            json.dumps({"format": "something-else", "bundle_version": 1}),
        )
    with pytest.raises(ValueError, match="format"):
        import_workspace_bundle(bad, tmp_path / "home-b")


def _zip_names(path: Path) -> list[str]:
    with zipfile.ZipFile(path) as zf:
        return zf.namelist()


@pytest.fixture(scope="module")
def client():
    return TestClient(create_app())


def test_export_endpoint_streams_bundle_with_headers(client):
    resp = client.get("/api/workspace/export")
    assert resp.status_code == 200
    assert resp.headers["content-type"] == "application/zip"
    assert resp.headers.get("x-checksum-sha256")
    assert resp.headers.get("x-workspace-projects") is not None

    with zipfile.ZipFile(io.BytesIO(resp.content)) as zf:
        assert "manifest.json" in zf.namelist()
        assert "SHA256SUMS" in zf.namelist()
        manifest = json.loads(zf.read("manifest.json").decode())
    assert manifest["format"] == WORKSPACE_BUNDLE_FORMAT


def test_import_refuses_active_home(client):
    home = WorkspaceManager().home
    resp = client.post(
        "/api/workspace/import",
        files={"archive": ("b.zip", b"not-a-zip", "application/zip")},
        data={"target": str(home)},
    )
    assert resp.status_code == 409


def test_import_rejects_non_zip(client, tmp_path):
    resp = client.post(
        "/api/workspace/import",
        files={"archive": ("b.zip", b"not-a-zip", "application/zip")},
        data={"target": str(tmp_path / "elsewhere")},
    )
    assert resp.status_code == 422
