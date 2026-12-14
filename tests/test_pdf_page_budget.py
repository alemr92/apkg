"""PDF27-05: measured page budgets (CI gate against report bloat).

Measured 2026-12-14 on a synthetic 200-entity model via the ReportLab
path (no Playwright): onboarding default 92 pp. (after entity-detail
pruning; was 272), executive 4 pp., audit 10 pp., technical 63 pp.
The budgets below leave headroom for real models while failing loudly
if templates re-inflate.
"""

from __future__ import annotations

from io import BytesIO

import pytest
from pypdf import PdfReader

from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter
from apkg.exporters.pdf_report_exporter import PDFReportExporter
from apkg.exporters.pdf_technical_report_exporter import PDFTechnicalReportExporter
from apkg.exporters.report_template import resolve_template


def _big_model(n_per_kind: int = 50) -> dict:
    def entries(prefix: str, suffix: str, annotations: list[str]) -> list[dict]:
        return [
            {
                "name": f"{prefix}{i}{suffix}",
                "annotations": annotations,
                "methods": [{"name": f"m{i}", "file": f"src/{prefix}{i}.java", "line": i + 1}],
                "fields": [],
                "file": f"src/{prefix}{i}.java",
                "line": i + 1,
            }
            for i in range(n_per_kind)
        ]

    controllers = entries("Controller", "", ["RestController"])
    services = entries("Service", "", ["Service"])
    repos = entries("Repo", "Repository", ["Repository"])
    dtos = entries("DTO", "DTO", [])
    return {
        "metadata": {"project_name": "big-demo", "detection": {"language": {"name": "Java"}}},
        "entities": {
            "controllers": controllers,
            "services": services,
            "repositories": repos,
            "dtos": dtos,
            "events": [],
        },
        "relations": {"calls": [], "dependencies": []},
        "universal": {"classes": controllers + services + repos + dtos},
        "summary": {"archScore": {"overall": 80, "grade": "B"}},
        "architecture_analysis": {"score": {"overall": 80, "grade": "B"}},
    }


def _pages(pdf: bytes) -> int:
    return len(PdfReader(BytesIO(pdf)).pages)


@pytest.fixture(scope="module")
def big_model() -> dict:
    return _big_model(50)


def test_executive_onboarding_stays_within_budget(big_model: dict) -> None:
    pdf = PDFReportExporter().export(big_model, template=resolve_template("executive"))
    assert _pages(pdf) <= 15


def test_default_onboarding_does_not_bloat_beyond_guard(big_model: dict) -> None:
    pdf = PDFReportExporter().export(big_model, template=resolve_template("default"))
    # Measured 92 pp. after pruning; 120 is the roadmap budget.
    assert _pages(pdf) <= 120


def test_audit_and_technical_stay_bounded(big_model: dict) -> None:
    assert _pages(PDFAuditReportExporter().export(big_model)) <= 25
    assert _pages(PDFTechnicalReportExporter().export(big_model)) <= 120
