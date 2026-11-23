from __future__ import annotations

import pytest
from fastapi.testclient import TestClient

from apkg.server.routes import projects, analysis
from apkg.workspace.manager import WorkspaceManager


@pytest.fixture
def fresh_manager(tmp_path):
    """Provide an isolated WorkspaceManager per test."""
    return WorkspaceManager(apkg_home=tmp_path)


@pytest.fixture
def client(fresh_manager):
    """Provide TestClient with isolated manager injected into route modules."""
    projects._manager = fresh_manager
    analysis._manager = fresh_manager
    app = projects.router

    from fastapi import FastAPI
    fapp = FastAPI()
    fapp.include_router(projects.router, prefix="/api")
    fapp.include_router(analysis.router, prefix="/api")

    with TestClient(fapp) as c:
        yield c


def _make_model(overall_score: float = 85, grade: str = "B") -> dict:
    return {
        "metadata": {"project_name": "test", "language": "java"},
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
            "smells": {"summary": {"total_smells": 5}},
        },
        "graph": {"cycle_count": 2},
        "relations": {"calls": [{"from": "A", "to": "B"}]},
    }


def _run_analysis(fresh_manager, project_id: str, model: dict):
    """Simulate what the job handler does after analysis."""
    fresh_manager.save_model(project_id, model)
    fresh_manager.save_snapshot(project_id, model)
    fresh_manager.save_snapshot_to_db(project_id, model, duration_seconds=1.5)


def test_timeline_empty_when_no_analysis(client, fresh_manager):
    resp = client.post("/api/projects", json={"name": "test", "path": "."})
    assert resp.status_code == 201
    pid = resp.json()["id"]

    tl = client.get(f"/api/projects/{pid}/timeline")
    assert tl.status_code == 200
    assert tl.json() == []


def test_timeline_after_analysis(client, fresh_manager):
    resp = client.post("/api/projects", json={"name": "test", "path": "."})
    pid = resp.json()["id"]

    _run_analysis(fresh_manager, pid, _make_model(overall_score=78))
    _run_analysis(fresh_manager, pid, _make_model(overall_score=92))

    tl = client.get(f"/api/projects/{pid}/timeline")
    data = tl.json()
    assert len(data) == 2
    assert {78, 92} == {int(s["score"]) for s in data}


def test_timeline_with_dimensions(client, fresh_manager):
    resp = client.post("/api/projects", json={"name": "test", "path": "."})
    pid = resp.json()["id"]

    _run_analysis(fresh_manager, pid, _make_model())

    tl = client.get(f"/api/projects/{pid}/timeline?dimensions=true")
    data = tl.json()
    assert len(data) == 1
    assert data[0]["complexity_score"] == 80
    assert data[0]["coupling_score"] == 75


def test_list_snapshots(client, fresh_manager):
    resp = client.post("/api/projects", json={"name": "test", "path": "."})
    pid = resp.json()["id"]

    _run_analysis(fresh_manager, pid, _make_model(overall_score=65))
    _run_analysis(fresh_manager, pid, _make_model(overall_score=88))

    resp2 = client.get(f"/api/projects/{pid}/snapshots")
    data = resp2.json()
    assert len(data) == 2
    assert {65, 88} == {int(s["score"]) for s in data}


def test_compare_snapshots_api(client, fresh_manager):
    resp = client.post("/api/projects", json={"name": "test", "path": "."})
    pid = resp.json()["id"]

    _run_analysis(fresh_manager, pid, _make_model(overall_score=60, grade="D"))
    _run_analysis(fresh_manager, pid, _make_model(overall_score=90, grade="A"))

    snapshots = client.get(f"/api/projects/{pid}/snapshots").json()
    from_id = snapshots[1]["id"]
    to_id = snapshots[0]["id"]

    diff = client.get(f"/api/projects/{pid}/snapshots/compare?from_id={from_id}&to_id={to_id}").json()
    assert diff["score"]["from"] == 60
    assert diff["score"]["to"] == 90
    assert diff["score"]["delta"] == 30
    assert diff["score"]["trend"] == "up"
    assert diff["dimensions"]["complexity"]["trend"] == "stable"


