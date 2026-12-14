"""Editable report templates (EXP-04): sections, cover overrides, validation."""
from __future__ import annotations

from io import BytesIO

import pytest

from apkg.exporters.report_template import (
    ReportTemplateError,
    resolve_template,
    validate_template,
)


def _model() -> dict:
    return {
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "universal": {"classes": []},
    }


def _text(pdf_bytes: bytes) -> str:
    from pypdf import PdfReader

    reader = PdfReader(BytesIO(pdf_bytes))
    return " ".join(
        "\n".join((page.extract_text() or "") for page in reader.pages).split()
    )


def _pages(pdf_bytes: bytes) -> int:
    from pypdf import PdfReader

    return len(PdfReader(BytesIO(pdf_bytes)).pages)


def test_builtin_templates_resolve():
    assert resolve_template("default")["sections"]
    assert "executive_summary" in resolve_template("executive")["sections"]
    assert resolve_template("minimal")["sections"] == [
        "cover",
        "toc",
        "executive_summary",
        "entities",
        "entity_groups",
    ]


def test_unknown_template_and_section_fail_loudly():
    with pytest.raises(ReportTemplateError, match="unknown report template"):
        resolve_template("no-such-template")
    with pytest.raises(ReportTemplateError, match="unknown sections"):
        validate_template({"sections": ["cover", "invented_section"]})
    with pytest.raises(ReportTemplateError, match="report_type"):
        validate_template({"report_type": "blog", "sections": ["cover"]})
    with pytest.raises(ReportTemplateError, match="at least one section"):
        validate_template({"sections": []})


def test_default_template_matches_no_template(monkeypatch):
    from apkg.exporters.pdf_report_exporter import PDFReportExporter

    monkeypatch.setenv("APKG_PDF_RENDERER", "legacy")
    plain = PDFReportExporter().export(_model())
    defaulted = PDFReportExporter().export(_model(), template="default")
    assert _pages(plain) == _pages(defaulted)
    # The cover embeds the generation timestamp; compare ignoring it.
    import re

    def _stable(text: str) -> str:
        return re.sub(r"T\d{2}:\d{2}:\d{2}\.\d+", "T<TS>", text)[:400]

    assert _stable(_text(plain)) == _stable(_text(defaulted))


def test_minimal_template_shrinks_report(monkeypatch):
    from apkg.exporters.pdf_report_exporter import PDFReportExporter

    monkeypatch.setenv("APKG_PDF_RENDERER", "legacy")
    full = PDFReportExporter().export(_model())
    minimal = PDFReportExporter().export(_model(), template="minimal")

    assert _pages(minimal) < _pages(full)
    text = _text(minimal)
    assert "Resumen ejecutivo" in text
    assert "Metodología" not in text
    assert "Glosario" not in text


def test_cover_overrides_appear_in_pdf(monkeypatch):
    from apkg.exporters.pdf_report_exporter import PDFReportExporter

    monkeypatch.setenv("APKG_PDF_RENDERER", "legacy")
    pdf_bytes = PDFReportExporter().export(
        _model(),
        template={
            "sections": ["cover", "executive_summary"],
            "title_override": "Custom Cover Title",
            "subtitle_override": "Custom cover subtitle for the team.",
        },
    )
    text = _text(pdf_bytes)
    assert "Custom Cover Title" in text
    assert "Custom cover subtitle" in text


def test_api_rejects_unknown_template_section(tmp_path, monkeypatch):
    from fastapi import FastAPI
    from fastapi.testclient import TestClient

    from apkg.server.routes import exports as exports_routes
    from apkg.workspace.manager import WorkspaceManager

    manager = WorkspaceManager(apkg_home=tmp_path)
    project = manager.register_project("demo", str(tmp_path))
    manager.save_model(
        project.id,
        {
            "metadata": {"project_name": "demo"},
            "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
            "relations": {"calls": [], "dependencies": []},
            "universal": {"classes": []},
        },
    )
    monkeypatch.setattr(exports_routes, "_manager", manager)
    monkeypatch.setattr(
        exports_routes, "_generate_pdf", lambda model, kind, lang="es", template=None: b"%PDF-1.4 fake"
    )

    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    bad = client.post(
        f"/api/projects/{project.id}/export",
        json={"type": "onboarding", "template": {"sections": ["cover", "nope"]}},
    )
    assert bad.status_code == 422
    assert "unknown sections" in bad.json()["detail"]

    ok = client.post(f"/api/projects/{project.id}/export", json={"type": "onboarding", "template_name": "minimal"})
    assert ok.status_code == 200, ok.text
