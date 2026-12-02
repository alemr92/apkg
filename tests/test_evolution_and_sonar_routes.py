from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

from apkg.server.routes import analysis as analysis_routes
from apkg.server.routes import exports as exports_routes
from apkg.workspace.manager import WorkspaceManager


def test_interactive_html_and_sonar_findings_routes(tmp_path: Path, monkeypatch):
    repo = tmp_path / "demo_repo"
    (repo / "src").mkdir(parents=True)
    (repo / "src" / "App.java").write_text(
        'public class App { void run() { try {} catch (Exception e) {} } }\n',
        encoding="utf-8",
    )

    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    proj = manager.register_project("demo", str(repo))
    manager.save_model(
        proj.id,
        {
            "project_name": "Demo",
            "architecture_analysis": {"score": {"overall": 85.0}},
            "entities": {"services": [{"name": "App", "package": "com.demo", "dependencies": []}]},
            "smell_analysis": {"smells": []},
        },
    )
    monkeypatch.setattr(exports_routes, "_manager", manager)
    monkeypatch.setattr(analysis_routes, "_manager", manager)

    fapp = FastAPI()
    fapp.include_router(exports_routes.router, prefix="/api")
    fapp.include_router(analysis_routes.router, prefix="/api")
    client = TestClient(fapp)

    html_res = client.get(f"/api/projects/{proj.id}/export/html-interactive")
    assert html_res.status_code == 200
    assert "theme-toggle" in html_res.text
    assert "Demo" in html_res.text

    sonar_res = client.get(f"/api/projects/{proj.id}/sonar-findings")
    assert sonar_res.status_code == 200
    body = sonar_res.json()
    assert body["total"] >= 1
    assert any(f["rule_id"] == "sonar:empty-catch" for f in body["findings"])
