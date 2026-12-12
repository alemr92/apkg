"""EXP-12: PDF bookmarks/outline + internal TOC links are real and usable.

The report template carries ``_bookmark_name`` on headings and calls
``bookmarkPage``/``addOutlineEntry``, but the style-name comparison never
matched the actual ``APKGSection*`` style names, so the shipped PDF had
zero outline entries. These tests pin the repaired behavior on a real
pipeline model.
"""

from __future__ import annotations

import io

import pytest
from pypdf import PdfReader

from apkg.exporters.pdf_report_exporter import PDFReportExporter
from apkg.pipeline import Pipeline

EXAMPLE = "examples/spring-basic"


@pytest.fixture(scope="module")
def pdf_bytes() -> bytes:
    result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(EXAMPLE)
    return PDFReportExporter().export(result["model"])


def _flatten_outline(items, out: list[str] | None = None) -> list[str]:
    out = out if out is not None else []
    for item in items:
        if isinstance(item, list):
            _flatten_outline(item, out)
        else:
            title = getattr(item, "title", None) or item.get("/Title", "")
            out.append(str(title))
    return out


def test_pdf_has_bookmark_outline(pdf_bytes: bytes):
    reader = PdfReader(io.BytesIO(pdf_bytes))
    titles = _flatten_outline(reader.outline)
    assert len(titles) >= 20, f"expected a real outline, got {len(titles)}"
    assert any("Resumen" in t for t in titles)
    assert any("Cat" in t and "logo" in t for t in titles)


def test_pdf_outline_destinations_resolve(pdf_bytes: bytes):
    reader = PdfReader(io.BytesIO(pdf_bytes))
    page_count = len(reader.pages)

    def check_pages(items):
        for item in items:
            if isinstance(item, list):
                check_pages(item)
            else:
                page = item.get("/Page")
                assert page is not None, f"outline entry without page: {item}"
                try:
                    number = reader.get_destination_page_number(item)
                except Exception:
                    number = page.idnum  # indirect reference fallback
                assert 0 <= int(number) < page_count

    check_pages(reader.outline)
