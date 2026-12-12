"""Suppressions with expiry + baseline diff (AN-15/AN-16)."""

from __future__ import annotations

from datetime import datetime, timedelta, timezone
from pathlib import Path

from apkg.analysis.suppressions import (
    apply_suppressions,
    diff_against_baseline,
    is_suppression_active,
)
from apkg.exporters.findings import collect_model_findings
from apkg.workspace.manager import WorkspaceManager


def _finding(fid: str, entity: str = "OrderService") -> dict:
    return {
        "finding_id": fid,
        "type": "god_class",
        "rule_id": "god_class",
        "source": "smell",
        "severity": "high",
        "entity": entity,
        "file_path": "src/OrderService.java",
        "line": 10,
        "confidence": "high",
        "description": "Too large",
        "evidence": {"file_path": "src/OrderService.java", "line": 10},
    }


def test_expired_suppression_stops_applying():
    future = (datetime.now(timezone.utc) + timedelta(days=1)).isoformat()
    past = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()

    assert is_suppression_active({"expires_at": future}) is True
    assert is_suppression_active({"expires_at": past}) is False
    assert is_suppression_active({"expires_at": None}) is True


def test_apply_suppressions_partitions_visible_and_suppressed():
    findings = [_finding("finding:smell:aaa"), _finding("finding:smell:bbb", "Other")]
    suppressions = [
        {
            "finding_id": "finding:smell:aaa",
            "reason": "Accepted legacy",
            "expires_at": None,
            "created_at": "2026-01-01T00:00:00+00:00",
        }
    ]

    visible, suppressed = apply_suppressions(findings, suppressions)

    assert [f["finding_id"] for f in visible] == ["finding:smell:bbb"]
    assert suppressed[0]["finding_id"] == "finding:smell:aaa"
    assert suppressed[0]["suppression"]["reason"] == "Accepted legacy"


def test_expired_suppression_makes_finding_visible_again():
    findings = [_finding("finding:smell:aaa")]
    expired = (datetime.now(timezone.utc) - timedelta(days=1)).isoformat()
    suppressions = [{"finding_id": "finding:smell:aaa", "reason": "old", "expires_at": expired}]

    visible, suppressed = apply_suppressions(findings, suppressions)

    assert len(visible) == 1
    assert suppressed == []


def test_baseline_diff_classifies_new_vs_carried():
    baseline = [_finding("finding:smell:aaa"), _finding("finding:smell:bbb", "Other")]
    current = [
        _finding("finding:smell:bbb", "Other"),
        _finding("finding:smell:ccc", "NewService"),
    ]

    diff = diff_against_baseline(current, baseline)

    assert diff["baseline_count"] == 2
    assert diff["current_count"] == 2
    assert diff["new_count"] == 1
    assert diff["carried_count"] == 1
    assert diff["new_findings"][0]["finding_id"] == "finding:smell:ccc"


def test_workspace_suppression_crud_and_upsert(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    record = manager.add_suppression(project.id, "finding:smell:aaa", "Legacy accepted")
    assert record["reason"] == "Legacy accepted"

    updated = manager.add_suppression(project.id, "finding:smell:aaa", "Re-justified", "2027-01-01T00:00:00+00:00")
    assert updated["reason"] == "Re-justified"

    listed = manager.list_suppressions(project.id)
    assert len(listed) == 1
    assert listed[0]["expires_at"] == "2027-01-01T00:00:00+00:00"

    assert manager.delete_suppression(project.id, "finding:smell:aaa") is True
    assert manager.delete_suppression(project.id, "finding:smell:aaa") is False
    assert manager.list_suppressions(project.id) == []


def test_suppression_requires_reason(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    try:
        manager.add_suppression(project.id, "finding:smell:aaa", "  ")
        raise AssertionError("expected ValueError")
    except ValueError as exc:
        assert "reason" in str(exc).lower()


def test_baseline_snapshot_roundtrip_carries_model(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    model = {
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
        }
    }

    snapshot = manager.save_snapshot_to_db(project.id, model)
    manager.set_baseline(project.id, snapshot.id)

    baseline = manager.get_baseline_snapshot(project.id)
    assert baseline is not None and baseline.id == snapshot.id

    loaded = manager.load_snapshot_model(project.id, snapshot.id)
    assert loaded is not None
    findings = collect_model_findings(loaded)
    assert len(findings) == 1
    assert findings[0]["finding_id"].startswith("finding:smell:")


def test_api_suppression_and_baseline_diff_flow(tmp_path, monkeypatch):
    from fastapi.testclient import TestClient

    from apkg.server import app as app_module
    from apkg.server.app import create_app
    from apkg.server.routes import projects as projects_routes

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    monkeypatch.setattr(projects_routes, "_manager", manager)

    baseline_model = {
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "OldService",
                    "file_path": "src/OldService.java",
                    "line": 3,
                    "description": "Old",
                }
            ]
        }
    }
    snapshot = manager.save_snapshot_to_db(project.id, baseline_model)
    manager.set_baseline(project.id, snapshot.id)

    current_model = {
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "OldService",
                    "file_path": "src/OldService.java",
                    "line": 3,
                    "description": "Old",
                },
                {
                    "type": "long_method",
                    "severity": "medium",
                    "entity": "NewService",
                    "file_path": "src/NewService.java",
                    "line": 9,
                    "description": "New",
                },
            ]
        }
    }
    manager.save_model(project.id, current_model)

    client = TestClient(create_app())

    diff = client.get(f"/api/projects/{project.id}/baseline-diff")
    assert diff.status_code == 200, diff.text
    body = diff.json()
    assert body["new_count"] == 1
    assert body["new_findings"][0]["entity"] == "NewService"
    new_finding_id = body["new_findings"][0]["finding_id"]

    created = client.post(
        f"/api/projects/{project.id}/suppressions",
        json={"finding_id": new_finding_id, "reason": "Tracked in TECH-42"},
    )
    assert created.status_code == 201, created.text
    assert created.json()["active"] is True

    diff_after = client.get(f"/api/projects/{project.id}/baseline-diff").json()
    assert diff_after["new_count"] == 0
    assert diff_after["suppressed_count"] == 1

    listed = client.get(f"/api/projects/{project.id}/suppressions").json()
    assert len(listed) == 1

    deleted = client.delete(f"/api/projects/{project.id}/suppressions/{new_finding_id}")
    assert deleted.status_code == 200

    diff_final = client.get(f"/api/projects/{project.id}/baseline-diff").json()
    assert diff_final["new_count"] == 1
