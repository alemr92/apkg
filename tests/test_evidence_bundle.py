"""Evidence bundle ZIP (EXP-13)."""

from __future__ import annotations

import hashlib
import io
import json
import zipfile
from pathlib import Path

from apkg.exporters.evidence_bundle import EvidenceBundleExporter


def _model() -> dict:
    return {
        "schema_version": "1.0",
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "OrderService",
                    "file_path": "src/OrderService.java",
                    "line": 10,
                    "description": "Too large",
                }
            ]
        },
    }


def _open(payload: bytes) -> zipfile.ZipFile:
    return zipfile.ZipFile(io.BytesIO(payload))


def test_bundle_contains_all_formats_and_verifiable_sums():
    payload = EvidenceBundleExporter().build(_model(), project_id="p1")
    zf = _open(payload)

    assert zf.namelist() == [
        "model.json",
        "findings.csv",
        "findings.sarif.json",
        "findings.junit.xml",
        "SHA256SUMS",
        "README.md",
    ]
    assert json.loads(zf.read("model.json"))["schema_version"] == "1.0"
    assert "god_class" in zf.read("findings.csv").decode()
    assert json.loads(zf.read("findings.sarif.json"))["version"] == "2.1.0"
    assert "<testsuites" in zf.read("findings.junit.xml").decode()

    sums = zf.read("SHA256SUMS").decode().strip().splitlines()
    assert len(sums) == 4
    for line in sums:
        digest, name = line.split(None, 1)
        assert hashlib.sha256(zf.read(name.strip())).hexdigest() == digest


def test_bundle_is_deterministic_for_same_model():
    first = EvidenceBundleExporter().build(_model(), project_id="p1")
    second = EvidenceBundleExporter().build(_model(), project_id="p1")
    assert first == second


def test_bundle_with_baseline_marks_sarif_states():
    from apkg.exporters.findings import collect_model_findings

    baseline_model = _model()
    payload = EvidenceBundleExporter().build(
        _model(),
        project_id="p1",
        baseline_findings=collect_model_findings(baseline_model),
    )
    sarif = json.loads(_open(payload).read("findings.sarif.json"))
    assert sarif["runs"][0]["results"][0]["baselineState"] == "unchanged"


def test_evidence_route_downloads_zip_with_checksum(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(project.id, _model())
    monkeypatch.setattr(exports_routes, "_manager", manager)

    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    response = client.get(f"/api/projects/{project.id}/export/evidence.zip")
    assert response.status_code == 200, response.text
    assert response.headers["content-type"] == "application/zip"
    assert response.headers["x-checksum-sha256"] == hashlib.sha256(response.content).hexdigest()
    assert _open(response.content).namelist()[0] == "model.json"

    missing = client.get("/api/projects/nope/export/evidence.zip")
    assert missing.status_code == 404
