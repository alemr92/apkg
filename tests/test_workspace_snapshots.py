from __future__ import annotations

import pytest
from apkg.workspace.manager import WorkspaceManager


def _make_model(overall_score: float = 85, grade: str = "B", smells: int = 5) -> dict:
    return {
        "universal": {
            "classes": [{"name": "A"}, {"name": "B"}],
            "entities": [{"name": "A"}, {"name": "B"}],
        },
        "endpoints": [{"path": "/api/test", "method": "GET"}],
        "architecture_analysis": {
            "score": {
                "overall_score": overall_score,
                "overall_grade": grade,
                "dimensions": {
                    "complexity": {"score": 80},
                    "coupling": {"score": 75},
                    "maintainability": {"score": 90},
                    "cohesion": {"score": 85},
                },
            },
            "smells": {"summary": {"total_smells": smells}},
        },
        "graph": {"cycle_count": 2},
        "relations": {"calls": [{"from": "A", "to": "B"}]},
    }


def test_save_snapshot_to_db(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))

    model = _make_model()
    snapshot = manager.save_snapshot_to_db(project.id, model)
    assert snapshot.id is not None
    assert snapshot.project_id == project.id
    assert snapshot.score == 85
    assert snapshot.grade == "B"
    assert snapshot.classes_count == 2
    assert snapshot.endpoints_count == 1
    assert snapshot.smells_count == 5
    assert snapshot.entities_count == 2
    assert snapshot.relations_count == 1
    assert snapshot.cycles_count == 2
    assert snapshot.complexity_score == 80
    assert snapshot.coupling_score == 75
    assert snapshot.maintainability_score == 90
    assert snapshot.cohesion_score == 85
    assert snapshot.snapshot_size_bytes > 0
    assert snapshot.fingerprint is not None
    assert snapshot.analyzed_at != ""


def test_save_and_retrieve_snapshot(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))
    model = _make_model()

    saved = manager.save_snapshot_to_db(project.id, model)
    retrieved = manager.get_snapshot(saved.id)
    assert retrieved is not None
    assert retrieved.id == saved.id
    assert retrieved.project_id == saved.project_id
    assert retrieved.score == saved.score


def test_save_multiple_snapshots_ordered(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))

    for score in [50, 70, 90]:
        manager.save_snapshot_to_db(project.id, _make_model(overall_score=score))

    snapshots = manager.get_snapshots(project.id)
    assert len(snapshots) == 3
    assert snapshots[0].score == 90
    assert snapshots[1].score == 70
    assert snapshots[2].score == 50


def test_get_snapshot_timeline(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))

    for score in [60, 75, 88]:
        manager.save_snapshot_to_db(project.id, _make_model(overall_score=score))

    timeline = manager.get_snapshot_timeline(project.id)
    assert len(timeline) == 3
    assert all(t["score"] is not None for t in timeline)
    assert timeline[0]["score"] == 60
    assert timeline[-1]["score"] == 88


def test_timeline_dimensions_include_real_layer_summary(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))

    model = _make_model(overall_score=70)
    model["entities"] = {
        "controllers": [{"name": "UserController"}],
        "services": [{"name": "UserService"}, {"name": "AuditService"}],
        "repositories": [{"name": "UserRepository"}],
    }
    model["smell_analysis"] = {
        "smells": [
            {"entity": "UserController", "severity": "medium", "type": "fat_controller"},
            {"entity": "UserService", "severity": "critical", "type": "god_class"},
            {"entity": "Unknown", "severity": "critical", "type": "other"},
        ]
    }
    model["architecture_analysis"]["smells"]["detected"] = [
        {"entity": "UserController", "severity": "medium", "type": "excessive_dependencies"}
    ]
    manager.save_snapshot_to_db(project.id, model)

    timeline = manager.get_snapshot_timeline(project.id, dimensions=True)

    assert len(timeline) == 1
    entry = timeline[0]
    assert entry["complexity_score"] == 80
    assert entry["coupling_score"] == 75
    assert entry["maintainability_score"] == 90
    assert entry["cohesion_score"] == 85
    assert entry["layers"] == {
        "controllers": {"entities": 1, "smells": 1, "code_smells": 1, "critical": 0},
        "services": {"entities": 2, "smells": 0, "code_smells": 1, "critical": 1},
        "repositories": {"entities": 1, "smells": 0, "code_smells": 0, "critical": 0},
    }


def test_timeline_without_dimensions_does_not_pay_for_layer_summary(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))
    manager.save_snapshot_to_db(project.id, _make_model())

    timeline = manager.get_snapshot_timeline(project.id)

    assert "layers" not in timeline[0]
    assert "complexity_score" not in timeline[0]


def test_compare_snapshots(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))

    a = manager.save_snapshot_to_db(project.id, _make_model(overall_score=60, smells=10))
    b = manager.save_snapshot_to_db(project.id, _make_model(overall_score=85, smells=3))

    diff = manager.compare_snapshots(a, b)
    assert diff["from"]["id"] == a.id
    assert diff["to"]["id"] == b.id
    assert diff["score"]["from"] == 60
    assert diff["score"]["to"] == 85
    assert diff["score"]["delta"] == 25
    assert diff["score"]["trend"] == "up"
    assert diff["score"]["pct_change"] == pytest.approx(41.7, rel=0.1)
    assert diff["smells_count"]["from"] == 10
    assert diff["smells_count"]["to"] == 3
    assert diff["smells_count"]["trend"] == "down"


def test_delete_snapshots(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))

    manager.save_snapshot_to_db(project.id, _make_model())
    manager.save_snapshot_to_db(project.id, _make_model())

    deleted = manager.delete_snapshots(project.id)
    assert deleted == 2
    remaining = manager.get_snapshots(project.id)
    assert len(remaining) == 0


def test_snapshot_to_dict_includes_summary(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("test-project", str(tmp_path))

    snapshot = manager.save_snapshot_to_db(project.id, _make_model())
    d = snapshot.to_dict()
    assert d["id"] == snapshot.id
    assert d["score"] == 85
    assert d["summary"] is not None
    assert d["summary"]["score"] == 85
    assert d["summary"]["smells_count"] == 5
