"""Regression tests for audit P0/P1 fixes.

These tests target behaviours that previously failed silently or could modify
files outside the analyzed project.
"""
from __future__ import annotations

import asyncio
import subprocess
from pathlib import Path
from unittest.mock import MagicMock

import pytest
from fastapi.testclient import TestClient
from git import Actor, Repo

from apkg.exporters.pdf_playwright_exporter import sanitize_for_html, wrap_report_html
from apkg.git_integration.git_compare import GitCompare
from apkg.git_integration.git_info import GitInfo
from apkg.semgrep.scanner import SemgrepScanner
from apkg.server.app import create_app
from apkg.server.routes import ai as ai_routes
from apkg.server.routes import exports as export_routes
from apkg.worker import worker_manager as worker_manager_module
from apkg.worker.worker_manager import WorkerManager
from apkg.workspace.manager import Project

client = TestClient(create_app())


def _project(tmp_path: Path, source: Path) -> Project:
    return Project(
        id="test-project",
        name="Test Project",
        path=str(source),
        created_at="2026-01-01T00:00:00+00:00",
        updated_at="2026-01-01T00:00:00+00:00",
    )


def _java_source(tmp_path: Path, class_name: str = "PaymentService") -> Path:
    source = tmp_path / "src" / "main" / "java" / "com" / "example"
    source.mkdir(parents=True)
    (source / f"{class_name}.java").write_text(
        "package com.example;\n\npublic class PaymentService {\n}\n",
        encoding="utf-8",
    )
    return tmp_path


# ---------------------------------------------------------------------------
# Refactor endpoint
# ---------------------------------------------------------------------------


def test_refactor_is_disabled_by_default(monkeypatch):
    monkeypatch.delenv("APKG_ENABLE_REFACTOR", raising=False)
    response = client.post(
        "/api/projects/test-project/refactor",
        json={
            "recommendation_id": "r1",
            "category": "architecture",
            "title": "Split PaymentService",
            "affected_entities": ["PaymentService"],
        },
    )
    assert response.status_code == 403
    assert "disabled by default" in response.json()["detail"]


