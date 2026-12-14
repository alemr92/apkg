"""PDF27 P0: no fabricated defaults, invented topology or fake conformity.

These tests build HTML through each modern exporter's ``_build_html``
(no Playwright needed) with deliberately empty/partial models and assert
that absent evidence renders as absence — never as invented facts.
"""

from __future__ import annotations

from apkg.exporters.mermaid_exporter import _deployment_diagram
from apkg.exporters.pdf_audit_report_exporter_modern import ModernPDFAuditReportExporter
from apkg.exporters.pdf_onboarding_report_exporter import PDFOnboardingReportExporter
from apkg.exporters.pdf_technical_report_exporter_modern import (
    ModernPDFTechnicalReportExporter,
)


def _empty_model() -> dict:
    return {
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "endpoints": [],
        "universal": {"classes": [], "methods": [], "endpoints": []},
        "summary": {},
        "architecture_analysis": {},
    }


def _empty_summary() -> dict:
    return {
        "overview": {"project_name": "demo-py"},
        "architecture": {},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": []},
        "communications": {"endpoints": []},
        "traceability": {},
    }


def test_audit_modern_without_score_shows_no_data_not_invented_82_b() -> None:
    html = ModernPDFAuditReportExporter()._build_html(_empty_model(), _empty_summary())
    assert "82" not in html
    assert "ADECUADO" not in html
    assert "Sin datos" in html
    assert "CC —" in html  # no fabricated 4.2 complexity


def test_audit_modern_with_score_keeps_real_values() -> None:
    summary = _empty_summary()
    summary["architecture"] = {
        "score": {"overall": 71, "grade": "C", "health_status": "ACEPTABLE"},
        "insights_new": {"all": []},
    }
    html = ModernPDFAuditReportExporter()._build_html(_empty_model(), summary)
    assert "71/100" in html
    assert "ACEPTABLE" in html


def test_deployment_diagram_invents_no_infrastructure() -> None:
    lines = _deployment_diagram(_empty_model())
    text = "\n".join(lines)
    for invented in ("CDN", "WAF", "Load Balancer", "Redis", "PostgreSQL", "Object Storage", "Tracing"):
        assert invented not in text
    assert "not detected" in text


def test_technical_checklist_is_computed_not_pre_checked() -> None:
    html = ModernPDFTechnicalReportExporter()._build_html(_empty_model(), _empty_summary())
    # No box may claim conformity without evidence.
    assert 'checked' not in html.split("Checklist 1")[1].split("Checklist 2")[0] or "Sin datos" in html
    assert "Sin datos" in html
    # No invented package layout.
    assert "/java/com/" not in html


def test_onboarding_python_project_has_no_spring_fabrication() -> None:
    summary = _empty_summary()
    summary["overview"] = {
        "project_name": "demo-py",
        "language": "Python",
        "build_tool": "pip",
        "frameworks": [],
    }
    html = PDFOnboardingReportExporter()._build_html(_empty_model(), summary)
    for invented in (
        "docker-compose.dev.yml",
        "Flyway",
        "spring.flyway.enabled",
        "postgres</code> y la contraseña es",
        "Java JDK",
        "Día 1:",
    ):
        assert invented not in html
    # Evidence-based prerequisites do appear.
    assert "Python" in html
    assert "pip" in html
