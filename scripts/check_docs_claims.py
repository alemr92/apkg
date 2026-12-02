"""Verify design documentation links, backlog IDs, and cited file paths (TR-10)."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DESIGN_DIR = ROOT / "docs" / "design"
BACKLOG_PATH = DESIGN_DIR / "21_PROJECT_WIDE_EVOLUTION_BACKLOG.md"
README_PATH = DESIGN_DIR / "README.md"

_ID_RE = re.compile(r"\b([A-Z0-9]+-\d+)\b")
_ROW_ID_RE = re.compile(r"^\|\s*([A-Z0-9]+-\d+)\s*\|", re.MULTILINE)
_LINK_RE = re.compile(r"\[[^\]]+\]\(\./([^)#]+)(?:#[^)]+)?\)")


def check_docs() -> list[str]:
    """Return a list of documentation consistency errors (empty when valid)."""
    errors: list[str] = []

    if not README_PATH.exists():
        errors.append(f"Missing docs index: {README_PATH.relative_to(ROOT)}")
    else:
        readme_text = README_PATH.read_text(encoding="utf-8")
        for match in _LINK_RE.finditer(readme_text):
            target = DESIGN_DIR / match.group(1)
            if not target.exists():
                errors.append(f"Broken link in docs/design/README.md: ./{match.group(1)}")

    if not BACKLOG_PATH.exists():
        errors.append(f"Missing backlog: {BACKLOG_PATH.relative_to(ROOT)}")
        return errors

    backlog_text = BACKLOG_PATH.read_text(encoding="utf-8")
    defined_ids = set(_ROW_ID_RE.findall(backlog_text))

    # Check Section 5 ("Orden de ejecución propuesto") references only defined IDs
    sec5_match = re.search(
        r"## 5\. Orden de ejecución propuesto(.*?)^---",
        backlog_text,
        re.DOTALL | re.MULTILINE,
    )
    if sec5_match:
        sec5_text = sec5_match.group(1)
        for item_id in _ID_RE.findall(sec5_text):
            if item_id not in defined_ids:
                errors.append(f"Backlog Section 5 references undefined ID: {item_id}")

    # Check Section 1 ("Línea base verificada") cited files that look like explicit paths
    for rel_path in (
        "apkg/workspace/database.py",
        "tests/test_openapi_types.py",
        "tests/e2e/test_all_17_routes.py",
        "dashboard-ui/src/lib/staticMode.ts",
    ):
        if not (ROOT / rel_path).exists():
            errors.append(f"Cited baseline path does not exist: {rel_path}")

    return errors


def main() -> int:
    errors = check_docs()
    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1
    print("OK: docs/design links, backlog IDs, and cited paths verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
