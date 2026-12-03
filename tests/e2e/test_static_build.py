"""E2E validation of the built static dashboard bundle (PKG-02)."""
from __future__ import annotations

import functools
import http.server
import socketserver
import threading
from pathlib import Path

import pytest

pytest.importorskip("playwright.sync_api")
from playwright.sync_api import sync_playwright  # noqa: E402

DIST_DIR = Path(__file__).resolve().parents[2] / "dashboard-ui" / "dist"


def test_static_dist_renders_cleanly() -> None:
    index_html = DIST_DIR / "index.html"
    if not index_html.exists():
        pytest.skip("dashboard-ui/dist/index.html not built yet")

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(DIST_DIR))

    class _QuietTCPServer(socketserver.TCPServer):
        allow_reuse_address = True

    with _QuietTCPServer(("127.0.0.1", 0), handler) as httpd:
        port = httpd.server_address[1]
        thread = threading.Thread(target=httpd.serve_forever, daemon=True)
        thread.start()
        try:
            with sync_playwright() as p:
                browser = p.chromium.launch(headless=True)
                page = browser.new_page(viewport={"width": 1280, "height": 800})
                errors: list[str] = []
                page.on("pageerror", lambda err: errors.append(str(err)))
                page.goto(f"http://127.0.0.1:{port}/index.html", wait_until="networkidle")
                page.locator("main, [role='main'], h1").first.wait_for(timeout=10000)
                browser.close()
                assert errors == [], f"Static dist page errors: {errors}"
        finally:
            httpd.shutdown()
