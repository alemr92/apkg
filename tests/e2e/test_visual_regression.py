"""Deterministic visual regression for the design-system gallery.

The gallery lives at ``dashboard-ui/visual-gallery.html`` and is a
development-only Vite entry: it is not part of the production build input.
It renders real primitives with static data, a fixed dark theme and the
Spanish locale, so screenshots only change when the UI changes.

Baselines are stored per platform because font rasterization differs between
Windows, macOS and Linux. Run against a live Vite server::

    APKG_VISUAL_URL=http://127.0.0.1:5174 pytest tests/e2e/test_visual_regression.py -q

Refresh the baselines for the current platform::

    APKG_VISUAL_URL=http://127.0.0.1:5174 APKG_VISUAL_UPDATE=1 \\
        pytest tests/e2e/test_visual_regression.py -q

``APKG_VISUAL_THRESHOLD`` controls the tolerated fraction of changed pixels
(0.012 by default, i.e. 1.2 %). Missing baselines skip instead of failing so a
new platform can be onboarded explicitly.
"""
from __future__ import annotations

import os
import sys
from pathlib import Path

import pytest

pytest.importorskip("PIL.Image")
pytest.importorskip("playwright.sync_api")

from PIL import Image, ImageChops  # noqa: E402
from playwright.sync_api import Error as PlaywrightError  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

BASE_URL = os.getenv("APKG_VISUAL_URL", "").rstrip("/")
UPDATE = os.getenv("APKG_VISUAL_UPDATE", "").strip().lower() in {"1", "true", "yes", "on"}
THRESHOLD = float(os.getenv("APKG_VISUAL_THRESHOLD", "0.012"))
PLATFORM = {"win32": "windows", "darwin": "macos"}.get(sys.platform, "linux")
BASELINE_DIR = Path(__file__).with_name("visual_baseline") / PLATFORM

pytestmark = pytest.mark.skipif(
    not BASE_URL,
    reason="Set APKG_VISUAL_URL to a running dashboard (for example http://127.0.0.1:5174).",
)

SECTIONS = {
    "buttons": '[data-visual-section="buttons"]',
    "kpis": '[data-visual-section="kpis"]',
    "badges": '[data-visual-section="badges"]',
    "table": '[data-visual-section="table"]',
    "pagination": '[data-visual-section="pagination"]',
    "form": '[data-visual-section="form"]',
    "context": '[data-visual-section="context"]',
    "toasts": '[data-visual-section="toasts"]',
    "qualityGate": '[data-visual-section="qualityGate"]',
}

FREEZE_CSS = """
*, *::before, *::after {
  animation-duration: 0s !important;
  animation-delay: 0s !important;
  transition-duration: 0s !important;
  transition-delay: 0s !important;
  caret-color: transparent !important;
}
html { scrollbar-width: none; }
body { overflow-x: hidden; }
"""


@pytest.fixture(scope="module")
def gallery_page():
    with sync_playwright() as playwright:
        try:
            browser = playwright.chromium.launch(headless=True)
        except PlaywrightError as error:
            pytest.skip(f"Chromium is not available for Playwright: {error}")

        context = browser.new_context(
            viewport={"width": 1280, "height": 900},
            device_scale_factor=1,
            color_scheme="dark",
            reduced_motion="reduce",
            locale="es-ES",
        )
        page = context.new_page()
        errors: list[str] = []
        page.on(
            "console",
            lambda message: errors.append(message.text) if message.type == "error" else None,
        )
        page.on("pageerror", lambda error: errors.append(str(error)))

        page.goto(f"{BASE_URL}/visual-gallery.html", wait_until="networkidle")
        page.locator('[data-gallery-ready="true"]').wait_for()
        page.evaluate("document.fonts.ready.then(() => true)")
        page.add_style_tag(content=FREEZE_CSS)

        yield page, errors

        assert errors == [], f"Gallery console errors: {errors}"
        context.close()
        browser.close()


def _changed_pixel_ratio(actual: Image.Image, baseline: Image.Image) -> float:
    if actual.size != baseline.size:
        return 1.0
    diff = ImageChops.difference(actual.convert("RGB"), baseline.convert("RGB")).convert("L")
    histogram = diff.histogram()
    total = actual.width * actual.height
    # Ignore near-identical pixels caused by anti-aliasing.
    changed = sum(histogram[17:])
    return changed / total if total else 0.0


@pytest.mark.parametrize("name,selector", SECTIONS.items())
def test_gallery_section_matches_baseline(gallery_page, tmp_path, name: str, selector: str) -> None:
    page, _errors = gallery_page
    element = page.locator(selector)
    element.scroll_into_view_if_needed()

    actual_path = tmp_path / f"{name}.png"
    element.screenshot(path=str(actual_path), animations="disabled", caret="hide")
    baseline_path = BASELINE_DIR / f"{name}.png"

    if UPDATE:
        BASELINE_DIR.mkdir(parents=True, exist_ok=True)
        actual_path.replace(baseline_path)
        return

    if not baseline_path.exists():
        pytest.skip(
            f"Missing visual baseline {baseline_path}. Generate it with "
            "APKG_VISUAL_UPDATE=1 and commit the PNG."
        )

    actual = Image.open(actual_path).convert("RGB")
    baseline = Image.open(baseline_path).convert("RGB")
    ratio = _changed_pixel_ratio(actual, baseline)

    if ratio > THRESHOLD:
        diff = ImageChops.difference(actual, baseline)
        diff_path = tmp_path / f"{name}-diff.png"
        diff.save(diff_path)
        pytest.fail(
            f"{name} changed {ratio:.2%} of pixels (threshold {THRESHOLD:.2%}). "
            f"Actual: {actual_path}. Diff: {diff_path}. Baseline: {baseline_path}"
        )
