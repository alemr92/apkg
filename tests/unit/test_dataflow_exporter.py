from __future__ import annotations

from apkg.exporters import DataFlowExporter


def _sample_model() -> dict:
    return {
        "schema_version": "1.0",
        "metadata": {"generated_at": "2026-05-21T00:00:00Z", "apkg_version": "1.0.0"},
        "entities": {
            "controllers": [{"name": "AuthController", "file": "AuthController.java", "line": 1}],
            "services": [{"name": "UserService", "file": "UserService.java", "line": 1}],
            "repositories": [{"name": "UserRepository", "file": "UserRepository.java", "line": 1}],
            "dtos": [],
        },
        "relations": {"calls": [], "dependencies": []},
        "endpoints": [
            {"method": "POST", "route": "/api/auth/register", "controller": "AuthController"},
            {"method": "POST", "route": "/api/orders", "controller": "OrderController"},
            {"method": "GET", "route": "/api/products/search", "controller": "ProductController"},
        ],
    }


def test_dataflow_exporter_structure() -> None:
    md = DataFlowExporter().export(_sample_model())

    assert md.startswith("# Data Flow & Use Cases")
    assert "## Table of Contents" in md
    assert "## Main Data Flows" in md
    assert "## User Registration Flow" in md
    assert "## Order Creation Flow" in md
    assert "## Product Search Flow" in md
    assert "## Error Handling Flow" in md


def test_dataflow_exporter_includes_mermaid_and_explanations() -> None:
    md = DataFlowExporter().export(_sample_model())

    assert "graph LR" in md
    assert "sequenceDiagram" in md
    assert "Cache HIT" in md
    assert "Return 409 Conflict" in md
