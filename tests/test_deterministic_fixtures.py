"""Ensure test suites stay deterministic with zero external network calls (QA-08)."""
from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

_PY_NETWORK_RE = re.compile(r"\b(requests\.(get|post|put|delete)|urllib\.request\.urlopen|httpx\.(get|post|AsyncClient|Client))\(")
_TS_EXTERNAL_FETCH_RE = re.compile(r"fetch\(\s*['\"`]https?://(?!127\.0\.0\.1|localhost)")


def test_backend_tests_make_no_direct_external_http_calls() -> None:
    offenders: list[str] = []
    for path in sorted((ROOT / "tests").glob("test_*.py")):
        if path.name == Path(__file__).name:
            continue
        text = path.read_text(encoding="utf-8", errors="replace")
        for idx, line in enumerate(text.splitlines(), start=1):
            if _PY_NETWORK_RE.search(line):
                offenders.append(f"{path.name}:{idx}")
    assert not offenders, f"Direct external HTTP calls found in backend tests: {offenders}"


def test_frontend_tests_make_no_external_fetch_calls() -> None:
    offenders: list[str] = []
    for path in sorted((ROOT / "dashboard-ui" / "src").rglob("*.test.ts*")):
        text = path.read_text(encoding="utf-8", errors="replace")
        for idx, line in enumerate(text.splitlines(), start=1):
            if _TS_EXTERNAL_FETCH_RE.search(line):
                offenders.append(f"{path.relative_to(ROOT)}:{idx}")
    assert not offenders, f"External fetch() calls found in frontend tests: {offenders}"
