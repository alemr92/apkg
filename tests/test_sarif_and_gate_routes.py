from __future__ import annotations

import hashlib
import json
from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

from apkg.server.routes import analysis as analysis_routes
from apkg.server.routes import exports as exports_routes
from apkg.workspace.manager import WorkspaceManager


def _setup_workspace(tmp_path: Path) -> WorkspaceManager:
    manager = WorkspaceManager(apkg_home=tmp_path)
    project_dir = tmp_path / "demo_repo"
    project_dir.mkdir(parents=True, exist_ok=True)
    proj = manager.register_project("demo", str(project_dir))
    model = {
        "architecture_analysis": {
            "score": {"overall": 82.0},
            "graph": {"num_cycles": 0},
        },
        "entities": {
            "services": [
                {
                    "name": "BillingService",
                    "file_path": "src/BillingService.java",
                    "methods": [{"name": "charge", "complexity": 3}],
                    "dependencies": ["PaymentGatewayImpl"],
                }
            ]
        },
        "smell_analysis": {
            "smells": [
                {
                    "type": "long_method",
                    "severity": "medium",
                    "entity": "BillingService.charge",
                    "file_path": "src/BillingService.java",
                    "description": "Method is slightly long",
                }
            ]
        },
        "vulnerabilities": [],
    }
    manager.save_model(proj.id, model)
    return manager


def test_sarif_and_quality_gate_routes(tmp_path: Path, monkeypatch):
    manager = _setup_workspace(tmp_path)
    monkeypatch.setattr(exports_routes, "_manager", manager)
    monkeypatch.setattr(analysis_routes, "_manager", manager)

    fapp = FastAPI()
    fapp.include_router(exports_routes.router, prefix="/api")
    fapp.include_router(analysis_routes.router, prefix="/api")

    project_id = manager.list_projects()[0].id
    client = TestClient(fapp)

    sarif_res = client.get(f"/api/projects/{project_id}/export/sarif")
    assert sarif_res.status_code == 200
    assert "application/sarif+json" in sarif_res.headers["content-type"]
    sarif_doc = json.loads(sarif_res.text)
    assert sarif_doc["version"] == "2.1.0"
    assert len(sarif_doc["runs"][0]["results"]) == 1

    gate_res = client.get(f"/api/projects/{project_id}/quality-gate")
    assert gate_res.status_code == 200
    gate = gate_res.json()
    assert gate["status"] == "PASS"
    assert gate["technical_debt_minutes"] == 30

    csv_res = client.get(f"/api/projects/{project_id}/export/findings.csv")
    assert csv_res.status_code == 200
    assert "text/csv" in csv_res.headers["content-type"]
    assert csv_res.text.splitlines()[0] == (
        "severity,type,entity,file_path,line,confidence,description," "rule_id,source,evidence,finding_id"
    )
    assert "long_method" in csv_res.text

    # EXP-16: every download carries the SHA-256 of its body so a consumer can
    # verify integrity without trusting the transport.
    for response in (sarif_res, csv_res):
        assert response.headers["x-checksum-sha256"] == hashlib.sha256(response.content).hexdigest()
