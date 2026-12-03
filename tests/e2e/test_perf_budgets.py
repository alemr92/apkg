"""Performance budget E2E tests for UI load and API p95 latency (QA-06)."""
from __future__ import annotations

import os
import statistics
import time
import urllib.request
import json

import pytest

pytest.importorskip("playwright.sync_api")
from playwright.sync_api import sync_playwright  # noqa: E402

E2E_URL = os.getenv("APKG_E2E_URL", "").rstrip("/")
API_URL = os.getenv("APKG_API_URL", "http://127.0.0.1:4200").rstrip("/")

pytestmark = pytest.mark.skipif(
    not E2E_URL,
    reason="Set APKG_E2E_URL to a running dashboard (for example http://127.0.0.1:5174).",
)


def _fetch_ms(url: str) -> tuple[float, bytes]:
    start = time.perf_counter()
    with urllib.request.urlopen(url, timeout=5) as resp:
        body = resp.read()
    return (time.perf_counter() - start) * 1000.0, body


def test_api_p95_latency_budget() -> None:
    timings: list[float] = []
    projects_body = b"[]"
    for _ in range(15):
        elapsed_ms, projects_body = _fetch_ms(f"{API_URL}/api/projects")
        timings.append(elapsed_ms)

    timings.sort()
    p95 = timings[int(0.95 * (len(timings) - 1))]
    assert p95 < 500.0, f"/api/projects p95={p95:.1f}ms exceeds 500ms budget"

    projects = json.loads(projects_body.decode("utf-8"))
    if projects:
        pid = projects[0]["id"]
        detail_timings: list[float] = []
        for _ in range(10):
            ms, _ = _fetch_ms(f"{API_URL}/api/projects/{pid}")
            detail_timings.append(ms)
        detail_timings.sort()
        s_p95 = detail_timings[int(0.95 * (len(detail_timings) - 1))]
        assert s_p95 < 800.0, f"/api/projects/{{id}} p95={s_p95:.1f}ms exceeds 800ms budget"


def test_ui_initial_render_budget() -> None:
    with sync_playwright() as p:
        browser = p.chromium.launch(headless=True)
        page = browser.new_page(viewport={"width": 1280, "height": 800})
        t0 = time.perf_counter()
        page.goto(E2E_URL, wait_until="domcontentloaded")
        page.locator("main, [role='main'], h1").first.wait_for(timeout=10000)
        elapsed_ms = (time.perf_counter() - t0) * 1000.0
        fcp = page.evaluate(
            """() => {
                const entries = performance.getEntriesByName('first-contentful-paint');
                return entries.length ? entries[0].startTime : null;
            }"""
        )
        browser.close()

    assert elapsed_ms < 5000.0, f"Initial UI render took {elapsed_ms:.1f}ms (>5000ms)"
    if fcp is not None:
        assert fcp < 4000.0, f"FCP {fcp:.1f}ms exceeded 4000ms"
