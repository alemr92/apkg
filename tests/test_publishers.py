"""Outbound publishers (EXP-09): dry-run defaults, token + SSRF gates."""
from __future__ import annotations

import json

import pytest

from apkg.publishers import (
    publish_confluence_page,
    publish_github_asset,
    publish_github_release,
)


def test_github_release_dry_run_builds_payload_without_network():
    result = publish_github_release(
        "owner/repo", tag="v1.2.3", name="Release", body="notes", dry_run=True
    )
    assert result["dry_run"] is True
    assert result["published"] is False
    assert result["url"] == "https://api.github.com/repos/owner/repo/releases"
    assert result["payload"] == {
        "tag_name": "v1.2.3",
        "name": "Release",
        "body": "notes",
        "draft": False,
    }


def test_github_asset_dry_run_reports_size():
    result = publish_github_asset("owner/repo", 7, "evidence.zip", b"zip-bytes", dry_run=True)
    assert result["dry_run"] is True
    assert result["size_bytes"] == 9
    assert "releases/7/assets" in result["url"]


def test_confluence_dry_run_builds_storage_payload():
    result = publish_confluence_page(
        "https://acme.atlassian.net",
        space_key="ARCH",
        title="APKG — demo",
        body_storage_format="<p>hello</p>",
        dry_run=True,
    )
    assert result["dry_run"] is True
    assert result["url"] == "https://acme.atlassian.net/wiki/rest/api/content"
    payload = json.loads(json.dumps(result["payload"]))
    assert payload["space"] == {"key": "ARCH"}
    assert payload["body"]["storage"]["representation"] == "storage"


def test_publish_without_token_is_refused():
    with pytest.raises(ValueError, match="token is required"):
        publish_github_release("owner/repo", tag="v1", name="n", body="b", dry_run=False)
    with pytest.raises(ValueError, match="token is required"):
        publish_confluence_page(
            "https://acme.atlassian.net",
            space_key="ARCH",
            title="t",
            body_storage_format="<p/>",
            dry_run=False,
        )


def test_unsafe_or_foreign_hosts_are_refused():
    with pytest.raises(ValueError, match="HTTPS"):
        publish_github_release(
            "owner/repo", tag="v1", name="n", body="b", api_base="http://api.github.com"
        )
    with pytest.raises(ValueError, match="HTTPS"):
        publish_github_release(
            "owner/repo", tag="v1", name="n", body="b", api_base="https://evil.example.com"
        )
    with pytest.raises(ValueError, match="HTTPS"):
        publish_confluence_page(
            "https://169.254.169.254",
            space_key="ARCH",
            title="t",
            body_storage_format="<p/>",
        )


def test_invalid_repo_or_tag_rejected():
    with pytest.raises(ValueError):
        publish_github_release("noslash", tag="v1", name="n", body="b")
    with pytest.raises(ValueError):
        publish_github_release("owner/repo", tag="  ", name="n", body="b")


def _api_client(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(
        project.id,
        {
            "metadata": {"project_name": "demo"},
            "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
            "relations": {"calls": [], "dependencies": []},
            "universal": {"classes": []},
        },
    )
    monkeypatch.setattr(exports_routes, "_manager", manager)
    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    return TestClient(app), project.id


def test_api_github_dry_run_and_token_gate(tmp_path, monkeypatch):
    client, pid = _api_client(tmp_path, monkeypatch)

    dry = client.post(
        f"/api/projects/{pid}/publish/github",
        json={"repo": "owner/repo", "tag": "v2026.1"},
    )
    assert dry.status_code == 200, dry.text
    assert dry.json()["dry_run"] is True

    real = client.post(
        f"/api/projects/{pid}/publish/github",
        json={"repo": "owner/repo", "tag": "v2026.1", "dry_run": False},
    )
    assert real.status_code == 422
    assert "token is required" in real.json()["detail"]

    bad_host = client.post(
        f"/api/projects/{pid}/publish/github",
        json={"repo": "owner/repo", "tag": "v1", "api_base": "https://evil.example.com"},
    )
    assert bad_host.status_code == 422


def test_api_confluence_dry_run(tmp_path, monkeypatch):
    client, pid = _api_client(tmp_path, monkeypatch)

    dry = client.post(
        f"/api/projects/{pid}/publish/confluence",
        json={
            "base_url": "https://acme.atlassian.net",
            "space_key": "ARCH",
        },
    )
    assert dry.status_code == 200, dry.text
    payload = dry.json()["payload"]
    assert payload["title"].startswith("APKG architecture")
    assert "storage" in payload["body"]
