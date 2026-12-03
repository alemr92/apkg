"""Generate CHANGELOG.md from recent git commits (DOC-09)."""
from __future__ import annotations

import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "CHANGELOG.md"


def main() -> int:
    proc = subprocess.run(
        ["git", "log", "--pretty=format:%h %ad %s", "--date=short", "-n", "120"],
        cwd=str(ROOT),
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=True,
    )
    commits = [line.strip() for line in proc.stdout.splitlines() if line.strip()]
    lines = [
        "# Changelog",
        "",
        "Generated from repository commit history (`scripts/generate_changelog.py`).",
        "",
        "## Recent Changes",
        "",
    ]
    for entry in commits:
        lines.append(f"- {entry}")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")
    print(f"Wrote {OUT} ({len(commits)} commits)")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