def test_portfolio_empty(client):
    resp = client.get("/api/portfolio")
    assert resp.status_code == 200
    body = resp.json()
    assert body["projects"] == []
    assert body["totals"]["projects"] == 0
    assert body["totals"]["score_average"] is None


def test_portfolio_totals_and_trend(client, fresh_manager, tmp_path):
    alpha_dir = tmp_path / "alpha"
    beta_dir = tmp_path / "beta"
    alpha_dir.mkdir()
    beta_dir.mkdir()
    first = client.post("/api/projects", json={"name": "alpha", "path": str(alpha_dir)}).json()["id"]
    second = client.post("/api/projects", json={"name": "beta", "path": str(beta_dir)}).json()["id"]

    _run_analysis(fresh_manager, first, _make_model(overall_score=65, grade="D"))
    _run_analysis(fresh_manager, first, _make_model(overall_score=88, grade="B"))
    _run_analysis(fresh_manager, second, _make_model(overall_score=72, grade="C"))

    body = client.get("/api/portfolio").json()
    assert body["totals"]["projects"] == 2
    assert body["totals"]["analyzed_projects"] == 2
    assert body["totals"]["snapshots"] == 3
    assert body["totals"]["score_average"] == 80.0

    by_name = {project["name"]: project for project in body["projects"]}
    alpha = by_name["alpha"]
    assert alpha["snapshot_count"] == 2
    assert alpha["score"] == 88
    assert alpha["trend"]["score_delta"] == 23
    assert alpha["trend"]["smells_delta"] == 0

    beta = by_name["beta"]
    assert beta["snapshot_count"] == 1
    assert beta["trend"] is None


def test_retention_prunes_old_snapshots_and_keeps_baseline(client, fresh_manager):
    pid = client.post("/api/projects", json={"name": "retained", "path": "."}).json()["id"]
    for score in (60, 70, 80, 90):
        _run_analysis(fresh_manager, pid, _make_model(overall_score=score))

    snapshots = client.get(f"/api/projects/{pid}/snapshots").json()
    baseline_id = snapshots[-1]["id"]

    baseline_resp = client.post(f"/api/projects/{pid}/snapshots/{baseline_id}/baseline")
    assert baseline_resp.status_code == 200
    assert baseline_resp.json()["is_baseline"] == 1

    retention = client.put(
        f"/api/projects/{pid}/retention", json={"keep_snapshots": 2}
    )
    assert retention.status_code == 200
    assert retention.json()["keep_snapshots"] == 2

    pruned = client.post(f"/api/projects/{pid}/snapshots/prune", json={})
    assert pruned.status_code == 200
    assert pruned.json()["keep"] == 2
    assert pruned.json()["remaining"] == 3

    remaining = client.get(f"/api/projects/{pid}/snapshots").json()
    ids = {snapshot["id"] for snapshot in remaining}
    assert baseline_id in ids
    assert len(remaining) == 3
    baseline = next(snapshot for snapshot in remaining if snapshot["id"] == baseline_id)
    assert baseline["is_baseline"] == 1

    cleared = client.delete(f"/api/projects/{pid}/snapshots/{baseline_id}/baseline")
    assert cleared.status_code == 200
    assert cleared.json()["is_baseline"] == 0


def test_retention_auto_prunes_after_analysis(client, fresh_manager):
    pid = client.post("/api/projects", json={"name": "auto", "path": "."}).json()["id"]
    client.put(f"/api/projects/{pid}/retention", json={"keep_snapshots": 2})

    for score in (60, 70, 80, 90):
        _run_analysis(fresh_manager, pid, _make_model(overall_score=score))

    remaining = client.get(f"/api/projects/{pid}/snapshots").json()
    assert len(remaining) == 2
    assert {80, 90} == {int(snapshot["score"]) for snapshot in remaining}


def test_retention_rejects_zero_manual_prune(client, fresh_manager):
    pid = client.post("/api/projects", json={"name": "none", "path": "."}).json()["id"]
    _run_analysis(fresh_manager, pid, _make_model())

    response = client.post(f"/api/projects/{pid}/snapshots/prune", json={})
    assert response.status_code == 400


