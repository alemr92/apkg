"""End-to-end smoke tests for the running APKG dashboard.

These tests need a live frontend and Chromium. They are skipped unless
``APKG_E2E_URL`` is set, so the regular backend suite stays fast and offline:

    APKG_E2E_URL=http://127.0.0.1:5174 pytest tests/e2e -q

The suite intentionally checks routes and real empty states instead of
snapshotting pixels: visual baselines are a separate concern.
"""
from __future__ import annotations

import json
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


def test_legacy_dashboard_routes_redirect_to_the_workspace(page_and_errors) -> None:
    page, errors = page_and_errors

    for legacy_path in ("legacy", "classic"):
        page.goto(f"{BASE_URL}/#/{legacy_path}", wait_until="networkidle")
        page.get_by_text("Tus proyectos").wait_for()
        assert "#/legacy" not in page.url
        assert "dashboard clásico" not in page.inner_text("body").lower()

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


def _export_button(page, label: str):
    """Return the download button for ``label`` (EXP-03 sibling buttons).

    Before EXP-03 the whole card was one <button> containing the label;
    now the download action is its own button whose accessible name is
    exactly the format label.
    """
    return page.get_by_role("button", name=label, exact=True)


def _api_headers() -> dict[str, str]:
    """Bearer token for deployments that enable ``APKG_API_TOKEN``."""
    token = os.getenv("APKG_E2E_TOKEN", "").strip() or os.getenv("APKG_API_TOKEN", "").strip()
    return {"Authorization": f"Bearer {token}"} if token else {}


def test_export_page_offers_every_real_format(page_and_errors) -> None:
    page, errors = page_and_errors
    project_id = _open_first_project(page)

    _navigate(page, project_id, "export")
    page.get_by_text("Exportar análisis").first.wait_for()

    body = page.inner_text("body")
    for label in (
        "Auditoría PDF",
        "Guía de Inicio PDF",
        "Arquitectura PDF",
        "JSON",
        "CSV",
        "Markdown",
        "HTML",
        "SARIF",
    ):
        assert label in body, f"Missing export format: {label}"
    assert "Sobre los informes PDF" in body
    assert errors == []


def test_client_side_exports_download_real_content(page_and_errors) -> None:
    page, errors = page_and_errors
    project_id = _open_first_project(page)

    _navigate(page, project_id, "export")
    page.get_by_text("Exportar análisis").first.wait_for()

    payloads: dict[str, bytes] = {}
    for label, suffix in (
        ("JSON", ".json"),
        ("CSV", ".csv"),
        ("Markdown", ".md"),
        ("HTML", ".html"),
    ):
        with page.expect_download() as download_info:
            _export_button(page, label).click()
        download = download_info.value
        assert download.suggested_filename.endswith(suffix), download.suggested_filename
        payloads[label] = Path(download.path()).read_bytes()

    json_payload = json.loads(payloads["JSON"].decode("utf-8"))
    assert json_payload.get("_exported_at")
    # The persisted model shape: project identity lives under metadata,
    # not a root-level project_name (verified against /model responses).
    assert "metadata" in json_payload
    assert "entities" in json_payload

    csv_text = payloads["CSV"].decode("utf-8")
    # Real contract (EXP-06): flat findings header, no metadata preamble.
    assert csv_text.startswith(
        "severity,type,entity,file_path,line,confidence,description,rule_id,source,evidence,finding_id"
    )
    assert "finding:" in csv_text

    markdown_text = payloads["Markdown"].decode("utf-8")
    assert markdown_text.startswith("# Architecture Analysis Report:")

    html_text = payloads["HTML"].decode("utf-8")
    assert html_text.lower().startswith("<!doctype html>")
    assert "APKG Report" in html_text

    assert errors == []


def test_pdf_reports_are_valid_for_every_type(page_and_errors) -> None:
    page, errors = page_and_errors
    project_id = _open_first_project(page)

    # The Vite dev server proxies /api to the backend, so the same origin is
    # used for the UI and the direct API smoke check.
    for report_type in ("audit", "onboarding", "technical"):
        response = page.request.post(
            f"{BASE_URL}/api/projects/{project_id}/export",
            data={"type": report_type},
            headers=_api_headers(),
            timeout=180_000,
        )
        assert response.ok, (
            f"{report_type}: HTTP {response.status} {response.text()[:300]}"
        )
        content_type = response.headers.get("content-type", "")
        assert content_type.startswith("application/pdf"), content_type
        payload = response.body()
        assert payload.startswith(b"%PDF-"), f"{report_type}: missing PDF magic bytes"
        assert len(payload) > 10_000, f"{report_type}: suspiciously small PDF ({len(payload)} bytes)"

    assert errors == []


def test_pdf_export_from_the_ui_downloads_a_pdf(page_and_errors) -> None:
    page, errors = page_and_errors
    project_id = _open_first_project(page)

    _navigate(page, project_id, "export")
    page.get_by_text("Exportar análisis").first.wait_for()

    with page.expect_download(timeout=180_000) as download_info:
        _export_button(page, "Guía de Inicio PDF").click()
    download = download_info.value
    assert download.suggested_filename.endswith(".pdf"), download.suggested_filename
    payload = Path(download.path()).read_bytes()
    assert payload.startswith(b"%PDF-")
    assert len(payload) > 10_000
    assert errors == []
