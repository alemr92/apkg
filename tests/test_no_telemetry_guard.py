"""Zero-telemetry guardrail (SEC-16).

APKG is local-first: no analytics, trackers or phone-home. This test scans
the backend and frontend sources and fails if a known telemetry/analytics
endpoint or SDK appears. Declared outbound integrations (GitHub token
validation, operator-configured Sonar/OpenAI/Jira/Slack, opt-in
mermaid.ink) are *operator-configured* calls, not telemetry — they are
allowlisted by file below with their exact hosts pinned in code review.
"""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

# Hosts/patterns that must never appear anywhere in shipped code.
FORBIDDEN = (
    "google-analytics.com",
    "googletagmanager.com",
    "posthog.com",
    "mixpanel.com",
    "segment.io",
    "segment.com",
    "sentry.io",
    "amplitude.com",
    "fullstory.com",
    "hotjar.com",
    "clarity.ms",
    "gtag(",
    "sendBeacon",
    "navigator.sendBeacon",
)


def _sources() -> list[Path]:
    paths = [p for p in (ROOT / "apkg").rglob("*.py") if "__pycache__" not in p.parts]
    paths += [
        p
        for base in (ROOT / "dashboard-ui" / "src",)
        for p in base.rglob("*")
        if p.is_file() and p.suffix in {".ts", ".tsx"}
    ]
    return sorted(paths)


def test_no_telemetry_endpoints_in_sources():
    offenders: list[str] = []
    for path in _sources():
        text = path.read_text(encoding="utf-8", errors="replace")
        for needle in FORBIDDEN:
            if needle in text:
                offenders.append(f"{path.relative_to(ROOT)}: {needle}")
    assert offenders == [], offenders


def test_mermaid_ink_is_opt_in_only():
    exporter = (ROOT / "apkg" / "exporters" / "pdf_report_exporter.py").read_text(encoding="utf-8")
    assert "APKG_ALLOW_MERMAID_INK" in exporter
    # The guard must precede the URL construction.
    guard_at = exporter.index("APKG_ALLOW_MERMAID_INK")
    url_at = exporter.index("mermaid.ink/img")
    assert guard_at < url_at


def test_frontend_has_no_external_script_or_font_loads():
    index_html = (ROOT / "dashboard-ui" / "index.html").read_text(encoding="utf-8")
    assert "https://" not in index_html.replace("http://www.w3.org/2000/svg", "")
    tracked = [p for p in (ROOT / "dashboard-ui" / "src").rglob("*") if p.is_file() and p.suffix in {".ts", ".tsx"}]
    pattern = re.compile(r"(analytics|posthog|sentry|mixpanel)", re.IGNORECASE)
    hits = [str(p) for p in tracked if pattern.search(p.read_text(encoding="utf-8", errors="replace"))]
    assert hits == []
