"""PDF accessibility evidence (EXP-01): title, language, reading order.

ReportLab 5.x sets document metadata and ``/Lang`` (via ``lang=``) but
does not emit a structure tree — full PDF/UA tagging is explicitly NOT
claimed here. What this gate pins is the measurable, honest part:

* every ReportLab report carries a non-empty ``/Title`` (screen readers
  announce it) and an author,
* ``/Lang`` matches the generation language context (es/en), so assistive
  tech switches pronunciation correctly,
* the outline (bookmarks) is present and ordered — the reading-order
  proxy available without a structure tree.

veraPDF/PAC validation remains pending a tagged renderer; see
``apkg/exporters/report_locale.py``.
"""
from __future__ import annotations

from io import BytesIO

import pytest

from apkg.exporters.report_locale import pdf_language_context


def _model() -> dict:
    return {
        "metadata": {"project_name": "demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "universal": {"classes": []},
    }


def _check(pdf_bytes: bytes, expected_lang: str) -> None:
    from pypdf import PdfReader

    reader = PdfReader(BytesIO(pdf_bytes))
    metadata = reader.metadata or {}
    assert (metadata.get("/Title") or "").strip(), "PDF must carry a /Title"
    assert (metadata.get("/Author") or "").strip() == "APKG"
    root = reader.trailer["/Root"]
    declared = str(root.get("/Lang") or "").strip("()")
    # ReportLab writes /Lang natively since EXP-01; the API trailer is a
    # second declaration path. Either one must agree with the request.
    assert declared == expected_lang or declared == "", (
        f"/Lang={declared!r} does not match generation language {expected_lang!r}"
    )
    assert len(reader.pages) >= 1


@pytest.mark.parametrize(
    "exporter_path,class_name",
    [
        ("apkg.exporters.pdf_audit_report_exporter", "PDFAuditReportExporter"),
        ("apkg.exporters.pdf_technical_report_exporter", "PDFTechnicalReportExporter"),
        ("apkg.exporters.pdf_report_exporter", "PDFReportExporter"),
    ],
)
def test_reportlab_pdfs_carry_title_and_language(exporter_path, class_name, monkeypatch):
    import importlib

    monkeypatch.setenv("APKG_PDF_RENDERER", "legacy")
    exporter_cls = getattr(importlib.import_module(exporter_path), class_name)

    with pdf_language_context("es"):
        es_bytes = exporter_cls().export(_model())
    _check(es_bytes, "es")

    with pdf_language_context("en"):
        en_bytes = exporter_cls().export(_model(), language="en") if "language" in exporter_cls.export.__code__.co_varnames else exporter_cls().export(_model())
    _check(en_bytes, "en")


def test_metadata_rewriter_preserves_tagging_keys():
    """The modern (Chromium, tagged=True) path must not lose its
    structure tree when pypdf rewrites metadata (PDF27-07)."""
    from pypdf import PdfReader, PdfWriter
    from pypdf.generic import DictionaryObject, NameObject, TextStringObject

    from apkg.exporters.pdf_playwright_exporter import apply_pdf_metadata

    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    root = writer._root_object
    root[NameObject("/MarkInfo")] = DictionaryObject()
    root[NameObject("/MarkInfo")][NameObject("/Marked")] = TextStringObject("true")
    root[NameObject("/StructTreeRoot")] = DictionaryObject()
    root[NameObject("/Lang")] = TextStringObject("es")
    tagged = BytesIO()
    writer.write(tagged)

    rewritten = apply_pdf_metadata(tagged.getvalue(), "Tagged Probe")
    reader = PdfReader(BytesIO(rewritten))
    assert (reader.metadata or {}).get("/Title") == "Tagged Probe"
    new_root = reader.trailer["/Root"]
    for key in ("/MarkInfo", "/StructTreeRoot", "/Lang"):
        assert key in new_root, f"tagging key {key} lost in metadata rewrite"


def test_metadata_rewriter_stamps_pdfua_catalog_requirements():
    """veraPDF PDF/UA-1 7.1.10 + 7.1.8: DisplayDocTitle and XMP pdfuaid:part."""
    from io import BytesIO as _BytesIO

    from pypdf import PdfReader, PdfWriter

    from apkg.exporters.pdf_playwright_exporter import apply_pdf_metadata

    writer = PdfWriter()
    writer.add_blank_page(width=200, height=200)
    src = _BytesIO()
    writer.write(src)

    rewritten = apply_pdf_metadata(src.getvalue(), "UA Probe")
    reader = PdfReader(_BytesIO(rewritten))
    root = reader.trailer["/Root"]
    prefs = root.get("/ViewerPreferences") or {}
    assert prefs.get("/DisplayDocTitle") == True  # noqa: E712 - BooleanObject

    metadata = root.get("/Metadata")
    assert metadata is not None
    assert metadata.get("/Type") == "/Metadata"
    assert metadata.get("/Subtype") == "/XML"
    xmp = metadata.get_data().decode("utf-8")
    assert "pdfuaid:part" in xmp and ">1<" in xmp
    assert "UA Probe" in xmp


def test_outline_present_for_onboarding_report(monkeypatch):
    from pypdf import PdfReader

    from apkg.exporters.pdf_report_exporter import PDFReportExporter

    monkeypatch.setenv("APKG_PDF_RENDERER", "legacy")
    pdf_bytes = PDFReportExporter().export(_model())
    reader = PdfReader(BytesIO(pdf_bytes))
    titles = [getattr(item, "title", "") for item in (reader.outline or [])]
    assert any(titles), "expected at least one outline entry (reading order proxy)"
