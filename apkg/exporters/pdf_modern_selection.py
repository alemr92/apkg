"""Selection helpers for optional HTML-to-PDF renderers.

The modern audit/onboarding/technical reports use Playwright + Chromium and are
the preferred renderer because they produce shorter, better-structured
documents. The ReportLab pipeline remains the deterministic fallback for
environments without a browser runtime.

Operators can opt out explicitly with ``APKG_PDF_RENDERER=legacy``.
"""
from __future__ import annotations

import os

_LEGACY_VALUES = {"legacy", "reportlab", "off", "false", "0"}


def modern_pdf_requested() -> bool:
    """Return True unless the operator explicitly selected the legacy renderer.

    The exporters catch import/runtime failures and fall back to ReportLab, so
    enabling the modern renderer by default is safe on machines without
    Playwright or Chromium.
    """
    value = os.getenv("APKG_PDF_RENDERER", "").strip().lower()
    return value not in _LEGACY_VALUES
