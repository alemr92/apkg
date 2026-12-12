"""Tests for backend hardening: /ready, config validation, rate limiter, backup/restore, diagnostics, cleanup."""

from __future__ import annotations

import zipfile
from pathlib import Path

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.hardening import (
    SlidingWindowRateLimiter,
    cleanup_workspace_data,
    ensure_first_run_home,
    export_diagnostic_bundle,
    export_workspace_backup,
    restore_workspace_backup,
    validate_runtime_config,
)
from apkg.workspace import WorkspaceManager


def test_health_and_ready_endpoints() -> None:
    client = TestClient(create_app())
    h = client.get("/api/health")
    assert h.status_code == 200
    assert h.json()["status"] == "ok"

    r = client.get("/api/ready")
    assert r.status_code == 200
    body = r.json()
    assert body["status"] in {"ready", "degraded"}
    assert "database" in body and "workspace" in body and "worker" in body


def test_validate_runtime_config_fails_fast() -> None:
    with pytest.raises(ValueError, match="APKG_RATE_LIMIT_PER_MIN"):
        validate_runtime_config({"APKG_RATE_LIMIT_PER_MIN": "-5"})
    with pytest.raises(ValueError, match="APKG_REPORT_SCHEDULER_POLL"):
        validate_runtime_config({"APKG_REPORT_SCHEDULER_POLL": "abc"})
    ok = validate_runtime_config({"APKG_RATE_LIMIT_PER_MIN": "30", "APKG_REPORT_SCHEDULER_POLL": "15"})
    assert ok["rate_limit_per_min"] == 30
    assert ok["scheduler_poll_seconds"] == 15


def test_sliding_window_rate_limiter_and_429_middleware(monkeypatch) -> None:
    limiter = SlidingWindowRateLimiter(max_requests=2, window_seconds=60.0)
    assert limiter.allow("k", now=1.0) is True
    assert limiter.allow("k", now=2.0) is True
    assert limiter.allow("k", now=3.0) is False
    assert limiter.allow("k", now=65.0) is True

    monkeypatch.setenv("APKG_RATE_LIMIT_PER_MIN", "1")
    client = TestClient(create_app())
    r1 = client.post("/api/projects/missing/analyze")
    r2 = client.post("/api/projects/missing/analyze")
    assert r1.status_code != 429
    assert r2.status_code == 429
    assert r2.json()["code"] == "rate_limited"
    # API-06: clients are told when to retry instead of guessing.
    assert int(r2.headers["retry-after"]) >= 1

    # retry_after() math: under-limit keys wait 0; saturated keys wait until
    # the oldest hit leaves the window.
    assert SlidingWindowRateLimiter(2, 60.0).retry_after("fresh", now=10.0) == 0
    saturated = SlidingWindowRateLimiter(1, 60.0)
    assert saturated.allow("k", now=100.0) is True
    assert saturated.retry_after("k", now=100.0) == 60
    assert saturated.retry_after("k", now=159.5) == 1


def test_backup_restore_diagnostics_and_cleanup(tmp_path: Path, monkeypatch) -> None:
    home = ensure_first_run_home(tmp_path / "home")
    monkeypatch.setenv("APKG_HOME", str(home))
    mgr = WorkspaceManager()
    mgr.set_credential("github_token", "ghp_secret999")

    backup_zip = tmp_path / "backup.zip"
    res = export_workspace_backup(home, backup_zip)
    assert res["files"] >= 1
    assert backup_zip.exists()

    restored_home = tmp_path / "restored"
    restored = restore_workspace_backup(backup_zip, restored_home)
    assert "projects.db" in restored["restored"]

    diag_zip = tmp_path / "diag.zip"
    export_diagnostic_bundle(home, diag_zip, extra_logs="Bearer super_secret_jwt token=abc123")
    with zipfile.ZipFile(diag_zip, "r") as zf:
        log_text = zf.read("logs/diagnostic.log").decode("utf-8")
    assert "super_secret_jwt" not in log_text
    assert "abc123" not in log_text
    assert "[REDACTED]" in log_text

    cleaned = cleanup_workspace_data(home, keep_db=True)
    assert (home / "projects.db").exists()
    assert cleaned["removed_entries"] >= 0
    cleanup_workspace_data(home, keep_db=False)
    assert not (home / "projects.db").exists()
