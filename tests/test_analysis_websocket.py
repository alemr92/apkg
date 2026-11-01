"""Regression tests for analysis WebSocket authentication."""
from __future__ import annotations

import time
from types import SimpleNamespace

import pytest
from fastapi import WebSocketDisconnect
from fastapi.testclient import TestClient

from apkg.server import ws_tickets
from apkg.server.app import create_app
from apkg.server.routes import analysis as analysis_routes


def test_analysis_websocket_is_available_outside_api_prefix():
    client = TestClient(create_app())

    with client.websocket_connect("/ws/analysis/example-project") as websocket:
        message = websocket.receive_json()

    assert message == {"status": "idle"}


def test_analysis_websocket_rejects_missing_or_master_token(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "audit-secret")
    client = TestClient(create_app())

    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect("/ws/analysis/example-project"):
            pass

    with pytest.raises(WebSocketDisconnect):
        with client.websocket_connect(
            "/ws/analysis/example-project?token=audit-secret"
        ):
            pass


def test_analysis_websocket_accepts_a_valid_ticket(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "audit-secret")
    client = TestClient(create_app())
    ticket = ws_tickets.issue_ticket("example-project")

    with client.websocket_connect(
        f"/ws/analysis/example-project?ticket={ticket}"
    ) as websocket:
        assert websocket.receive_json() == {"status": "idle"}


def test_tickets_are_single_use_and_project_bound():
    ticket = ws_tickets.issue_ticket("project-a")

    assert ws_tickets.consume_ticket(ticket, "project-a") is True
    assert ws_tickets.consume_ticket(ticket, "project-a") is False

    other = ws_tickets.issue_ticket("project-a")
    assert ws_tickets.consume_ticket(other, "project-b") is False


def test_expired_ticket_is_rejected():
    ticket = ws_tickets.issue_ticket("project-a", ttl=-1)

    assert ws_tickets.consume_ticket(ticket, "project-a") is False


def test_ticket_endpoint_returns_ticket_for_known_project(monkeypatch):
    fake_manager = SimpleNamespace(get_project=lambda project_id: object())
    monkeypatch.setattr(analysis_routes, "_manager", fake_manager)
    client = TestClient(create_app())

    response = client.post("/api/projects/p1/ws-ticket")

    assert response.status_code == 200
    body = response.json()
    assert body["expires_in"] == 30
    assert ws_tickets.consume_ticket(body["ticket"], "p1") is True


def test_ticket_endpoint_rejects_unknown_project(monkeypatch):
    fake_manager = SimpleNamespace(get_project=lambda project_id: None)
    monkeypatch.setattr(analysis_routes, "_manager", fake_manager)
    client = TestClient(create_app())

    assert client.post("/api/projects/missing/ws-ticket").status_code == 404


def test_ticket_expiry_uses_monotonic_clock():
    ticket = ws_tickets.issue_ticket("p", ttl=0.01)
    time.sleep(0.02)

    assert ws_tickets.consume_ticket(ticket, "p") is False
