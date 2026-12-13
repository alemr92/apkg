"""FE-05: no view may grow back past the split budget."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
VIEWS_DIR = ROOT / "dashboard-ui" / "src" / "components" / "views"
MAX_VIEW_LINES = 450
MAX_SUBVIEW_LINES = 550


def _line_counts(directory: Path) -> dict[str, int]:
    counts: dict[str, int] = {}
    for path in sorted(directory.rglob("*.tsx")):
        if ".test." in path.name:
            continue
        rel = path.relative_to(VIEWS_DIR).as_posix()
        counts[rel] = len(path.read_text(encoding="utf-8", errors="ignore").splitlines())
    return counts


def test_top_level_views_within_budget():
    counts = {name: n for name, n in _line_counts(VIEWS_DIR).items() if "/" not in name}
    over = {k: v for k, v in counts.items() if v > MAX_VIEW_LINES}
    assert over == {}, f"views over {MAX_VIEW_LINES} lines: {over}"


def test_subview_panels_within_budget():
    counts = {name: n for name, n in _line_counts(VIEWS_DIR).items() if "/" in name}
    over = {k: v for k, v in counts.items() if v > MAX_SUBVIEW_LINES}
    assert over == {}, f"subviews over {MAX_SUBVIEW_LINES} lines: {over}"
