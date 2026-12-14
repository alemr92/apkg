"""PR analysis as a first-class job (PIPE-12)."""

from __future__ import annotations

from pathlib import Path
from types import SimpleNamespace

import pytest

from apkg.server.routes.git_routes import _handle_pr_analysis_job


class _FakeComparer:
    def __init__(self, repo, path):
        self.repo = repo
        self.path = path

    def analyze_pr(self, source_branch, target_branch, language):
        return {
            "source_branch": source_branch,
            "target_branch": target_branch,
            "head_model": {
                "schema_version": "1.0",
                "metadata": {"project_name": "demo"},
                "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
                "relations": {"calls": [], "dependencies": []},
                "smell_analysis": {
                    "smells": [
                        {
                            "type": "god_class",
                            "severity": "critical",
                            "entity": "OrderService",
                            "file_path": "src/OrderService.java",
                            "line": 10,
                            "description": "Too large",
                        }
                    ]
                },
                "architecture_analysis": {"score": {"overall": 40.0, "grade": "D"}, "graph": {"num_cycles": 0}},
            },
            "base_model": {
                "schema_version": "1.0",
                "metadata": {"project_name": "demo"},
                "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
                "relations": {"calls": [], "dependencies": []},
                "smell_analysis": {"smells": []},
                "architecture_analysis": {"score": {"overall": 80.0, "grade": "B"}, "graph": {"num_cycles": 0}},
            },
            "new_smells": [{"severity": "critical", "type": "god_class", "entity": "OrderService"}],
            "fixed_smells": [],
        }


class _FakeRepo:
    branches = [SimpleNamespace(name="main"), SimpleNamespace(name="feature")]

    def __init__(self, *args, **kwargs):
        pass


def test_pr_job_returns_gate_sarif_and_comment(tmp_path, monkeypatch):
    import apkg.server.routes.git_routes as routes

    monkeypatch.setattr(routes.git, "Repo", _FakeRepo)
    monkeypatch.setattr(routes, "GitCompare", _FakeComparer)

    job = SimpleNamespace(
        params={
            "path": str(tmp_path),
            "source_branch": "feature",
            "target_branch": "main",
            "language": "java",
        },
        progress="",
    )

    result = _handle_pr_analysis_job(job)  # type: ignore[arg-type]

    assert result["source_branch"] == "feature"
    assert result["gate"] is not None
    assert result["gate"]["status"] in {"PASS", "WARN", "FAIL"}
    assert result["sarif"] is not None
    sarif_results = result["sarif"]["runs"][0]["results"]
    assert sarif_results
    assert sarif_results[0]["baselineState"] == "new"
    assert "APKG Architecture" in result["pr_comment_markdown"]
    assert result["dry_run"] is True
    # INT27-01: without github_repo/head_sha there is no check run to preview.
    assert result["github_check_run"] is None


def test_pr_job_previews_github_check_run_dry_run(tmp_path, monkeypatch):
    import apkg.server.routes.git_routes as routes

    monkeypatch.setattr(routes.git, "Repo", _FakeRepo)
    monkeypatch.setattr(routes, "GitCompare", _FakeComparer)

    job = SimpleNamespace(
        params={
            "path": str(tmp_path),
            "source_branch": "feature",
            "target_branch": "main",
            "language": "java",
            "github_repo": "acme/app",
            "head_sha": "abc123",
        },
        progress="",
    )

    result = _handle_pr_analysis_job(job)  # type: ignore[arg-type]

    check_run = result["github_check_run"]
    assert check_run is not None
    assert check_run["dry_run"] is True
    assert check_run["published"] is False
    assert check_run["url"] == "https://api.github.com/repos/acme/app/check-runs"
    assert check_run["payload"]["head_sha"] == "abc123"


def test_pr_job_rejects_unknown_branch(tmp_path, monkeypatch):
    import apkg.server.routes.git_routes as routes

    monkeypatch.setattr(routes.git, "Repo", _FakeRepo)
    monkeypatch.setattr(routes, "GitCompare", _FakeComparer)

    job = SimpleNamespace(
        params={
            "path": str(tmp_path),
            "source_branch": "missing-branch",
            "target_branch": "main",
            "language": "java",
        },
        progress="",
    )
    with pytest.raises(RuntimeError, match="Branch not found"):
        _handle_pr_analysis_job(job)  # type: ignore[arg-type]


def test_pr_async_route_submits_job(tmp_path, monkeypatch):
    import asyncio

    from apkg.server import app as app_module
    from apkg.server.routes.git_routes import analyze_pr_async

    captured = {}

    async def fake_submit(**kwargs):
        captured.update(kwargs)
        return "job-123"

    monkeypatch.setattr(app_module.worker_manager, "submit", fake_submit)

    result = asyncio.run(
        analyze_pr_async(
            path=str(tmp_path),
            source_branch="feature",
            target_branch="main",
            language="java",
        )
    )

    assert result == {"status": "submitted", "job_id": "job-123"}
    assert captured["job_type"] == "pr_analysis"
    assert captured["params"]["source_branch"] == "feature"
