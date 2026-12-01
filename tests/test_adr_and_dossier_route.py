from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

from apkg.exporters.adr_generator import generate_adr_from_diff
from apkg.server.routes import exports as exports_routes
from apkg.workspace.manager import WorkspaceManager


def test_adr_generator_summarizes_structural_diff():
    base = {
        "entities": {"services": [{"name": "OrderService"}], "controllers": []},
        "architecture_analysis": {"graph": {"num_cycles": 2}},
    }
    head = {
        "entities": {
            "services": [{"name": "OrderService"}, {"name": "BillingService"}],
            "controllers": [{"name": "BillingController"}],
        },
        "architecture_analysis": {"graph": {"num_cycles": 1}},
    }

    adr = generate_adr_from_diff(base, head, adr_number=7)
    assert "# ADR-007:" in adr
    assert "`BillingService`" in adr
    assert "`BillingController`" in adr
    assert "2 → 1 (-1)" in adr


def test_export_dossier_route(tmp_path: Path, monkeypatch):
    manager = WorkspaceManager(apkg_home=tmp_path)
    proj = manager.register_project("suite", str(tmp_path))
    manager.save_model(
        proj.id,
        {
            "project_name": "Suite",
            "entities": {
                "services": [
                    {"name": "BillingService", "package": "com.acme.billing", "dependencies": []}
                ]
            },
            "smell_analysis": {"smells": []},
        },
    )
    monkeypatch.setattr(exports_routes, "_manager", manager)

    fapp = FastAPI()
    fapp.include_router(exports_routes.router, prefix="/api")
    client = TestClient(fapp)

    md_res = client.get(f"/api/projects/{proj.id}/export/dossier?app=billing&format=markdown")
    assert md_res.status_code == 200
    assert "BillingService" in md_res.text

    html_res = client.get(f"/api/projects/{proj.id}/export/dossier?app=billing&format=html")
    assert html_res.status_code == 200
    assert "<title>Dossier · billing</title>" in html_res.text
