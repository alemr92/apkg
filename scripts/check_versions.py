#!/usr/bin/env python3
"""Verify that every distribution artifact declares the same APKG version."""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def _regex(path: Path, pattern: str) -> str:
    match = re.search(pattern, path.read_text(encoding="utf-8"), re.MULTILINE)
    if not match:
        raise RuntimeError(f"No version found in {path}")
    return match.group(1)


def read_versions() -> dict[str, str]:
    return {
        "pyproject.toml": _regex(ROOT / "pyproject.toml", r'^version\s*=\s*"([^"]+)"'),
        "apkg/__init__.py": _regex(
            ROOT / "apkg" / "__init__.py", r'__version__\s*=\s*["\']([^"\']+)["\']'
        ),
        "dashboard-ui/package.json": json.loads(
            (ROOT / "dashboard-ui" / "package.json").read_text(encoding="utf-8")
        )["version"],
        "src-tauri/tauri.conf.json": json.loads(
            (ROOT / "src-tauri" / "tauri.conf.json").read_text(encoding="utf-8")
        )["version"],
        "src-tauri/Cargo.toml": _regex(
            ROOT / "src-tauri" / "Cargo.toml", r'^version\s*=\s*"([^"]+)"'
        ),
    }


def check_versions() -> list[str]:
    versions = read_versions()
    unique = set(versions.values())
    if len(unique) <= 1:
        return []
    expected = versions["pyproject.toml"]
    return [
        f"{name} declares {version}, expected {expected}"
        for name, version in versions.items()
        if version != expected
    ]


def main() -> int:
    errors = check_versions()
    if errors:
        for error in errors:
            print(f"ERROR: {error}", file=sys.stderr)
        return 1
    version = next(iter(read_versions().values()))
    print(f"OK: all artifacts declare version {version}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
