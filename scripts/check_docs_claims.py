"""Verify design documentation links and cited baseline paths (TR-10, DOC-11)."""
from __future__ import annotations

import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DESIGN_DIR = ROOT / "docs" / "design"
README_PATH = DESIGN_DIR / "README.md"
ADR_README_PATH = DESIGN_DIR / "adr" / "README.md"
MKDOCS_PATH = ROOT / "mkdocs.yml"

_LINK_RE = re.compile(r"\[[^\]]+\]\(([^)#]+)(?:#[^)]+)?\)")
_NAV_ENTRY_RE = re.compile(r"^\s*-\s+[^:]+:\s*(\S+\.md)\s*$", re.MULTILINE)


def _check_links(md_path: Path, errors: list[str]) -> None:
    if not md_path.exists():
        errors.append(f"Missing markdown index: {md_path.relative_to(ROOT)}")
        return
    text = md_path.read_text(encoding="utf-8")
    for match in _LINK_RE.finditer(text):
        raw_target = match.group(1).strip()
        if raw_target.startswith(("http://", "https://", "mailto:", "file://")):
            continue
        target = (md_path.parent / raw_target).resolve()
        if not target.exists():
            errors.append(f"Broken link in {md_path.relative_to(ROOT)}: {raw_target}")


def check_docs() -> list[str]:
    """Return a list of documentation consistency errors (empty when valid)."""
    errors: list[str] = []
    _check_links(README_PATH, errors)
    _check_links(ADR_README_PATH, errors)
    _check_mkdocs_nav(errors)

    for rel_path in (
        "apkg/workspace/database.py",
        "tests/test_openapi_types.py",
        "tests/e2e/test_all_17_routes.py",
        "dashboard-ui/src/lib/staticMode.ts",
    ):
        if not (ROOT / rel_path).exists():
            errors.append(f"Cited baseline path does not exist: {rel_path}")

    return errors


def _check_mkdocs_nav(errors: list[str]) -> None:
    """Every page referenced from mkdocs.yml must exist under docs/."""
    if not MKDOCS_PATH.exists():
        errors.append("Missing mkdocs.yml")
        return
    text = MKDOCS_PATH.read_text(encoding="utf-8")
    nav_block = text.split("nav:", 1)[1] if "nav:" in text else ""
    for target in _NAV_ENTRY_RE.findall(nav_block):
        if target.startswith(("http://", "https://")):
            continue
        if not (ROOT / "docs" / target).exists():
            errors.append(f"mkdocs.yml references a missing page: {target}")


def main() -> int:
    errors = check_docs()
    if errors:
        for err in errors:
            print(f"ERROR: {err}", file=sys.stderr)
        return 1
    print("OK: docs/design links and cited paths verified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
