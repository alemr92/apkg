"""INT27-06 live: Semgrep + Lizard actually run when installed.

Skipped honestly when the CLIs are absent (capabilities declare them
unavailable then); when present, the scan must produce a real finding
on the bundled example instead of dying silently. Regression cover
for two live bugs: sandbox env without Windows HOME, and locale
(cp1252) decoding of subprocess output.
"""

from __future__ import annotations

import shutil
from pathlib import Path

import pytest

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE = ROOT / "examples" / "semgrep-basic"


@pytest.mark.skipif(shutil.which("semgrep") is None, reason="semgrep CLI not installed")
def test_semgrep_finds_sql_concat_in_example() -> None:
    from apkg.semgrep.scanner import SemgrepScanner

    scanner = SemgrepScanner(EXAMPLE)
    assert scanner.is_available()
    findings = scanner.scan()
    assert findings, f"expected a real finding, got error={scanner.last_error!r}"


@pytest.mark.skipif(shutil.which("lizard") is None, reason="lizard CLI not installed")
def test_lizard_reports_complexity_for_example() -> None:
    import lizard

    result = lizard.analyze_file(str(EXAMPLE / "db.py"))
    assert result is not None
    assert len(result.function_list) >= 1
