"""INT27-03: Slack must really send (dry-run by default), SSRF-first.

No network: ``urlopen`` is replaced with recording fakes. The fake
responses mimic the ``urllib`` context-manager protocol Slack delivery
uses.
"""

from __future__ import annotations

import json

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import integrations as integrations_routes
from apkg.workspace.manager import WorkspaceManager

WEBHOOK = "https://hooks.slack.com/services/T000/B000/XXXX"


class _FakeResponse:
    def __init__(self, status: int = 200) -> None:
        self.status = status

    def __enter__(self):
        return self

    def __exit__(self, *exc) -> bool:
        return False


def _client(tmp_path, monkeypatch, *, configure_slack: bool = True):
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    monkeypatch.setattr(integrations_routes, "_manager", manager)
    if configure_slack:
        manager.set_credential("slack_token", WEBHOOK)
    return TestClient(create_app()), manager


def test_slack_notify_dry_run_never_contacts_slack(tmp_path, monkeypatch) -> None:
    client, _ = _client(tmp_path, monkeypatch)
    calls: list = []

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        calls.append(req)
        return _FakeResponse()

    monkeypatch.setattr(integrations_routes.urllib.request, "urlopen", recording_urlopen)

    response = client.post(
        "/api/settings/integrations/slack/notify",
        json={"text": "  Análisis completado  "},
    )

    assert response.status_code == 200
    body = response.json()
    assert body["dry_run"] is True
    assert body["delivered"] is False
    assert body["payload"] == {"text": "Análisis completado"}
    assert calls == []


def test_slack_notify_sends_real_message_when_confirmed(tmp_path, monkeypatch) -> None:
    client, _ = _client(tmp_path, monkeypatch)
    seen: dict = {}

    def recording_urlopen(req, timeout=None):  # noqa: ARG001
        seen["url"] = req.full_url
        seen["method"] = req.get_method()
        seen["data"] = req.data
        return _FakeResponse(200)

    monkeypatch.setattr(integrations_routes.urllib.request, "urlopen", recording_urlopen)

    response = client.post(
        "/api/settings/integrations/slack/notify",
        json={"text": "APKG: análisis de demo completado", "dry_run": False},
    )

    assert response.status_code == 200
    body = response.json()
    assert body == {"dry_run": False, "delivered": True, "status": 200}
    assert seen["url"] == WEBHOOK
    assert seen["method"] == "POST"
    assert json.loads(seen["data"].decode("utf-8")) == {"text": "APKG: análisis de demo completado"}


def test_slack_notify_requires_saved_webhook(tmp_path, monkeypatch) -> None:
    client, _ = _client(tmp_path, monkeypatch, configure_slack=False)

    response = client.post(
        "/api/settings/integrations/slack/notify",
        json={"text": "hola", "dry_run": False},
    )

    assert response.status_code == 400
    assert "not configured" in response.json()["detail"]


def test_slack_notify_refuses_non_slack_hosts(tmp_path, monkeypatch) -> None:
    client, manager = _client(tmp_path, monkeypatch)
    manager.set_credential("slack_token", "https://example.com/hook")

    response = client.post(
        "/api/settings/integrations/slack/notify",
        json={"text": "hola", "dry_run": False},
    )

    assert response.status_code == 400
    assert "SSRF" in response.json()["detail"]


def test_send_slack_message_reports_http_rejection(tmp_path, monkeypatch) -> None:
    def failing_urlopen(req, timeout=None):  # noqa: ARG001
        return _FakeResponse(404)

    monkeypatch.setattr(integrations_routes.urllib.request, "urlopen", failing_urlopen)

    with pytest.raises(RuntimeError, match="HTTP 404"):
        integrations_routes.send_slack_message(WEBHOOK, "hola")