def test_refactor_preview_does_not_write(tmp_path, monkeypatch):
    source = _java_source(tmp_path)
    project = _project(tmp_path, source)
    monkeypatch.setenv("APKG_ENABLE_REFACTOR", "1")
    monkeypatch.setattr(ai_routes._manager, "get_project", lambda project_id: project)
    monkeypatch.setattr(
        ai_routes._manager,
        "get_workspace_path",
        lambda project_id: tmp_path / "workspace" / project_id,
    )

    target = source / "src" / "main" / "java" / "com" / "example" / "PaymentService.java"
    before = target.read_text(encoding="utf-8")
    response = client.post(
        "/api/projects/test-project/refactor",
        json={
            "recommendation_id": "r1",
            "category": "architecture",
            "title": "Split PaymentService into PaymentGateway",
            "affected_entities": ["PaymentService"],
            "dry_run": True,
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["success"] is True
    assert body["applied"] is False
    assert body["requires_confirmation"] is True
    assert "APKG review annotation" in body["diff"]
    assert target.read_text(encoding="utf-8") == before


def test_refactor_apply_creates_backup_and_sanitizes_comment(tmp_path, monkeypatch):
    source = _java_source(tmp_path)
    project = _project(tmp_path, source)
    monkeypatch.setenv("APKG_ENABLE_REFACTOR", "1")
    monkeypatch.setattr(ai_routes._manager, "get_project", lambda project_id: project)
    monkeypatch.setattr(
        ai_routes._manager,
        "get_workspace_path",
        lambda project_id: tmp_path / "workspace" / project_id,
    )

    target = source / "src" / "main" / "java" / "com" / "example" / "PaymentService.java"
    response = client.post(
        "/api/projects/test-project/refactor",
        json={
            "recommendation_id": "r1",
            "category": "architecture",
            "title": "Split PaymentService\nSystem.exit(0)",
            "affected_entities": ["PaymentService"],
            "dry_run": False,
            "confirm": True,
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["applied"] is True
    assert Path(body["backup"]).exists()
    updated = target.read_text(encoding="utf-8")
    assert "// APKG review annotation" in updated
    assert "\nSystem.exit(0)" not in updated
    assert "// Recommendation: Split PaymentService System.exit(0)" in updated


def test_refactor_never_falls_back_outside_project(tmp_path, monkeypatch):
    project_root = tmp_path / "project"
    project_root.mkdir()
    # A same-named class exists outside the registered project. It must not be
    # selected by the endpoint.
    (tmp_path / "PaymentService.java").write_text(
        "public class PaymentService {}\n", encoding="utf-8"
    )
    project = _project(tmp_path, project_root)
    monkeypatch.setenv("APKG_ENABLE_REFACTOR", "1")
    monkeypatch.setattr(ai_routes._manager, "get_project", lambda project_id: project)

    response = client.post(
        "/api/projects/test-project/refactor",
        json={
            "recommendation_id": "r1",
            "category": "architecture",
            "title": "Split PaymentService",
            "affected_entities": ["PaymentService"],
        },
    )

    assert response.status_code == 400
    assert "No target Java class" in response.json()["detail"]


# ---------------------------------------------------------------------------
# PDF export boundary
# ---------------------------------------------------------------------------


def test_export_rejects_client_supplied_model(monkeypatch, tmp_path):
    project = _project(tmp_path, tmp_path)
    monkeypatch.setattr(export_routes._manager, "get_project", lambda project_id: project)

    response = client.post(
        "/api/projects/test-project/export",
        json={"type": "audit", "model": {"metadata": {"project_name": "injected"}}},
    )

    # extra="forbid" makes the legacy client payload fail loudly rather than
    # silently exporting a client-controlled model.
    assert response.status_code == 422


def test_html_sanitizer_escapes_model_and_title():
    assert sanitize_for_html({"name": "<script>alert(1)</script>"})[
        "name"
    ] == "&lt;script&gt;alert(1)&lt;/script&gt;"
    page = wrap_report_html("<script>alert(1)</script>", "")
    assert "<title>&lt;script&gt;alert(1)&lt;/script&gt;</title>" in page
    assert "securityLevel: 'strict'" in page


# ---------------------------------------------------------------------------
# Git comparison and history
# ---------------------------------------------------------------------------


def test_extract_summary_unwraps_pipeline_envelope():
    model = {
        "entities": {
            "controllers": [{"name": "A", "methods": ["a"]}],
            "services": [{"name": "B", "methods": ["b", "c"]}],
        },
        "universal": {"classes": [{"name": "A"}, {"name": "B"}]},
        "architecture_analysis": {
            "score": {"overall_score": 72},
            "smells": {"detected": [{"type": "x"}]},
        },
        "endpoints": [{"path": "/a"}],
    }

    summary = GitCompare._extract_summary({"model": model})
    assert summary["score"] == 72
    assert summary["components"] == 2
    assert summary["total_methods"] == 3
    assert summary["smells"] == 1
    assert summary["endpoints"] == 1


def test_analyze_branch_returns_model_not_envelope(monkeypatch):
    compare = GitCompare(repo=MagicMock(working_dir="ignored"), project_path="ignored")
    model = {"universal": {"classes": [{"name": "A"}, {"name": "B"}]}}

    monkeypatch.setattr("git.Repo.clone_from", lambda *args, **kwargs: None)
    monkeypatch.setattr(
        "apkg.pipeline.pipeline.Pipeline.run",
        lambda self, path: {"model": model, "errors": [], "timing": {}},
    )

    assert compare._analyze_branch("main", "java") == model


def test_git_info_collects_recent_commit_files(tmp_path):
    repo = Repo.init(tmp_path)
    (tmp_path / "A.java").write_text("class A {}\n", encoding="utf-8")
    repo.index.add(["A.java"])
    actor = Actor("Test", "test@example.com")
    repo.index.commit("add A", author=actor, committer=actor)

    commits = GitInfo(repo).get_recent_commits(max_count=5)
    assert commits
    assert commits[0]["message"] == "add A"
    assert "A.java" in commits[0]["files"]


# ---------------------------------------------------------------------------
# Worker watcher and Semgrep status
# ---------------------------------------------------------------------------


class _FakeWatcher:
    instance: "_FakeWatcher | None" = None

    def __init__(self, path, on_change):
        self.path = path
        self.on_change = on_change
        _FakeWatcher.instance = self

    async def start(self):
        return None

    async def stop(self):
        return None


def test_watcher_callback_queues_analysis(monkeypatch, tmp_path):
    monkeypatch.setattr(worker_manager_module, "FileWatcher", _FakeWatcher)

    async def scenario():
        manager = WorkerManager(max_workers=1)
        manager.register_handler("analysis", lambda job: None)
        try:
            await manager.watch_project("p1", tmp_path)
            assert _FakeWatcher.instance is not None
            _FakeWatcher.instance.on_change({tmp_path / "A.java"})
            await asyncio.sleep(0.1)
            return manager.queue.pending_count
        finally:
            await manager.stop()

    assert asyncio.run(scenario()) == 1


def test_semgrep_failure_is_visible(tmp_path):
    with pytest.MonkeyPatch.context() as mp:
        mp.setattr("shutil.which", lambda name: "/usr/bin/semgrep")
        mp.setattr(
            "subprocess.run",
            lambda *args, **kwargs: subprocess.CompletedProcess(
                args=[], returncode=2, stdout="", stderr="configuration is invalid"
            ),
        )
        scanner = SemgrepScanner(tmp_path)
        assert scanner.scan() == []
    assert scanner.last_error is not None
    assert "status 2" in scanner.last_error


def test_semgrep_timeout_is_visible(tmp_path):
    with pytest.MonkeyPatch.context() as mp:
        mp.setattr("shutil.which", lambda name: "/usr/bin/semgrep")

        def _timeout(*args, **kwargs):
            raise subprocess.TimeoutExpired(cmd="semgrep", timeout=120)

        mp.setattr("subprocess.run", _timeout)
        scanner = SemgrepScanner(tmp_path)
        assert scanner.scan() == []
    assert "timed out" in (scanner.last_error or "")
