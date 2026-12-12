"""Regression tests for the destructive-action audit log."""
from __future__ import annotations

import json
import os

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import audit as audit_routes
from apkg.server.routes import integrations
from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import audit_path, read_events, record_event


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


def test_read_events_returns_newest_entries_and_skips_bad_lines(tmp_path):
    record_event("project.deleted", project_id="p1", home=tmp_path)
    record_event("analysis.started", project_id="p1", home=tmp_path)
    with (tmp_path / "audit.log").open("a", encoding="utf-8") as handle:
        handle.write("{not json}\n")

    events = read_events(limit=1, home=tmp_path)

    assert [event["action"] for event in events] == ["analysis.started"]


def test_read_events_filters_before_limit(tmp_path):
    record_event("project.deleted", project_id="p1", home=tmp_path)
    record_event("analysis.started", project_id="p2", home=tmp_path)
    record_event("project.deleted", project_id="p2", home=tmp_path)

    by_action = read_events(action="project.deleted", home=tmp_path)
    by_project = read_events(project_id="p2", home=tmp_path)
    since = read_events(since="9999-01-01T00:00:00+00:00", home=tmp_path)

    assert [event["project_id"] for event in by_action] == ["p1", "p2"]
    assert [event["action"] for event in by_project] == [
        "analysis.started",
        "project.deleted",
    ]
    assert since == []


def test_read_events_on_missing_log_returns_empty(tmp_path):
    assert read_events(home=tmp_path) == []


def test_audit_endpoint_returns_events(monkeypatch, tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    monkeypatch.setattr(audit_routes, "_manager", manager)
    record_event("project.deleted", project_id="p1", home=tmp_path)
    record_event("analysis.started", project_id="p1", home=tmp_path)

    client = TestClient(create_app())

    response = client.get("/api/audit", params={"limit": 1})

    assert response.status_code == 200
    assert [event["action"] for event in response.json()["events"]] == [
        "analysis.started"
    ]


def test_audit_endpoint_validates_limit(tmp_path):
    client = TestClient(create_app())

    assert client.get("/api/audit", params={"limit": 0}).status_code == 422
    assert client.get("/api/audit", params={"limit": 501}).status_code == 422


@pytest.mark.skipif(os.name != "posix", reason="POSIX permissions only")
def test_sensitive_files_are_owner_only(tmp_path):
    record_event("project.deleted", project_id="p1", home=tmp_path)
    WorkspaceManager(apkg_home=tmp_path)

    assert (tmp_path / "audit.log").stat().st_mode & 0o777 == 0o600
    assert (tmp_path / "projects.db").stat().st_mode & 0o777 == 0o600
