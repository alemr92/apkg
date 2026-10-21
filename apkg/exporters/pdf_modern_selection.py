"""Selection helpers for optional HTML-to-PDF renderers.

The modern audit/technical reports use Playwright + Chromium and are opt-in.
They are useful for high-fidelity exports, but they must never break the
default offline pipeline when the browser or its runtime is unavailable.
"""
from __future__ import annotations

import os


def modern_pdf_requested() -> bool:
    """Return True when the user explicitly selected the modern renderer."""
    value = os.getenv("APKG_PDF_RENDERER", "").strip().lower()
    return value in {"modern", "playwright", "html"}
