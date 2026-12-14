"""QA27-02 live contract: every outbound integration stays dry-run silent.

Slack and Jira must never touch the network when the caller did not
confirm (dry-run by default), and must refuse SSRF-unsafe targets
before any dial. Real-service verification needs operator credentials;
this suite pins everything verifiable without them — with ``urlopen``
rigged to fail loudly if anything tries. (GitHub Checks / Sonar share
the same guard and are covered by their own suites.)
"""

from __future__ import annotations

import urllib.request

import pytest
from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import integrations as integrations_routes
from apkg.workspace.manager import WorkspaceManager

WEBHOOK = "https://hooks.slack.com/services/T000/B000/XXXX"


@pytest.fixture()
def rigged(tmp_path, monkeypatch):
    calls: list = []

    def _boom(*args, **kwargs):  # noqa: ANN002, ANN003
        calls.append((args, kwargs))
        raise AssertionError("network must not be touched in dry-run")

    monkeypatch.setattr(urllib.request, "urlopen", _boom)
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    monkeypatch.setattr(integrations_routes, "_manager", manager)
    return TestClient(create_app()), manager, calls


def test_slack_notify_dry_run_never_contacts_network(rigged) -> None:
    api_client, manager, calls = rigged
    manager.set_credential("slack_token", WEBHOOK)

    response = api_client.post(
        "/api/settings/integrations/slack/notify",
        json={"text": "Análisis completado"},
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert body["dry_run"] is True
    assert body["delivered"] is False
    assert calls == []


def test_jira_issue_dry_run_never_contacts_network(rigged) -> None:
    api_client, manager, calls = rigged
    manager.set_credential("jira_url", "https://acme.atlassian.net")
    manager.set_credential("jira_email", "ops@acme.example")
    manager.set_credential("jira_token", "secret-token")

    response = api_client.post(
        "/api/settings/integrations/jira/issues",
        json={
            "project_key": "OPS",
            "summary": "Revisar hallazgo",
            "description": "Evidencia",
        },
    )

    assert response.status_code == 200, response.text
    body = response.json()
    assert body.get("dry_run", True) is not False
    assert calls == []


def test_ssrf_refuses_private_targets_before_any_dial(rigged) -> None:
    _api_client, _manager, calls = rigged

    with pytest.raises(ValueError):
        integrations_routes.send_slack_message("https://192.168.1.5/hook", "hola")
    with pytest.raises(ValueError):
        integrations_routes.send_slack_message("https://10.0.0.9/hook", "hola")
    assert calls == []
