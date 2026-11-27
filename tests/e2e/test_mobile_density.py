"""Mobile density checks for tables, actions and forms.

These tests need a live dashboard and Chromium. They are skipped unless
``APKG_E2E_URL`` is set, matching the rest of the E2E suite::

    APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e/test_mobile_density.py -q

The goal is not pixel fidelity but the 320–390 px contract: no horizontal
page scroll, identifying table columns stay visible and secondary metadata is
dropped before it forces a scrollbar.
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


@pytest.fixture()
def mobile_page(browser):
    context = browser.new_context(
        viewport={"width": 320, "height": 720},
        is_mobile=True,
        has_touch=True,
        device_scale_factor=1,
    )
    page = context.new_page()
    errors: list[str] = []
    page.on(
        "console",
        lambda message: errors.append(message.text) if message.type == "error" else None,
    )
    page.on("pageerror", lambda error: errors.append(str(error)))
    yield page, errors
    assert errors == [], f"Console errors on mobile: {errors}"
    context.close()


def _assert_no_horizontal_overflow(page) -> None:
    metrics = page.evaluate(
        "() => ({ scroll: document.documentElement.scrollWidth, client: document.documentElement.clientWidth })"
    )
    assert metrics["scroll"] <= metrics["client"] + 1, f"Horizontal overflow: {metrics}"


def _open_first_project(page) -> str:
    page.goto(f"{BASE_URL}/", wait_until="networkidle")
    page.get_by_text("Tus proyectos").wait_for()

    card = page.locator('[role="button"]').filter(has_text="Abrir").first
    if card.count() == 0:
        pytest.skip("The workspace has no analyzed project to open.")
    card.click()

    page.wait_for_url(PROJECT_URL_RE)
    match = PROJECT_URL_RE.search(page.url)
    assert match, f"Unexpected project URL: {page.url}"
    return match.group("project")


def test_portfolio_cards_fit_the_mobile_viewport(mobile_page) -> None:
    page, _errors = mobile_page
    page.goto(f"{BASE_URL}/#/portfolio", wait_until="networkidle")
    page.get_by_role("heading", name="Cartera").wait_for()

    cards = page.get_by_role("list", name="Cartera")
    cards.wait_for()
    assert cards.get_by_role("listitem").count() >= 1
    # The wide table is replaced, not just scrolled, on phones.
    assert not page.get_by_role("table").is_visible()

    _assert_no_horizontal_overflow(page)


def test_services_table_keeps_identity_and_risk_on_mobile(mobile_page) -> None:
    page, _errors = mobile_page
    project_id = _open_first_project(page)

    page.goto(
        f"{BASE_URL}/#/project/{project_id}/snapshot/latest/services",
        wait_until="networkidle",
    )
    page.get_by_role("heading", name="Servicios y componentes").wait_for()
    page.get_by_role("button", name="Tabla").click()

    assert page.get_by_role("columnheader", name="Nombre").is_visible()
    assert page.get_by_role("columnheader", name="Riesgo estático").is_visible()
    assert not page.get_by_role("columnheader", name="Métodos").is_visible()
    _assert_no_horizontal_overflow(page)


def test_reports_forms_and_actions_stack_on_mobile(mobile_page) -> None:
    page, _errors = mobile_page
    page.goto(f"{BASE_URL}/#/reports", wait_until="networkidle")
    page.get_by_role("heading", name="Informes", exact=True).wait_for()

    interval = page.get_by_role("spinbutton", name="CADA (HORAS)")
    box = interval.bounding_box()
    assert box is not None
    assert box["width"] <= 390
    _assert_no_horizontal_overflow(page)
