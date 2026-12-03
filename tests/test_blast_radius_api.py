"""Tests for graph blast radius calculation and API endpoint (AN-17)."""
from __future__ import annotations

from fastapi.testclient import TestClient

from apkg.graph.graph_analyzer import compute_blast_radius
from apkg.server.app import create_app


def test_compute_blast_radius_finds_transitive_dependents() -> None:
    model = {
        "architecture_analysis": {
            "graph": {
                "edges": [
                    {"source": "OrderController", "target": "OrderService"},
                    {"source": "OrderService", "target": "OrderRepository"},
                    {"source": "BillingService", "target": "OrderService"},
                    {"source": "UnrelatedJob", "target": "AuditRepo"},
                ]
            }
        }
    }

    result = compute_blast_radius(model, "OrderRepository", max_hops=3)
    assert result["target"] == "OrderRepository"
    assert result["hops"] == {
        "1": ["OrderService"],
        "2": ["BillingService", "OrderController"],
    }
    assert result["total_impacted"] == 3
    assert set(result["impacted_nodes"]) == {"OrderService", "BillingService", "OrderController"}


def test_blast_radius_endpoint_returns_404_for_missing_project() -> None:
    client = TestClient(create_app())
    resp = client.get("/api/projects/__missing_project__/graph/blast-radius?target=OrderRepository")
    assert resp.status_code == 404
    assert resp.json()["code"] == "not_found"
