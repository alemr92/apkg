"""Full 17-route E2E smoke test for APKG v3.0-final.

Skipped unless ``APKG_E2E_URL`` is set (matching ``test_mobile_density.py``).
"""
from __future__ import annotations

import os
import re

import pytest

pytest.importorskip("playwright.sync_api")
from playwright.sync_api import Error as PlaywrightError  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

BASE_URL = os.getenv("APKG_E2E_URL", "").rstrip("/")
pytestmark = pytest.mark.skipif(
    not BASE_URL,
    reason="Set APKG_E2E_URL to a running dashboard (for example http://127.0.0.1:5174).",
)

ALL_17_SECTIONS = [
    "overview",
    "architecture",
    "applications",
    "infrastructure",
    "topology",
    "architecture-explorer",
    "services",
    "classes",
    "risks",
    "compliance",
    "ai-insights",
    "reports",
    "timeline",
    "compare",
    "integrations",
    "settings",
    "export",
]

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


@pytest.mark.parametrize("section", ALL_17_SECTIONS)
def test_project_section_renders_without_console_errors(browser, section: str) -> None:
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    errors: list[str] = []
    page.on("console", lambda msg: errors.append(msg.text) if msg.type == "error" else None)
    page.on("pageerror", lambda err: errors.append(str(err)))

    page.goto(f"{BASE_URL}/", wait_until="networkidle")
    card = page.locator('[role="button"]').filter(has_text="Abrir").first
    if card.count() == 0:
        context.close()
        pytest.skip("The workspace has no analyzed project to open.")

    card.click()
    page.wait_for_url(PROJECT_URL_RE)
    match = PROJECT_URL_RE.search(page.url)
    assert match
    project_id = match.group("project")

    page.goto(f"{BASE_URL}/#/project/{project_id}/snapshot/latest/{section}", wait_until="networkidle")
    main = page.locator("#main-content")
    main.wait_for()
    assert main.inner_text().strip() != ""
    assert errors == [], f"Console errors on section '{section}': {errors}"
    context.close()
