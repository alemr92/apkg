"""Readiness details (API-15)."""
from __future__ import annotations

from fastapi.testclient import TestClient

from apkg import __version__
from apkg.server.app import create_app
from apkg.workspace.database import SCHEMA_VERSION


def test_ready_reports_version_schema_queue_and_disk(monkeypatch, tmp_path):
    # A migrated workspace is required for the schema version to be readable.
    monkeypatch.setenv("APKG_HOME", str(tmp_path))
    from apkg.workspace import WorkspaceManager

    WorkspaceManager()

    body = TestClient(create_app()).get("/api/ready").json()

    assert body["version"] == __version__
    assert body["schema_version"] == SCHEMA_VERSION
    assert isinstance(body["queue_depth"], int)
    assert isinstance(body["watchers"], int)
    assert body["disk_free_mb"] is None or body["disk_free_mb"] >= 0
    assert body["status"] in {"ready", "degraded"}
