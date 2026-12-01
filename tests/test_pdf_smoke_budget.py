from __future__ import annotations

from pathlib import Path

from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter


def test_pdf_audit_fallback_produces_valid_pdf(tmp_path: Path, monkeypatch):
    monkeypatch.setenv("APKG_PDF_ENGINE", "classic")
    model = {
        "project_name": "AuditSmoke",
        "metadata": {"project_name": "AuditSmoke", "language": "Java"},
        "entities": {
            "controllers": [{"name": "OrderController", "methods": ["listOrders"]}],
            "services": [{"name": "OrderService", "methods": ["createOrder"]}],
            "repositories": [],
            "dtos": [],
        },
        "architecture_analysis": {
            "score": {"overall": 82.0, "grade": "B"},
            "graph": {"num_nodes": 2, "num_edges": 1, "num_cycles": 0},
        },
        "smell_analysis": {"smells": []},
        "endpoints": [],
        "relations": {"calls": [], "dependencies": []},
    }

    data = PDFAuditReportExporter().export(model)
    assert data.startswith(b"%PDF-")
    assert len(data) > 1000
