"""Regression tests for the destructive-action audit log."""
from __future__ import annotations

import json

from apkg.server.routes import integrations
from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import audit_path, record_event


def _read_entries(home):
    lines = (home / "audit.log").read_text(encoding="utf-8").splitlines()
    return [json.loads(line) for line in lines]


def test_record_event_appends_jsonl(tmp_path):
    record_event("project.deleted", project_id="p1", detail="gone", home=tmp_path)

    entries = _read_entries(tmp_path)

    assert len(entries) == 1
    assert entries[0]["action"] == "project.deleted"
    assert entries[0]["project_id"] == "p1"
    assert entries[0]["detail"] == "gone"
    assert entries[0]["timestamp"]


def test_record_event_appends_without_overwriting(tmp_path):
    record_event("analysis.started", project_id="p1", home=tmp_path)
    record_event("project.deleted", project_id="p1", home=tmp_path)

    assert [e["action"] for e in _read_entries(tmp_path)] == [
        "analysis.started",
        "project.deleted",
    ]


def test_record_event_truncates_long_detail(tmp_path):
    record_event("refactor.applied", detail="x" * 900, home=tmp_path)

    assert len(_read_entries(tmp_path)[0]["detail"]) == 500


def test_record_event_uses_apkg_home_env(monkeypatch, tmp_path):
    monkeypatch.setenv("APKG_HOME", str(tmp_path))

    record_event("integration.deleted", detail="Slack")

    assert audit_path() == tmp_path / "audit.log"
    assert _read_entries(tmp_path)[0]["action"] == "integration.deleted"


def test_integration_log_never_contains_the_token(monkeypatch, tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    token = "ghp_supersecretvalue123456"
    monkeypatch.setattr(integrations, "_manager", manager)
    monkeypatch.setattr(integrations, "_validate_github", lambda _token: True)

    integrations.save_integration(
        integrations.SaveIntegrationRequest(name="GitHub", token=token)
    )

    log = (tmp_path / "audit.log").read_text(encoding="utf-8")

    assert "integration.saved" in log
    assert token not in log
