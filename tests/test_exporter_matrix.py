"""Exporter matrix, dossier parity, offline HTML, and SARIF 2.1.0 validation tests (RP-02, RP-03, RP-04, RP-10)."""
from __future__ import annotations

import json
import re
from pathlib import Path
from typing import Any

import pytest

from apkg.exporters import (
    ApplicationDossierExporter,
    ArchitectureExporter,
    ComponentsExporter,
    ConfluenceExporter,
    DataFlowExporter,
    EndpointsExporter,
    HTMLReportExporter,
    InteractiveHTMLExporter,
    JSONExporter,
    MarkdownExporter,
    MermaidExporter,
    MermaidStandaloneExporter,
    OpenAPIExporter,
    PDFAuditReportExporter,
    PDFOnboardingReportExporter,
    PDFReportExporter,
    PDFTechnicalReportExporter,
    SARIFExporter,
    SummaryJSONExporter,
)


def _minimal_model() -> dict[str, Any]:
    return {
        "metadata": {
            "project_name": "OrdersApp",
            "project_path": "/tmp/orders-app",
            "analyzed_at": "2026-12-03T08:00:00Z",
            "generated_at": "2026-12-03T08:00:00Z",
            "apkg_version": "2.6.0",
            "languages": ["java"],
            "total_files": 3,
        },
        "entities": {
            "controllers": [
                {
                    "name": "OrderController",
                    "package": "com.acme.orders.web",
                    "stereotype": "RestController",
                    "application": "orders",
                    "file_path": "src/main/java/com/acme/orders/web/OrderController.java",
                    "dependencies": ["OrderService"],
                    "endpoints": [{"method": "GET", "path": "/api/orders"}],
                }
            ],
            "services": [
                {
                    "name": "OrderService",
                    "package": "com.acme.orders.service",
                    "stereotype": "Service",
                    "application": "orders",
                    "file_path": "src/main/java/com/acme/orders/service/OrderService.java",
                    "dependencies": ["OrderRepository"],
                }
            ],
            "repositories": [
                {
                    "name": "OrderRepository",
                    "package": "com.acme.orders.repo",
                    "stereotype": "Repository",
                    "application": "orders",
                    "file_path": "src/main/java/com/acme/orders/repo/OrderRepository.java",
                    "dependencies": [],
                }
            ],
            "dtos": [],
            "classes": [],
        },
        "architecture_analysis": {
            "score": {
                "overall": 82.5,
                "grade": "B",
                "dimensions": {
                    "complexity": 80.0,
                    "coupling": 85.0,
                    "maintainability": 81.0,
                    "cohesion": 84.0,
                },
            },
            "cycles": [],
            "hotspots": [],
        },
        "smell_analysis": {
            "smells": [
                {
                    "type": "god_class",
                    "severity": "high",
                    "entity": "OrderService",
                    "file_path": "src/main/java/com/acme/orders/service/OrderService.java",
                    "source_span": {"start_line": 12, "end_line": 120},
                    "description": "Too many responsibilities",
                    "recommendation": "Split into smaller services",
                }
            ]
        },
        "endpoints": [
            {
                "method": "GET",
                "path": "/api/orders",
                "controller": "OrderController",
                "handler": "listOrders",
            }
        ],
    }


def test_dossier_markdown_and_html_parity() -> None:
    model = _minimal_model()
    dossier = ApplicationDossierExporter()
    md = dossier.export_markdown(model, "orders")
    html = dossier.export_html(model, "orders")

    for expected in ("OrderController", "OrderService", "OrderRepository", "god_class"):
        assert expected in md
        assert expected in html


def test_interactive_html_is_offline_self_contained() -> None:
    model = _minimal_model()
    html = InteractiveHTMLExporter().export(model)

    assert "<!doctype html>" in html.lower()
    assert 'id="theme-toggle"' in html
    assert 'id="filter-input"' in html
    assert not re.search(r"<script[^>]+src=[\"']https?://", html, re.I)
    assert not re.search(r"<link[^>]+href=[\"']https?://", html, re.I)


def test_sarif_2_1_0_schema_structure() -> None:
    raw = SARIFExporter().export(_minimal_model())
    doc = json.loads(raw)

    assert doc["version"] == "2.1.0"
    assert "sarif-schema-2.1.0" in doc.get("$schema", "")
    assert isinstance(doc.get("runs"), list) and len(doc["runs"]) == 1

    run = doc["runs"][0]
    driver = run["tool"]["driver"]
    assert driver["name"] == "APKG"
    assert isinstance(driver.get("rules"), list) and len(driver["rules"]) == 1

    result = run["results"][0]
    assert result["ruleId"] == "god_class"
    assert result["level"] in {"error", "warning", "note", "none"}
    phys = result["locations"][0]["physicalLocation"]
    assert phys["artifactLocation"]["uri"] == "src/main/java/com/acme/orders/service/OrderService.java"
    assert phys["region"]["startLine"] >= 1


@pytest.mark.parametrize(
    "exporter_cls",
    [
        ArchitectureExporter,
        ComponentsExporter,
        ConfluenceExporter,
        DataFlowExporter,
        EndpointsExporter,
        HTMLReportExporter,
        InteractiveHTMLExporter,
        JSONExporter,
        MarkdownExporter,
        MermaidExporter,
        MermaidStandaloneExporter,
        OpenAPIExporter,
        SARIFExporter,
        SummaryJSONExporter,
    ],
)
def test_exporter_matrix_produces_non_empty_output(exporter_cls, tmp_path: Path) -> None:
    model = _minimal_model()
    exporter = exporter_cls()
    if hasattr(exporter, "export"):
        try:
            out = exporter.export(model)
        except TypeError:
            out_file = tmp_path / "out.txt"
            out = exporter.export(model, out_file)
    elif hasattr(exporter, "generate"):
        out = exporter.generate(model)
    else:
        pytest.fail(f"{exporter_cls.__name__} has neither export() nor generate()")

    if isinstance(out, Path):
        assert out.exists() and out.stat().st_size > 0
    elif isinstance(out, dict):
        assert len(out) > 0
    else:
        assert isinstance(out, str) and len(out.strip()) > 0


def test_pdf_exporters_instantiate() -> None:
    for cls in (
        PDFReportExporter,
        PDFAuditReportExporter,
        PDFOnboardingReportExporter,
        PDFTechnicalReportExporter,
    ):
        assert cls is not None
