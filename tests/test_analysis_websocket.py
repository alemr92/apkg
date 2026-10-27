"""Regression test for the analysis WebSocket path expected by the dashboard."""
from __future__ import annotations

import pytest
from fastapi import WebSocketDisconnect
from fastapi.testclient import TestClient

from apkg.server.app import create_app


def test_analysis_websocket_is_available_outside_api_prefix():
    client = TestClient(create_app())

    with client.websocket_connect("/ws/analysis/example-project") as websocket:
        message = websocket.receive_json()

    assert message == {"status": "idle"}


def test_analysis_websocket_requires_token_when_configured(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "audit-secret")
    client = TestClient(create_app())

    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect("/ws/analysis/example-project"):
            pass

    with client.websocket_connect(
        "/ws/analysis/example-project?token=audit-secret"
    ) as websocket:
        assert websocket.receive_json() == {"status": "idle"}
