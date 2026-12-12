"""PERF-09: dashboard TTI proxy budget gate (median of 3 < 2.0s).

Skipped unless APKG_E2E_URL points at a running dashboard with an
analyzed project (same contract as the other e2e suites). Marked slow
because it drives a real browser three times.
"""

from __future__ import annotations

import os
import re
import time

import pytest

pytest.importorskip("playwright.sync_api")
from playwright.sync_api import Error as PlaywrightError  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

BASE_URL = os.getenv("APKG_E2E_URL", "").rstrip("/")
pytestmark = [
    pytest.mark.skipif(
        not BASE_URL,
        reason="Set APKG_E2E_URL to a running dashboard (for example http://127.0.0.1:5174).",
    ),
]

BUDGET_SECONDS = 2.0
PROJECT_URL_RE = re.compile(r"#/project/(?P<project>[^/]+)/snapshot/[^/]+/overview")


@pytest.fixture(scope="module")
def browser():
    with sync_playwright() as playwright:
        try:
            instance = playwright.chromium.launch(headless=True)
        except PlaywrightError as error:
            pytest.skip(f"Chromium is not available for Playwright: {error}")
        yield instance
        instance.close()


def _measure_once(browser) -> float:
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    started = time.perf_counter()
    page.goto(BASE_URL + "/", wait_until="load")
    # Project cards are role=button divs keyed by project name (ProjectHub);
    # there is no "Abrir" button. Click the first card that navigates.
    page.get_by_text("Tus proyectos").wait_for()
    cards = page.locator('[role="button"]').filter(has_text="spring")
    if cards.count() == 0:
        context.close()
        pytest.skip("The workspace has no analyzed project card to open.")
    cards.first.click()
    page.wait_for_url(PROJECT_URL_RE)
    page.locator("#main-content").wait_for()
    page.get_by_role("button").first.wait_for()
    elapsed = time.perf_counter() - started
    context.close()
    return elapsed


@pytest.mark.slow
def test_dashboard_tti_within_budget(browser):
    samples = sorted(_measure_once(browser) for _ in range(3))
    median = samples[1]
    assert median < BUDGET_SECONDS, (
        f"median TTI proxy {median:.2f}s exceeds budget {BUDGET_SECONDS}s; "
        "check bundle/code-splitting regressions (scripts/measure_tti.py)"
    )
