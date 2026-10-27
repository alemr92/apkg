"""Regression tests for integration credential boundaries."""
from __future__ import annotations

import urllib.error

from fastapi.testclient import TestClient

from apkg.server.app import create_app
from apkg.server.routes import integrations as integrations_routes
from apkg.workspace.manager import WorkspaceManager


def _client(tmp_path, monkeypatch):
    manager = WorkspaceManager(apkg_home=tmp_path / "home")
    monkeypatch.setattr(integrations_routes, "_manager", manager)
    monkeypatch.setattr(
        integrations_routes.urllib.request,
        "urlopen",
        lambda *args, **kwargs: (_ for _ in ()).throw(urllib.error.URLError("offline test")),
    )
    return TestClient(create_app())


def test_mock_integration_tokens_are_rejected_by_default(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    monkeypatch.delenv("APKG_ALLOW_MOCK_INTEGRATIONS", raising=False)

    response = client.post(
        "/api/settings/integrations",
        json={"name": "GitHub", "token": "apkg_mock_test"},
    )

    assert response.status_code == 400


def test_mock_integration_tokens_require_explicit_opt_in(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)
    monkeypatch.setenv("APKG_ALLOW_MOCK_INTEGRATIONS", "1")

    response = client.post(
        "/api/settings/integrations",
        json={"name": "GitHub", "token": "apkg_mock_test"},
    )

    assert response.status_code == 200
    assert response.json()["connected"] is True


def test_unsupported_integrations_are_rejected(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)

    response = client.post(
        "/api/settings/integrations",
        json={"name": "NotAProvider", "token": "long-enough-token"},
    )

    assert response.status_code == 400


def test_integration_list_only_contains_supported_providers(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)

    response = client.get("/api/settings/integrations")

    assert response.status_code == 200
    assert [item["name"] for item in response.json()["integrations"]] == [
        "GitHub",
        "Jira",
        "Slack",
    ]


def test_slack_validation_does_not_send_a_test_message(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)

    response = client.post(
        "/api/settings/integrations",
        json={
            "name": "Slack",
            "token": "https://hooks.slack.com/services/T000/B000/XXXX",
        },
    )

    assert response.status_code == 200
    assert response.json()["connected"] is True


def test_jira_credentials_require_https(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)

    response = client.post(
        "/api/settings/integrations",
        json={
            "name": "Jira",
            "url": "http://example.atlassian.net",
            "email": "operator@example.com",
            "token": "long-enough-token",
        },
    )

    assert response.status_code == 400


def test_jira_credentials_accept_https_shape(tmp_path, monkeypatch):
    client = _client(tmp_path, monkeypatch)

    response = client.post(
        "/api/settings/integrations",
        json={
            "name": "Jira",
            "url": "https://example.atlassian.net",
            "email": "operator@example.com",
            "token": "long-enough-token",
        },
    )

    assert response.status_code == 200
    assert response.json()["connected"] is True
