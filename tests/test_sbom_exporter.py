"""AN-07/EXP-08: CycloneDX SBOM from real lockfiles (deterministic, no invented licenses)."""

from __future__ import annotations

import json
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from apkg.exporters.sbom_exporter import SBOMExporter, build_sbom
from apkg.server.app import create_app
from apkg.workspace import WorkspaceManager


def _write_lock(tmp_path: Path) -> Path:
    (tmp_path / "requirements.lock").write_text(
        "fastapi==0.115.0 \\\n"
        "    --hash=sha256:" + "a" * 64 + "\n"
        "    --hash=sha256:" + "b" * 64 + "\n"
        "widget==1.2.3\n",
        encoding="utf-8",
    )
    (tmp_path / "package-lock.json").write_text(
        json.dumps(
            {
                "lockfileVersion": 3,
                "packages": {
                    "": {"name": "demo", "version": "0.1.0"},
                    "node_modules/react": {"version": "18.3.1", "integrity": "sha512-abc=="},
                    "node_modules/@scope/pkg/node_modules/dep": {
                        "version": "2.0.0",
                        "dev": True,
                    },
                },
            }
        ),
        encoding="utf-8",
    )
    return tmp_path


def test_sbom_contains_real_pins_purls_and_hashes(tmp_path):
    _write_lock(tmp_path)
    doc = build_sbom(tmp_path, project_name="demo")

    assert doc["bomFormat"] == "CycloneDX"
    assert doc["specVersion"] == "1.5"
    by_purl = {c["purl"]: c for c in doc["components"]}

    fastapi = by_purl["pkg:pypi/fastapi@0.115.0"]
    assert [h["content"] for h in fastapi["hashes"]] == ["a" * 64, "b" * 64]
    assert by_purl["pkg:pypi/widget@1.2.3"]["version"] == "1.2.3"

    react = by_purl["pkg:npm/react@18.3.1"]
    assert react["scope"] == "required"
    assert react["hashes"][0]["alg"] == "SHA-512"

    # Nested install resolves to the innermost package, optional (dev).
    dep = by_purl["pkg:npm/dep@2.0.0"]
    assert dep["scope"] == "optional"

    # Nothing the lockfiles don't say is invented.
    assert all("licenses" not in c for c in doc["components"])
    assert all("supplier" not in c for c in doc["components"])


def test_sbom_is_deterministic(tmp_path):
    _write_lock(tmp_path)
    first = SBOMExporter().export(tmp_path, project_name="demo")
    second = SBOMExporter().export(tmp_path, project_name="demo")
    assert first == second


def test_empty_root_lock_does_not_shadow_real_npm_lock(tmp_path):
    (tmp_path / "package-lock.json").write_text(json.dumps({"lockfileVersion": 3, "packages": {}}), encoding="utf-8")
    ui = tmp_path / "dashboard-ui"
    ui.mkdir()
    (ui / "package-lock.json").write_text(
        json.dumps(
            {
                "lockfileVersion": 3,
                "packages": {
                    "": {"name": "ui", "version": "1.0.0"},
                    "node_modules/react": {"version": "18.3.1"},
                },
            }
        ),
        encoding="utf-8",
    )
    doc = build_sbom(tmp_path, project_name="demo")
    assert any(c["purl"] == "pkg:npm/react@18.3.1" for c in doc["components"])


@pytest.fixture(scope="module")
def client():
    return TestClient(create_app())


def test_sbom_endpoint_404_and_shape(client, tmp_path):
    assert client.get("/api/projects/nope/export/sbom.cyclonedx.json").status_code == 404

    manager = WorkspaceManager()
    project = manager.register_project("sbom-probe", str(tmp_path))
    try:
        _write_lock(tmp_path)
        resp = client.get(f"/api/projects/{project.id}/export/sbom.cyclonedx.json")
        assert resp.status_code == 200
        assert resp.headers.get("x-checksum-sha256")
        doc = resp.json()
        assert doc["bomFormat"] == "CycloneDX"
        assert doc["components"], "expected components from the seeded lockfiles"
    finally:
        manager.delete_project(project.id)
