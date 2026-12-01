from __future__ import annotations

from pathlib import Path

from fastapi import FastAPI
from fastapi.testclient import TestClient

from apkg.server.routes import projects as projects_routes


def test_filesystem_browse_lists_subdirectories_and_marks_repos(tmp_path: Path):
    repo_dir = tmp_path / "my-spring-app"
    repo_dir.mkdir()
    (repo_dir / "pom.xml").write_text("<project/>", encoding="utf-8")

    plain_dir = tmp_path / "notes"
    plain_dir.mkdir()

    fapp = FastAPI()
    fapp.include_router(projects_routes.router, prefix="/api")
    client = TestClient(fapp)

    res = client.get(f"/api/filesystem/browse?path={tmp_path}")
    assert res.status_code == 200
    data = res.json()
    assert data["current_path"] == str(tmp_path.resolve())
    by_name = {d["name"]: d for d in data["directories"]}
    assert by_name["my-spring-app"]["is_repo"] is True
    assert by_name["notes"]["is_repo"] is False
