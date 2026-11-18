from __future__ import annotations

from apkg.exporters import EndpointsExporter


def _sample_model() -> dict:
    return {
        "schema_version": "1.0",
        "metadata": {"generated_at": "2026-05-21T00:00:00Z", "apkg_version": "1.1.0"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": []},
        "relations": {"calls": [], "dependencies": []},
        "endpoints": [
            {"method": "POST", "route": "/api/auth/login", "controller": "AuthController"},
            {"method": "GET", "route": "/api/users", "controller": "UserController"},
            {"method": "POST", "route": "/api/products", "controller": "ProductController"},
            {"method": "DELETE", "route": "/api/orders/{id}", "controller": "OrderController"},
        ],
    }


def test_endpoints_exporter_structure() -> None:
    md = EndpointsExporter().export(_sample_model())

    assert md.startswith("# API Endpoints Reference")
    assert "## Table of Contents" in md
    assert "## Authentication" in md
    assert "## Users" in md
    assert "## Products" in md
    assert "## Orders" in md
    assert "## Status Codes" in md
    assert "## Authentication Header" in md
    assert "## Rate Limiting" in md
    assert "## Filtering & Pagination" in md


def test_endpoints_exporter_includes_examples() -> None:
    md = EndpointsExporter().export(_sample_model())

    assert "POST /api/auth/login" in md
    assert "GET /api/users" in md
    assert "POST /api/products" in md
    assert "DELETE /api/orders/{id}" in md
    assert "Authorization: Bearer <JWT_TOKEN>" in md
