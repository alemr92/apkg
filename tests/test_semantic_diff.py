"""Semantic snapshot diff grouped by type/severity (WS-04)."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.semantic_diff import semantic_diff
from apkg.exporters.diff_report_exporter import DiffReportExporter


def _finding(fid: str, rule: str, severity: str, entity: str = "OrderService") -> dict:
    return {
        "finding_id": fid,
        "type": rule,
        "rule_id": rule,
        "source": "smell",
        "severity": severity,
        "entity": entity,
        "file_path": "src/OrderService.java",
        "line": 10,
        "confidence": "high",
        "description": "x",
        "evidence": {"file_path": "src/OrderService.java", "line": 10},
    }


def test_classifies_new_resolved_and_carried():
    before = [
        _finding("finding:smell:aaa", "god_class", "high"),
        _finding("finding:smell:bbb", "long_method", "low", "Helper"),
    ]
    after = [
        _finding("finding:smell:aaa", "god_class", "critical"),  # re-scored: carried
        _finding("finding:smell:ccc", "god_class", "medium", "NewService"),
    ]

    diff = semantic_diff(before, after)

    assert diff["before_count"] == 2
    assert diff["after_count"] == 2
    assert diff["new"]["count"] == 1
    assert diff["new"]["findings"][0]["finding_id"] == "finding:smell:ccc"
    assert diff["resolved"]["count"] == 1
    assert diff["resolved"]["findings"][0]["finding_id"] == "finding:smell:bbb"
    assert diff["carried"]["count"] == 1
    assert diff["carried"]["by_severity"] == {"critical": 1}
    assert diff["new"]["by_rule"] == {"god_class": 1}
    assert diff["resolved"]["by_source"] == {"smell": 1}


def test_empty_models_report_zeroes():
    diff = semantic_diff([], [])
    assert diff["new"]["count"] == 0
    assert diff["resolved"]["count"] == 0
    assert diff["carried"]["count"] == 0


def test_snapshot_compare_includes_findings_diff(tmp_path):
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))

    def model(*smells):
        return {
            "endpoints": [],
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
            },
        }

    snap_a = manager.save_snapshot_to_db(
        project.id, model(("god_class", "high", "OldService"), ("long_method", "low", "Helper"))
    )
    snap_b = manager.save_snapshot_to_db(
        project.id, model(("god_class", "high", "OldService"), ("god_class", "critical", "NewService"))
    )

    comparison = manager.compare_snapshots(snap_a, snap_b)

    findings_diff = comparison["findings_diff"]
    assert findings_diff is not None
    assert findings_diff["new"]["count"] == 1
    assert findings_diff["new"]["by_severity"] == {"critical": 1}
    assert findings_diff["resolved"]["count"] == 1
    assert findings_diff["carried"]["count"] == 1


def test_diff_report_renders_findings_changes_section():
    comparison = {
        "from": {"id": "a", "analyzed_at": "2026-01-01T00:00:00+00:00"},
        "to": {"id": "b", "analyzed_at": "2026-02-01T00:00:00+00:00"},
        "score": {"from": 80, "to": 75, "delta": -5, "trend": "down"},
        "api_changes": {
            "is_breaking": False,
            "breaking_count": 0,
            "added": [],
            "moved": [],
            "removed": [],
            "method_changed": [],
        },
        "findings_diff": semantic_diff(
            [_finding("finding:smell:aaa", "god_class", "high", "OldService")],
            [
                _finding("finding:smell:aaa", "god_class", "high", "OldService"),
                _finding("finding:smell:ccc", "god_class", "critical", "NewService"),
            ],
        ),
    }

    text = DiffReportExporter().export_markdown(comparison)

    assert "## Findings changes" in text
    assert "**New: 1**" in text
    assert "critical: 1" in text
    assert "NewService" in text


def test_legacy_snapshot_compare_has_null_findings_diff(tmp_path):
    import json
    import sqlite3

    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    snap = manager.save_snapshot_to_db(project.id, {"endpoints": [], "smell_analysis": {"smells": []}})

    with sqlite3.connect(str(manager.db_path)) as conn:
        conn.execute(
            "UPDATE snapshots SET summary_json = ? WHERE id = ?",
            (json.dumps({"score": 80}), snap.id),
        )

    comparison = manager.compare_snapshots(snap, snap)
    assert comparison["findings_diff"] is None
    assert comparison["api_changes"] is None
