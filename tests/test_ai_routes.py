"""Unit tests for the new AI and roadmap routes."""
from __future__ import annotations

import json
from unittest.mock import MagicMock, patch
from fastapi.testclient import TestClient

from apkg.server.app import create_app

client = TestClient(create_app())


def test_portfolio_summary_empty():
    """Test portfolio summary endpoint when no projects exist."""
    with patch("apkg.workspace.WorkspaceManager.list_projects", return_value=[]):
        response = client.get("/api/portfolio/summary")
        assert response.status_code == 200
        data = response.json()
        assert data["total_projects"] == 0
        assert data["average_score"] == 0.0


def test_chat_assistant_fallback():
    """Test AI chat assistant fallback response when OpenAI key is missing."""
    mock_project = MagicMock()
    mock_project.name = "Test Project"
    
    mock_model = {
        "universal": {"classes": []},
        "endpoints": [],
        "architecture_analysis": {
            "smells": {"detected": []},
            "score": {"overall": 80},
            "recommendations": []
        }
    }

    with patch("apkg.workspace.WorkspaceManager.get_project", return_value=mock_project), \
         patch("apkg.workspace.WorkspaceManager.load_model", return_value=mock_model), \
         patch("apkg.workspace.WorkspaceManager.get_credential", return_value=None):
        
        response = client.post(
            "/api/projects/p1/ai/chat",
            json={"query": "Dame detalles del score de salud"}
        )
        assert response.status_code == 200
        data = response.json()
        assert "Salud" in data["answer"]
        # INT27-07: local answers disclose themselves (never pretend LLM).
        assert data["mode"] == "local-fallback"
        assert data["mode_reason"] == "no-provider-configured"


def test_git_hotspots_empty():
    """Test git hotspots returns empty list if git info is missing."""
    mock_project = MagicMock()
    mock_model = {"git": None}

    with patch("apkg.workspace.WorkspaceManager.get_project", return_value=mock_project), \
         patch("apkg.workspace.WorkspaceManager.load_model", return_value=mock_model):
        
        response = client.get("/api/projects/p1/git/hotspots")
        assert response.status_code == 200
        assert response.json() == {"hotspots": []}


def test_telemetry_flow():
    """Test telemetry trace ingestion and dead endpoint identification."""
    mock_project = MagicMock()
    mock_model = {
        "endpoints": [
            {"method": "GET", "route": "/api/users", "controller": "UserController"},
            {"method": "POST", "route": "/api/users", "controller": "UserController"}
        ]
    }

    with patch("apkg.workspace.WorkspaceManager.get_project", return_value=mock_project), \
         patch("apkg.workspace.WorkspaceManager.load_model", return_value=mock_model):
        
        # 1. Ingest trace for GET /api/users
        trace_data = [{
            "span_name": "GET /api/users",
            "controller": "UserController",
            "duration_ms": 12.5,
            "timestamp": "2026-06-09T20:00:00"
        }]
        ingest_res = client.post("/api/projects/p1/telemetry/traces", json=trace_data)
        assert ingest_res.status_code == 200
        assert ingest_res.json()["status"] == "success"

        # 2. Query dead endpoints (POST /api/users should be dead, GET active)
        dead_res = client.get("/api/projects/p1/telemetry/dead-endpoints")
        assert dead_res.status_code == 200
        data = dead_res.json()
        assert data["total_static_endpoints"] == 2
        assert data["active_endpoints_count"] == 1
        assert data["dead_endpoints_count"] == 1
        assert data["dead_endpoints"][0]["route"] == "/api/users"
        assert data["dead_endpoints"][0]["method"] == "POST"
