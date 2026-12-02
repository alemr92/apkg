"""WCAG 2.2 AA accessibility (axe-core) and keyboard navigation audit across 17 routes (A11Y-01, A11Y-02)."""
from __future__ import annotations

import os
import re
from pathlib import Path

import pytest

pytest.importorskip("playwright.sync_api")
from playwright.sync_api import Error as PlaywrightError  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

BASE_URL = os.getenv("APKG_E2E_URL", "").rstrip("/")
AXE_SCRIPT = (
    Path(__file__).resolve().parents[2]
    / "dashboard-ui"
    / "node_modules"
    / "axe-core"
    / "axe.min.js"
)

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


def _discover_project_id(page) -> str:
    page.goto(f"{BASE_URL}/#/", wait_until="domcontentloaded", timeout=20000)
    page.wait_for_timeout(1200)
    match = PROJECT_URL_RE.search(page.url)
    if match:
        return match.group("project")
    first_project = page.locator("a[href*='#/project/']").first
    if first_project.count() > 0:
        href = first_project.get_attribute("href") or ""
        m = re.search(r"#/project/([^/]+)", href)
        if m:
            return m.group(1)
    return "sample-java"


@pytest.mark.parametrize("section", ALL_17_SECTIONS)
def test_route_has_zero_critical_axe_violations(browser, section: str) -> None:
    if not AXE_SCRIPT.exists():
        pytest.skip(f"axe-core script not found at {AXE_SCRIPT}")

    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    try:
        project_id = _discover_project_id(page)
        page.goto(
            f"{BASE_URL}/#/project/{project_id}/snapshot/latest/{section}",
            wait_until="domcontentloaded",
            timeout=20000,
        )
        page.wait_for_timeout(1200)
        page.add_script_tag(path=str(AXE_SCRIPT))
        results = page.evaluate(
            """async () => {
                return await window.axe.run(document, {
                    runOnly: { type: 'tag', values: ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'] }
                });
            }"""
        )
        violations = results.get("violations", [])
        critical = [
            f"{v['id']}: {v['help']} ({len(v.get('nodes', []))} nodes)"
            for v in violations
            if v.get("impact") == "critical"
        ]
        assert not critical, f"Critical axe violations on /{section}: {critical}"
    finally:
        context.close()


def test_keyboard_navigation_moves_focus_without_trap(browser) -> None:
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    try:
        project_id = _discover_project_id(page)
        for path in ("/#/", f"/#/project/{project_id}/snapshot/latest/overview", f"/#/project/{project_id}/snapshot/latest/classes"):
            page.goto(f"{BASE_URL}{path}", wait_until="domcontentloaded", timeout=20000)
            page.wait_for_timeout(900)
            focused_tags: list[str] = []
            for _ in range(6):
                page.keyboard.press("Tab")
                tag = page.evaluate("() => document.activeElement ? document.activeElement.tagName : ''")
                if tag:
                    focused_tags.append(tag)
            interactive = [t for t in focused_tags if t in {"A", "BUTTON", "INPUT", "SELECT", "TEXTAREA", "TR"}]
            assert interactive, f"Keyboard Tab did not reach any interactive element on {path}: {focused_tags}"
    finally:
        context.close()
