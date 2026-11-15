"""End-to-end smoke tests for the running APKG dashboard.

These tests need a live frontend and Chromium. They are skipped unless
``APKG_E2E_URL`` is set, so the regular backend suite stays fast and offline:

    APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e -q

The suite intentionally checks routes and real empty states instead of
snapshotting pixels: visual baselines are a separate concern.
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
def page_and_errors(browser):
    context = browser.new_context()
    page = context.new_page()
    errors: list[str] = []
    page.on(
        "console",
        lambda message: errors.append(message.text)
        if message.type == "error"
        else None,
    )
    page.on("pageerror", lambda error: errors.append(str(error)))
    yield page, errors
    context.close()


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


def _navigate(page, project_id: str, section: str) -> None:
    page.goto(
        f"{BASE_URL}/#/project/{project_id}/snapshot/latest/{section}",
        wait_until="networkidle",
    )


def test_welcome_and_overview_render_real_data(page_and_errors) -> None:
    page, errors = page_and_errors
    project_id = _open_first_project(page)

    assert project_id
    page.get_by_text("Vista general").first.wait_for()
    body = page.inner_text("body")
    assert "spring" in body.lower() or "proyecto" in body.lower()
    assert errors == []


def test_reports_and_snapshot_comparison_empty_states(page_and_errors) -> None:
    page, errors = page_and_errors
    project_id = _open_first_project(page)

    _navigate(page, project_id, "reports")
    page.get_by_text("0 informes guardados").wait_for()
    assert "Sin informes generados" in page.inner_text("body")

    _navigate(page, project_id, "compare")
    page.get_by_role("heading", name="Comparar versiones").wait_for()
    page.get_by_role("tab", name="Snapshots").click()

    body = page.inner_text("body")
    # A project with a single snapshot shows the "at least two snapshots"
    # empty state. A project with several snapshots shows the selectors and
    # asks for two of them. Both are honest states; a selected pair shows the
    # real metric delta.
    has_empty_state = "Se necesitan al menos dos snapshots" in body
    has_selection_state = "Selecciona dos snapshots" in body
    has_comparison = "Delta de métricas" in body
    assert has_empty_state or has_selection_state or has_comparison
    assert errors == []


def test_topology_graph_is_labelled_and_loads(page_and_errors) -> None:
    page, errors = page_and_errors
    project_id = _open_first_project(page)

    _navigate(page, project_id, "topology")
    page.get_by_text("Topología").first.wait_for()

    graph = page.get_by_role("group", name="Grafo interactivo de topología del sistema")
    graph.wait_for()
    assert "Modelo estático" in page.inner_text("body")
    assert errors == []
