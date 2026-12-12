"""Snapshot diff report (EXP-10)."""

from __future__ import annotations

import hashlib
from pathlib import Path

from apkg.exporters.diff_report_exporter import DiffReportExporter


def test_markdown_report_includes_metrics_breaking_and_new_findings():
    comparison = {
        "from": {"id": "a", "analyzed_at": "2026-01-01T00:00:00+00:00"},
        "to": {"id": "b", "analyzed_at": "2026-02-01T00:00:00+00:00"},
        "score": {"from": 80.0, "to": 72.0, "delta": -8.0, "trend": "down"},
        "smells_count": {"from": 3, "to": 5, "delta": 2, "trend": "up"},
        "dimensions": {"coupling": {"from": 70, "to": 60, "delta": -10, "trend": "down"}},
        "api_changes": {
            "is_breaking": True,
            "breaking_count": 1,
            "removed": [{"method": "DELETE", "route": "/orders/{id}", "controller": "OrderController"}],
            "method_changed": [],
            "added": [],
            "moved": [],
        },
    }
    baseline_diff = {
        "baseline_count": 3,
        "current_count": 4,
        "new_count": 1,
        "carried_count": 3,
        "suppressed_count": 0,
        "new_findings": [
            {
                "severity": "high",
                "rule_id": "god_class",
                "entity": "NewService",
                "evidence": {"file_path": "src/NewService.java", "line": 9},
                "file_path": "src/NewService.java",
                "line": 9,
            }
        ],
    }

    text = DiffReportExporter().export_markdown(comparison, baseline_diff=baseline_diff)

    assert "# Snapshot diff" in text
    assert "72.0" in text or "72" in text
    assert "Breaking changes: 1" in text
    assert "REMOVED `DELETE /orders/{id}`" in text
    assert "NewService" in text
    assert "**New: 1**" in text


def test_html_report_escapes_content():
    comparison = {
        "from": {"id": "a"},
        "to": {"id": "b"},
        "score": {"from": 1, "to": 2, "delta": 1, "trend": "up"},
        "api_changes": None,
    }

    html = DiffReportExporter().export_html(comparison, title="<script>x</script>")

    assert "<script>x</script>" not in html
    assert "&lt;script&gt;" in html
    assert "predate stored full models" in html  # legacy note


def test_diff_route_end_to_end(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    monkeypatch.setattr(exports_routes, "_manager", manager)

    def model(*endpoints):
        return {
            "endpoints": [{"method": m, "route": r, "controller": c} for m, r, c in endpoints],
            "smell_analysis": {"smells": []},
        }

    snap_a = manager.save_snapshot_to_db(
        project.id, model(("DELETE", "/orders/{id}", "OrderController"), ("GET", "/health", "HealthController"))
    )
    snap_b = manager.save_snapshot_to_db(project.id, model(("GET", "/health", "HealthController")))

    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    response = client.get(
        f"/api/projects/{project.id}/export/diff",
        params={"from_id": snap_a.id, "to_id": snap_b.id},
    )
    assert response.status_code == 200, response.text
    assert "text/markdown" in response.headers["content-type"]
    assert response.headers["x-checksum-sha256"] == hashlib.sha256(response.content).hexdigest()
    assert "Breaking changes: 1" in response.text
    assert "REMOVED `DELETE /orders/{id}`" in response.text

    html_response = client.get(
        f"/api/projects/{project.id}/export/diff",
        params={"from_id": snap_a.id, "to_id": snap_b.id, "format": "html"},
    )
    assert html_response.status_code == 200
    assert "<!doctype html>" in html_response.text

    missing = client.get(
        f"/api/projects/{project.id}/export/diff",
        params={"from_id": "nope", "to_id": snap_b.id},
    )
    assert missing.status_code == 404
