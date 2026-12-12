#!/usr/bin/env python3
"""Measure dashboard time-to-interactive proxy (PERF-09).

Definition (honest proxy, not a lab TTI): wall-clock from navigation
start until the project overview's ``#main-content`` is painted and a
primary button exists, starting from the workspace hub. Runs three
attempts against a live Vite dev server and reports the median.
Budget: median < 2.0 s on the bundled medium model.
"""

from __future__ import annotations

import os
import re
import subprocess
import sys
import time
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BASE_URL = os.getenv("APKG_E2E_URL", "http://127.0.0.1:5174").rstrip("/")
BUDGET_SECONDS = 2.0
PROJECT_URL_RE = re.compile(r"#/project/(?P<project>[^/]+)/snapshot/[^/]+/overview")


def measure_once(browser, view: str = "overview") -> float:
    context = browser.new_context(viewport={"width": 1440, "height": 900})
    page = context.new_page()
    started = time.perf_counter()
    page.goto(BASE_URL + "/", wait_until="load")
    page.get_by_text("Tus proyectos").wait_for()
    page.locator('[role="button"]').filter(has_text="spring").first.click()
    page.wait_for_url(PROJECT_URL_RE)
    page.locator("#main-content").wait_for()
    page.get_by_role("button").first.wait_for()
    if view != "overview":
        match = PROJECT_URL_RE.search(page.url)
        assert match
        page.goto(
            f"{BASE_URL}/#/project/{match.group('project')}/snapshot/latest/{view}",
            wait_until="load",
        )
        page.locator("#main-content").wait_for()
    elapsed = time.perf_counter() - started
    context.close()
    return elapsed


def main(argv: list[str] | None = None) -> int:
    view = argv[0] if argv else "overview"
    from playwright.sync_api import sync_playwright

    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(headless=True)
        try:
            samples = [measure_once(browser, view) for _ in range(3)]
        finally:
            browser.close()

    ordered = sorted(samples)
    median = ordered[len(ordered) // 2]
    print(f"TTI samples ({view}): {[f'{s:.2f}s' for s in samples]}")
    print(f"median: {median:.2f}s (budget {BUDGET_SECONDS}s)")
    if median > BUDGET_SECONDS:
        print(f"FAIL: median TTI {median:.2f}s exceeds budget {BUDGET_SECONDS}s", file=sys.stderr)
        return 1
    print("OK: within TTI budget")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
