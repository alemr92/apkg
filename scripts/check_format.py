#!/usr/bin/env python3
"""Enforce black formatting only on files changed in this branch.

The repository predates the black config (305 files would be reformatted), so
checking the whole tree would fail on untouched legacy code. Instead, every
Python file touched by the current branch must already be formatted; new and
modified code therefore converges without a big-bang reformat.

Usage:
    python scripts/check_format.py [--base <ref>] [--all]
"""

from __future__ import annotations

import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _changed_py_files(base: str | None) -> list[str]:
    if base:
        cmd = ["git", "diff", "--name-only", f"{base}...HEAD"]
    else:
        cmd = ["git", "status", "--porcelain"]
    result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True, check=False)
    files: list[str] = []
    for line in result.stdout.splitlines():
        path = line.strip()
        if base:
            candidate = path
        else:
            # porcelain: "XY <path>" (renames show "old -> new")
            candidate = path[3:].split(" -> ")[-1].strip().strip('"')
        if candidate.endswith(".py") and (ROOT / candidate).exists():
            files.append(candidate)
    return sorted(set(files))


def check_format(base: str | None = None, check_all: bool = False) -> int:
    if check_all:
        targets = ["apkg", "tests"]
    else:
        targets = _changed_py_files(base)
        if not targets:
            print("OK: no changed Python files to check")
            return 0

    proc = subprocess.run(
        [sys.executable, "-m", "black", "--check", "--quiet", *targets],
        cwd=ROOT,
        capture_output=True,
        text=True,
        check=False,
    )
    if proc.returncode == 0:
        scope = f"{len(targets)} file(s)" if not check_all else "the whole tree"
        print(f"OK: black formatting is clean for {scope}")
        return 0

    print("ERROR: unformatted Python files:", file=sys.stderr)
    for line in (proc.stdout + proc.stderr).splitlines():
        if line.strip().startswith("would reformat"):
            print(f"  {line.strip()}", file=sys.stderr)
    print("Run: python -m black <file> (only on files you touched)", file=sys.stderr)
    return 1


def main(argv: list[str]) -> int:
    base = None
    check_all = False
    index = 1
    while index < len(argv):
        arg = argv[index]
        if arg == "--all":
            check_all = True
        elif arg == "--base" and index + 1 < len(argv):
            base = argv[index + 1]
            index += 1
        index += 1
    return check_format(base=base, check_all=check_all)


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
