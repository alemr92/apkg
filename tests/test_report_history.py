from __future__ import annotations

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from apkg.server.routes import exports
from apkg.workspace.manager import WorkspaceManager


@pytest.fixture
def fresh_manager(tmp_path):
    return WorkspaceManager(apkg_home=tmp_path)


@pytest.fixture
def client(fresh_manager):
    exports._manager = fresh_manager
    fapp = FastAPI()
    fapp.include_router(exports.router, prefix="/api")
    with TestClient(fapp) as c:
        yield c


def test_report_records_are_listed_newest_first(fresh_manager):
    project = fresh_manager.register_project("reports", ".")
    fresh_manager.add_report_record(project.id, "onboarding", "onboarding_report.pdf", 1024)
    fresh_manager.add_report_record(project.id, "audit", "audit_report.pdf", 2048)

    records = fresh_manager.list_reports()

    assert [r["report_type"] for r in records] == ["audit", "onboarding"]
    assert records[0]["project_name"] == "reports"
    assert records[0]["size_bytes"] == 2048


def test_list_reports_paginates_with_limit_and_offset(client, fresh_manager):
    project = fresh_manager.register_project("paged", ".")
    for index in range(3):
        fresh_manager.add_report_record(project.id, "audit", f"audit-{index}.pdf", 100 + index)

    first_page = client.get("/api/reports", params={"limit": 2, "offset": 0}).json()
    second_page = client.get("/api/reports", params={"limit": 2, "offset": 2}).json()

    assert len(first_page) == 2
    assert len(second_page) == 1
    assert {r["id"] for r in first_page}.isdisjoint({r["id"] for r in second_page})
    # Out-of-range pagination params are rejected, not silently clamped.
    assert client.get("/api/reports", params={"limit": 0}).status_code == 422
    assert client.get("/api/reports", params={"offset": -1}).status_code == 422


def test_delete_report_record(fresh_manager):
    project = fresh_manager.register_project("reports", ".")
    record = fresh_manager.add_report_record(project.id, "technical", "technical_report.pdf", 512)

    assert fresh_manager.delete_report(record["id"]) is True
    assert fresh_manager.delete_report(record["id"]) is False
    assert fresh_manager.list_reports() == []


def test_export_records_history_and_downloads_without_duplicating(client, fresh_manager, monkeypatch):
    project = fresh_manager.register_project("exports", ".")
    monkeypatch.setattr(
        fresh_manager,
        "load_model",
        lambda project_id: {"metadata": {"project_name": "exports"}},
    )
    monkeypatch.setattr(exports, "_generate_pdf", lambda model, kind: b"%PDF-1.4 test")

    response = client.post(f"/api/projects/{project.id}/export", json={"type": "audit"})
    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"

    listed = client.get("/api/reports").json()
    assert len(listed) == 1
    assert listed[0]["report_type"] == "audit"
    assert listed[0]["project_name"] == "exports"
    assert listed[0]["size_bytes"] == len(b"%PDF-1.4 test")

    download = client.get(f"/api/projects/{project.id}/export/audit")
    assert download.status_code == 200
    assert download.content == b"%PDF-1.4 test"

    # Downloading does not add a second history entry.
    assert len(client.get("/api/reports").json()) == 1

    deleted = client.delete(f"/api/reports/{listed[0]['id']}")
    assert deleted.status_code == 200
    assert client.get("/api/reports").json() == []


def test_download_reports_when_no_pdf_exists(client, fresh_manager):
    project = fresh_manager.register_project("empty", ".")

    response = client.get(f"/api/projects/{project.id}/export/technical")
    assert response.status_code == 404
    assert "not been generated" in response.json()["detail"]
