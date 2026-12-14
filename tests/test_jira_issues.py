"""INT27-04: Jira issue creation (dry-run default, real POST, SSRF-first).

No network: ``urlopen`` is replaced with recording fakes.
"""

from __future__ import annotations

import base64
import json

from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import integrations as integrations_routes
from apkg.workspace.manager import WorkspaceManager

BASE = "https://example.atlassian.net"
EMAIL = "operator@example.com"
TOKEN = "long-enough-token"


class _FakeResponse:
    def __init__(self, status: int = 201, payload: dict | None = None) -> None:
        self.status = status
        self._payload = payload or {"key": "APK-42", "id": "10042"}

    def __enter__(self):
        return self

    def __exit__(self, *exc) -> bool:
        return False

    def read(self) -> bytes:
        return json.dumps(self._payload).encode("utf-8")


def _client(tmp_path, monkeypatch, *, configured: bool = True):
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    monkeypatch.setattr(integrations_routes, "_manager", manager)
    if configured:
        manager.set_credential("jira_url", BASE)
        manager.set_credential("jira_email", EMAIL)
        manager.set_credential("jira_token", TOKEN)
    return TestClient(create_app())


def test_jira_issue_dry_run_never_contacts_jira(tmp_path, monkeypatch) -> None:
    client = _client(tmp_path, monkeypatch)
    calls: list = []

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        calls.append(req)
        return _FakeResponse()

    monkeypatch.setattr(integrations_routes.urllib.request, "urlopen", recording_urlopen)

    response = client.post(
        "/api/settings/integrations/jira/issues",
        json={
            "project_key": "APK",
            "summary": "[APKG] Hotspot: OrderService",
            "description": "Evidencia: src/OrderService.java:42",
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body["dry_run"] is True
    assert body["created"] is False
    assert body["payload"]["fields"]["project"] == {"key": "APK"}
    assert body["payload"]["fields"]["summary"] == "[APKG] Hotspot: OrderService"
    assert calls == []


def test_jira_issue_creates_really_when_confirmed(tmp_path, monkeypatch) -> None:
    client = _client(tmp_path, monkeypatch)
    seen: dict = {}

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        seen["url"] = req.full_url
        seen["method"] = req.get_method()
        seen["auth"] = req.get_header("Authorization")
        seen["data"] = req.data
        return _FakeResponse()

    monkeypatch.setattr(integrations_routes.urllib.request, "urlopen", recording_urlopen)

    response = client.post(
        "/api/settings/integrations/jira/issues",
        json={
            "project_key": "APK",
            "summary": "[APKG] Riesgo alto",
            "description": "Detalle con evidencia",
            "issue_type": "Bug",
            "dry_run": False,
        },
    )

    assert response.status_code == 200
    body = response.json()
    assert body == {
        "dry_run": False,
        "created": True,
        "status": 201,
        "key": "APK-42",
        "url": f"{BASE}/browse/APK-42",
    }
    assert seen["url"] == f"{BASE}/rest/api/3/issue"
    assert seen["method"] == "POST"
    expected_auth = "Basic " + base64.b64encode(f"{EMAIL}:{TOKEN}".encode()).decode()
    assert seen["auth"] == expected_auth
    # Token never travels in the URL.
    assert TOKEN not in seen["url"]
    payload = json.loads(seen["data"].decode("utf-8"))
    assert payload["fields"]["summary"] == "[APKG] Riesgo alto"
    assert payload["fields"]["issuetype"] == {"name": "Bug"}
    text = payload["fields"]["description"]["content"][0]["content"][0]["text"]
    assert text == "Detalle con evidencia"


def test_jira_issue_requires_saved_credentials(tmp_path, monkeypatch) -> None:
    client = _client(tmp_path, monkeypatch, configured=False)

    response = client.post(
        "/api/settings/integrations/jira/issues",
        json={"project_key": "APK", "summary": "x", "dry_run": False},
    )

    assert response.status_code == 400
    assert "not configured" in response.json()["detail"]


def test_jira_issue_refuses_private_base_url(tmp_path, monkeypatch) -> None:
    client = _client(tmp_path, monkeypatch)
    manager = integrations_routes._manager
    manager.set_credential("jira_url", "https://192.168.1.20")

    response = client.post(
        "/api/settings/integrations/jira/issues",
        json={"project_key": "APK", "summary": "x", "dry_run": False},
    )

    assert response.status_code == 400
    assert "SSRF" in response.json()["detail"]


def test_jira_sync_supported_now_true(tmp_path, monkeypatch) -> None:
    client = _client(tmp_path, monkeypatch)

    response = client.get("/api/settings/integrations")

    assert response.status_code == 200
    by_name = {item["name"]: item for item in response.json()["integrations"]}
    assert by_name["Jira"]["sync_supported"] is True
    assert "jira/issues" in by_name["Jira"]["status_note"]
