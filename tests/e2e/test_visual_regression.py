"""Visual regression smoke (QA-11): key views in light + dark themes.

Pixel-diffing across runners/fonts is flake-prone, so this suite captures
screenshots of the key views in both themes and asserts *measurable*
visual invariants instead:

* the requested theme class is applied to ``<html>`` before paint,
* no horizontal overflow at desktop and mobile widths,
* the page background actually changes between themes (not stuck),
* no console/page errors while rendering.

Screenshots are written to ``APKG_VISUAL_DIR`` (default: a temp dir) as
reviewable baselines for the CI job artifact upload.
"""
from __future__ import annotations

import os
import re
from pathlib import Path

import pytest

pytest.importorskip("playwright.sync_api")
from playwright.sync_api import Error as PlaywrightError  # noqa: E402
from playwright.sync_api import sync_playwright  # noqa: E402

BASE_URL = os.getenv("APKG_E2E_URL", "").rstrip("/")
pytestmark = pytest.mark.skipif(
    not BASE_URL,
    reason="Set APKG_E2E_URL to a running dashboard (for example http://127.0.0.1:5174).",
)

KEY_SECTIONS = ["overview", "risks", "services", "architecture", "classes", "export"]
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


def _screenshot_dir() -> Path:
    raw = os.getenv("APKG_VISUAL_DIR", "").strip()
    path = Path(raw) if raw else Path(os.environ.get("TEMP", ".")) / "apkg-visual"
    path.mkdir(parents=True, exist_ok=True)
    return path


def _open_first_project(page) -> str:
    page.goto(f"{BASE_URL}/", wait_until="networkidle")
    card = page.locator('[role="button"]').filter(has_text="Abrir").first
    if card.count() == 0:
        pytest.skip("The workspace has no analyzed project to open.")
    card.click()
    page.wait_for_url(PROJECT_URL_RE)
    match = PROJECT_URL_RE.search(page.url)
    assert match
    return match.group("project")


def _theme_class(page) -> str:
    return str(page.evaluate("document.documentElement.className") or "")


def _body_background(page) -> str:
    return str(
        page.evaluate(
            "getComputedStyle(document.body).backgroundColor"
        )
        or ""
    )


def _horizontal_overflow(page) -> int:
    return int(
        page.evaluate(
            "() => document.documentElement.scrollWidth - document.documentElement.clientWidth"
        )
        or 0
    )


@pytest.mark.parametrize("theme", ["dark", "light"])
@pytest.mark.parametrize("section", KEY_SECTIONS)
def test_key_views_render_cleanly_in_both_themes(browser, section: str, theme: str) -> None:
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    context.add_init_script(
        f"try {{ localStorage.setItem('theme', '{theme}'); }} catch (e) {{}}"
    )
    page = context.new_page()
    errors: list[str] = []
    page.on("console", lambda m: errors.append(m.text) if m.type == "error" else None)
    page.on("pageerror", lambda e: errors.append(str(e)))

    project_id = _open_first_project(page)
    page.goto(
        f"{BASE_URL}/#/project/{project_id}/snapshot/latest/{section}",
        wait_until="networkidle",
    )
    main = page.locator("#main-content")
    main.wait_for()

    assert theme in _theme_class(page), f"theme class missing: {_theme_class(page)}"
    assert _horizontal_overflow(page) <= 1, f"horizontal overflow on {section}/{theme}"
    assert main.inner_text().strip() != ""
    assert errors == [], f"console errors on {section}/{theme}: {errors}"

    shot = _screenshot_dir() / f"{theme}-{section}.png"
    page.screenshot(path=str(shot), full_page=False)
    assert shot.is_file() and shot.stat().st_size > 5_000
    context.close()


def test_theme_changes_page_background(browser) -> None:
    backgrounds: dict[str, str] = {}
    for theme in ("dark", "light"):
        context = browser.new_context(viewport={"width": 1440, "height": 900})
        context.add_init_script(
            f"try {{ localStorage.setItem('theme', '{theme}'); }} catch (e) {{}}"
        )
        page = context.new_page()
        project_id = _open_first_project(page)
        page.goto(
            f"{BASE_URL}/#/project/{project_id}/snapshot/latest/overview",
            wait_until="networkidle",
        )
        page.locator("#main-content").wait_for()
        backgrounds[theme] = _body_background(page)
        context.close()

    assert backgrounds["dark"] != backgrounds["light"], backgrounds


def test_mobile_width_has_no_horizontal_overflow(browser) -> None:
    context = browser.new_context(viewport={"width": 375, "height": 812})
    page = context.new_page()
    project_id = _open_first_project(page)
    page.goto(
        f"{BASE_URL}/#/project/{project_id}/snapshot/latest/overview",
        wait_until="networkidle",
    )
    page.locator("#main-content").wait_for()
    assert _horizontal_overflow(page) <= 1
    context.close()
