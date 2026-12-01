from __future__ import annotations

from apkg.exporters.application_dossier_exporter import ApplicationDossierExporter


def test_application_dossier_exports_markdown_and_html():
    model = {
        "project_name": "CommerceSuite",
        "entities": {
            "services": [
                {
                    "name": "BillingService",
                    "package": "com.acme.billing",
                    "stereotype": "service",
                    "dependencies": ["InvoiceRepo"],
                },
                {
                    "name": "CatalogService",
                    "package": "com.acme.catalog",
                    "stereotype": "service",
                    "dependencies": [],
                },
            ]
        },
        "smell_analysis": {
            "smells": [
                {
                    "type": "solid:dip",
                    "severity": "medium",
                    "entity": "BillingService",
                    "description": "Depends on concrete impl",
                },
                {
                    "type": "long_method",
                    "severity": "low",
                    "entity": "CatalogService",
                    "description": "Long method",
                },
            ]
        },
    }

    exporter = ApplicationDossierExporter()
    md = exporter.export_markdown(model, "billing")
    assert "BillingService" in md
    assert "CatalogService" not in md
    assert "solid:dip" in md

    html = exporter.export_html(model, "billing")
    assert "<title>Dossier · billing</title>" in html
    assert "BillingService" in html
    assert "CatalogService" not in html
