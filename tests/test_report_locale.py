"""Report language contract (EXP-02 + EXP-02b): declaration, honest refusal,
and the real ES->EN dictionary gate for the ReportLab PDF exporters."""

from __future__ import annotations

import hashlib
from pathlib import Path

import pytest

from apkg.exporters.report_locale import (
    SUPPORTED_REPORT_LANGUAGES,
    declared_pdf_language,
    normalize_report_language,
    pdf_lang_metadata,
)


class TestNormalize:
    def test_spanish_variants_normalize(self):
        assert normalize_report_language("es") == "es"
        assert normalize_report_language("es-ES") == "es"
        assert normalize_report_language(" ES ") == "es"
        assert normalize_report_language(None) == "es"
        assert normalize_report_language("") == "es"

    def test_english_variants_normalize(self):
        # EXP-02b: en is now backed by a real dictionary (see gate below).
        assert normalize_report_language("en") == "en"
        assert normalize_report_language("EN-us") == "en"
        assert normalize_report_language(" en ") == "en"

    def test_unsupported_language_is_refused_not_faked(self):
        with pytest.raises(ValueError, match="not supported"):
            normalize_report_language("fr")
        with pytest.raises(ValueError, match="not supported"):
            normalize_report_language("de")


def test_pdf_lang_metadata_roundtrip_and_validity():
    from io import BytesIO

    from pypdf import PdfReader

    from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter

    model = {
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "universal": {"classes": []},
    }
    raw = PDFAuditReportExporter().export(model)
    tagged = pdf_lang_metadata(raw, "es")

    assert declared_pdf_language(tagged) == "es"
    reader = PdfReader(BytesIO(tagged))
    assert len(reader.pages) >= 1
    assert tagged.startswith(b"%PDF-")


def test_non_pdf_input_is_unchanged():
    assert pdf_lang_metadata(b"not a pdf", "es") == b"not a pdf"
    assert declared_pdf_language(b"not a pdf") is None


def test_export_route_declares_language_and_rejects_unsupported(tmp_path, monkeypatch):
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
        exports_routes,
        "_generate_pdf",
        lambda model, kind, lang="es", template=None: b"%PDF-1.4 fake",
    )

    app = FastAPI()
    app.include_router(exports_routes.router, prefix="/api")
    client = TestClient(app)

    ok = client.post(f"/api/projects/{project.id}/export", json={"type": "audit", "lang": "es"})
    assert ok.status_code == 200, ok.text
    assert ok.headers["content-language"] == "es"
    assert ok.headers["x-checksum-sha256"] == hashlib.sha256(ok.content).hexdigest()

    # EXP-02b: en is accepted now; fr is still honestly refused.
    english = client.post(f"/api/projects/{project.id}/export", json={"type": "audit", "lang": "en"})
    assert english.status_code == 200, english.text
    assert english.headers["content-language"] == "en"

    rejected = client.post(f"/api/projects/{project.id}/export", json={"type": "audit", "lang": "fr"})
    assert rejected.status_code == 422
    assert "not supported" in rejected.json()["detail"]

    assert SUPPORTED_REPORT_LANGUAGES == ("es", "en")


# ─── EXP-02b dictionary gate ─────────────────────────────────────────────
#
# Every literal routed through t() in the ReportLab exporters must have a
# real English entry. `summary_json_exporter` prose (document_map sections,
# glossary terms) is data consumed by the dashboard and rendered verbatim;
# it is a documented limit, not covered by this gate.

_REPORTLAB_MODULES = [
    "apkg/exporters/pdf_report_exporter.py",
    "apkg/exporters/pdf_audit_report_exporter.py",
    "apkg/exporters/pdf_technical_report_exporter.py",
]


def _t_wrapped_literals() -> set[str]:
    import ast

    found: set[str] = set()
    for rel in _REPORTLAB_MODULES:
        tree = ast.parse(Path(rel).read_text(encoding="utf-8"))
        for node in ast.walk(tree):
            if (
                isinstance(node, ast.Call)
                and isinstance(node.func, ast.Name)
                and node.func.id == "t"
                and node.args
                and isinstance(node.args[0], ast.Constant)
                and isinstance(node.args[0].value, str)
            ):
                found.add(node.args[0].value)
    return found


