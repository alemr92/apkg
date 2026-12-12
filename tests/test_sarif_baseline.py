"""SARIF baselineState + suppressions (EXP-05)."""

from __future__ import annotations

import hashlib
import json
from datetime import datetime, timedelta, timezone
from pathlib import Path

from apkg.exporters.sarif_exporter import SARIFExporter


def _model(*smells) -> dict:
    return {
        "smell_analysis": {
            "smells": [
                {
                    "type": t,
                    "severity": s,
                    "entity": e,
                    "file_path": f"src/{e}.java",
                    "line": 1,
                    "description": "x",
                }
                for t, s, e in smells
            ]
        }
    }


def test_baseline_state_new_vs_unchanged():
    current = _model(("god_class", "high", "OrderService"), ("long_method", "medium", "NewService"))
    baseline_model = _model(("god_class", "high", "OrderService"))

    from apkg.exporters.findings import collect_model_findings

    sarif = SARIFExporter().build_sarif(current, baseline_findings=collect_model_findings(baseline_model))
    results = sarif["runs"][0]["results"]
    by_entity = {r["message"]["text"].split("]")[0].strip("["): r for r in results}

    assert by_entity["OrderService"]["baselineState"] == "unchanged"
    assert by_entity["NewService"]["baselineState"] == "new"


def test_no_baseline_omits_baseline_state():
    sarif = SARIFExporter().build_sarif(_model(("god_class", "high", "OrderService")))
    assert all("baselineState" not in r for r in sarif["runs"][0]["results"])


def test_active_suppression_is_emitted_not_dropped():
    current = _model(("god_class", "high", "OrderService"))
    from apkg.exporters.findings import collect_model_findings

    fid = collect_model_findings(current)[0]["finding_id"]
    suppressions = [{"finding_id": fid, "reason": "Accepted in TECH-42", "expires_at": None}]

    sarif = SARIFExporter().build_sarif(current, suppressions=suppressions)
    result = sarif["runs"][0]["results"][0]

    assert result["suppressions"][0]["kind"] == "external"
    assert result["suppressions"][0]["status"] == "accepted"
    assert "TECH-42" in result["suppressions"][0]["justification"]


def test_expired_suppression_does_not_apply():
    current = _model(("god_class", "high", "OrderService"))
    from apkg.exporters.findings import collect_model_findings

    fid = collect_model_findings(current)[0]["finding_id"]
    past = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    suppressions = [{"finding_id": fid, "reason": "old", "expires_at": past}]

    sarif = SARIFExporter().build_sarif(current, suppressions=suppressions)
    assert "suppressions" not in sarif["runs"][0]["results"][0]


def test_sarif_route_baseline_flow(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    baseline_model = _model(("god_class", "high", "OrderService"))
    snap = manager.save_snapshot_to_db(project.id, baseline_model)
    manager.set_baseline(project.id, snap.id)

    current_model = _model(("god_class", "high", "OrderService"), ("long_method", "medium", "NewService"))
    manager.save_model(project.id, current_model)

    from apkg.exporters.findings import collect_model_findings

    new_id = next(f["finding_id"] for f in collect_model_findings(current_model) if f["entity"] == "NewService")
    manager.add_suppression(project.id, new_id, "Tracked debt")

    monkeypatch.setattr(exports_routes, "_manager", manager)
    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    plain = client.get(f"/api/projects/{project.id}/export/sarif")
    assert plain.status_code == 200
    plain_doc = json.loads(plain.text)
    assert all("baselineState" not in r for r in plain_doc["runs"][0]["results"])

    based = client.get(f"/api/projects/{project.id}/export/sarif?baseline=true")
    assert based.status_code == 200, based.text
    assert based.headers["x-checksum-sha256"] == hashlib.sha256(based.content).hexdigest()
    doc = json.loads(based.text)
    results = doc["runs"][0]["results"]
    by_entity = {r["message"]["text"].split("]")[0].strip("["): r for r in results}
    assert by_entity["OrderService"]["baselineState"] == "unchanged"
    assert by_entity["NewService"]["baselineState"] == "new"
    assert by_entity["NewService"]["suppressions"][0]["status"] == "accepted"
