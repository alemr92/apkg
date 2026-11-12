"""Tests for the PDF renderer selection policy."""
from __future__ import annotations

import pytest

from apkg.exporters.pdf_modern_selection import modern_pdf_requested


def test_modern_renderer_is_the_default(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("APKG_PDF_RENDERER", raising=False)
    assert modern_pdf_requested() is True


@pytest.mark.parametrize("value", ["legacy", "ReportLab", "off", "false", "0", "  LEGACY  "])
def test_legacy_values_disable_the_modern_renderer(
    monkeypatch: pytest.MonkeyPatch, value: str
) -> None:
    monkeypatch.setenv("APKG_PDF_RENDERER", value)
    assert modern_pdf_requested() is False


@pytest.mark.parametrize("value", ["modern", "playwright", "html", "auto", "anything-else"])
def test_other_values_keep_the_modern_renderer(
    monkeypatch: pytest.MonkeyPatch, value: str
) -> None:
    monkeypatch.setenv("APKG_PDF_RENDERER", value)
    assert modern_pdf_requested() is True
