"""Quality checks for the modern PDF renderer.

These tests cover the document-level features that make the generated reports
usable outside the browser: a real title, author and subject metadata, a PDF
outline built from the heading structure, a tagged structure tree and page
numbers in the footer.

Chromium is only required by the rendering test; the metadata helpers run
everywhere.
"""
from __future__ import annotations

from io import BytesIO

import pytest

from apkg.exporters.pdf_playwright_exporter import (
    PLAYWRIGHT_AVAILABLE,
    document_title,
    render_html_to_pdf,
    wrap_report_html,
)

SAMPLE_HTML = """<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8"><title>Informe de prueba</title></head>
<body>
  <h1>Primera sección</h1>
  <p>Contenido de la primera sección.</p>
  <h2>Detalle</h2>
  <p>Más contenido.</p>
  <h1>Segunda sección</h1>
</body>
</html>"""


def _flatten_outline(items):
    """Yield outline titles in document order, including nested headings."""
    for item in items:
        if isinstance(item, list):
            yield from _flatten_outline(item)
        elif isinstance(item, dict):
            yield item.get("/Title")


def test_document_title_reads_html_and_falls_back() -> None:
    assert document_title(SAMPLE_HTML) == "Informe de prueba"
    assert document_title("<html><body>sin título</body></html>") == "Informe APKG"
    assert document_title("<title>A &amp; B</title>") == "A & B"


def test_wrap_report_html_declares_document_metadata() -> None:
    wrapped = wrap_report_html("Auditoría <real>", "<p>contenido</p>")

    assert '<html lang="es">' in wrapped
    assert "<title>Auditoría &lt;real&gt;</title>" in wrapped
    assert '<meta name="author" content="APKG">' in wrapped
    assert '<meta name="description"' in wrapped
    assert '<meta name="keywords"' in wrapped
    assert '<meta name="generator" content="APKG v' in wrapped


@pytest.mark.skipif(
    not PLAYWRIGHT_AVAILABLE,
    reason="Playwright is not installed",
)
def test_rendered_pdf_is_tagged_with_outline_and_page_numbers() -> None:
    pypdf = pytest.importorskip("pypdf")

    try:
        pdf_bytes = render_html_to_pdf(SAMPLE_HTML)
    except Exception as error:  # pragma: no cover - depends on Chromium
        pytest.skip(f"Chromium is not available: {error}")

    reader = pypdf.PdfReader(BytesIO(pdf_bytes))
    metadata = reader.metadata or {}

    assert len(reader.pages) == 1
    assert metadata.get("/Title") == "Informe de prueba"
    assert metadata.get("/Author") == "APKG"
    assert metadata.get("/Subject") == "Informe generado por APKG"
    assert "arquitectura" in metadata.get("/Keywords", "")
    assert metadata.get("/Creator", "").startswith("APKG v")

    outline_titles = list(_flatten_outline(reader.outline))
    assert outline_titles == ["Primera sección", "Detalle", "Segunda sección"]

    root = reader.trailer["/Root"]
    assert bool(root.get("/MarkInfo", {}).get("/Marked")) is True
    assert root.get("/StructTreeRoot") is not None
    assert root.get("/Lang") == "es"

    text = "\n".join(page.extract_text() or "" for page in reader.pages)
    assert "Página 1 de 1" in text