def test_dictionary_covers_every_t_wrapped_literal():
    from apkg.exporters.report_locale import _ES_TO_EN

    literals = _t_wrapped_literals()
    assert len(literals) > 400, f"expected the full shared section library, got {len(literals)}"

    missing = sorted(lit for lit in literals if lit not in _ES_TO_EN)
    assert missing == [], f"EXP-02b dictionary is missing {len(missing)} keys: {missing[:10]}"

    empty = sorted(lit for lit in literals if not _ES_TO_EN[lit].strip())
    assert empty == [], f"empty translations for: {empty[:10]}"


def test_t_is_identity_in_spanish_and_translates_in_english():
    from apkg.exporters.report_locale import pdf_language_context, t

    assert t("Resumen ejecutivo") == "Resumen ejecutivo"
    with pdf_language_context("en"):
        assert t("Resumen ejecutivo") == "Executive summary"
    assert t("Resumen ejecutivo") == "Resumen ejecutivo"


def test_missing_translation_fails_loudly_in_english():
    from apkg.exporters.report_locale import pdf_language_context, t

    with pdf_language_context("en"):
        with pytest.raises(KeyError, match="Missing EXP-02b translation"):
            t("Frase inventada sin entrada en el diccionario")


def _sample_model() -> dict:
    return {
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "universal": {"classes": []},
    }


def _pdf_text(pdf_bytes: bytes) -> str:
    from io import BytesIO

    from pypdf import PdfReader

    reader = PdfReader(BytesIO(pdf_bytes))
    return " ".join(
        "\n".join((page.extract_text() or "") for page in reader.pages).split()
    )


def test_audit_pdf_spanish_default_and_english_translation(monkeypatch):
    from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter
    from apkg.exporters.report_locale import declared_pdf_language, pdf_lang_metadata

    # Legacy ReportLab renderer: the translated path under EXP-02b.
    monkeypatch.setenv("APKG_PDF_RENDERER", "legacy")

    es_pdf = pdf_lang_metadata(PDFAuditReportExporter().export(_sample_model()), "es")
    en_pdf = pdf_lang_metadata(
        PDFAuditReportExporter().export(_sample_model(), language="en"), "en"
    )

    assert declared_pdf_language(es_pdf) == "es"
    assert declared_pdf_language(en_pdf) == "en"

    es_text = _pdf_text(es_pdf)
    en_text = _pdf_text(en_pdf)
    assert "Resumen ejecutivo" in es_text
    assert "Executive summary" in en_text
    assert "ARCHITECTURAL AUDIT" in en_text
    assert "AUDITOR" not in en_text


def test_english_forces_reportlab_instead_of_spanish_modern_html(monkeypatch):
    """With the modern (Playwright, Spanish-only) renderer active, lang=en
    must not silently return Spanish HTML labeled English: the exporter
    falls back to the translated ReportLab path and logs it."""
    import logging

    from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter

    monkeypatch.setenv("APKG_PDF_RENDERER", "modern")

    def _boom(self, model):  # pragma: no cover - must never run under en
        raise AssertionError("modern HTML renderer must not run for lang=en")

    from apkg.exporters import pdf_audit_report_exporter_modern as modern_module

    monkeypatch.setattr(modern_module.ModernPDFAuditReportExporter, "export", _boom)

    with pytest.MonkeyPatch.context() as _mp:  # keep the warning capture local
        pass

    import logging as _logging

    logger = _logging.getLogger("apkg.exporters.pdf_audit_report_exporter")
    records: list[_logging.LogRecord] = []

    class _Capture(_logging.Handler):
        def emit(self, record: _logging.LogRecord) -> None:
            records.append(record)

    handler = _Capture(level=_logging.WARNING)
    logger.addHandler(handler)
    try:
        pdf_bytes = PDFAuditReportExporter().export(_sample_model(), language="en")
    finally:
        logger.removeHandler(handler)

    assert pdf_bytes.startswith(b"%PDF-")
    assert any("translated ReportLab renderer" in r.getMessage() for r in records)
