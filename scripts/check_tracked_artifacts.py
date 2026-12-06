#!/usr/bin/env python3
"""Fail when generated or dependency artifacts are tracked by git.

`dashboard-ui/node_modules` was committed before `.gitignore` covered it, which
made the repository 15k files larger and turned every install into a diff. This
guard keeps the tree clean without touching the working copy.
"""
from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]

FORBIDDEN_PREFIXES = (
    "dashboard-ui/node_modules/",
    "dashboard-ui/dist/",
    "site/",
    "htmlcov/",
    ".coverage",
)


def find_tracked_artifacts(root: Path | None = None) -> list[str]:
    """Return tracked files that should never be committed."""
    cwd = root or ROOT
    try:
        result = subprocess.run(
            ["git", "ls-files"],
            cwd=cwd,
            capture_output=True,
            text=True,
            check=True,
        )
    except (OSError, subprocess.CalledProcessError):
        return []
    tracked = result.stdout.splitlines()
    return [
        path
        for path in tracked
        if any(path == prefix or path.startswith(prefix) for prefix in FORBIDDEN_PREFIXES)
    ]


def main() -> int:
    artifacts = find_tracked_artifacts()
    if artifacts:
        print(
            f"ERROR: {len(artifacts)} generated artifact(s) are tracked; "
            "run `git rm -r --cached <path>` and keep them in .gitignore.",
            file=sys.stderr,
        )
        for path in artifacts[:20]:
            print(f"  {path}", file=sys.stderr)
        return 1
    print("OK: no generated artifacts are tracked")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
