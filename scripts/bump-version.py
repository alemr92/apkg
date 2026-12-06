#!/usr/bin/env python3
"""Bump the APKG version in every distribution artifact.

Usage:
    python scripts/bump-version.py 2.2.0
    python scripts/bump-version.py --major
    python scripts/bump-version.py --minor
    python scripts/bump-version.py --patch

The version must stay identical in the Python package, the dashboard, the
desktop shell and the Tauri config; ``tests/test_version_consistency.py``
enforces it in CI.
"""
from __future__ import annotations

import json
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PYPROJECT = ROOT / "pyproject.toml"
APKG_INIT = ROOT / "apkg" / "__init__.py"
PACKAGE_JSON = ROOT / "dashboard-ui" / "package.json"
TAURI_CONF = ROOT / "src-tauri" / "tauri.conf.json"
TAURI_CARGO = ROOT / "src-tauri" / "Cargo.toml"


def parse_version(version: str) -> tuple[int, int, int]:
    match = re.match(r"v?(\d+)\.(\d+)\.(\d+)", version)
    if not match:
        raise ValueError(f"Invalid version format: {version}")
    return tuple(int(part) for part in match.groups())  # type: ignore[return-value]


def bump_version(current: str, kind: str) -> str:
    major, minor, patch = parse_version(current)
    if kind == "major":
        return f"{major + 1}.0.0"
    if kind == "minor":
        return f"{major}.{minor + 1}.0"
    if kind == "patch":
        return f"{major}.{minor}.{patch + 1}"
    raise ValueError(f"Invalid bump type: {kind}")


def get_current_version() -> str:
    content = PYPROJECT.read_text(encoding="utf-8")
    match = re.search(r'^version\s*=\s*"([^"]+)"', content, re.MULTILINE)
    if not match:
        raise RuntimeError(f"No version found in {PYPROJECT}")
    return match.group(1)


def _replace(path: Path, pattern: str, replacement: str) -> bool:
    content = path.read_text(encoding="utf-8")
    updated = re.sub(pattern, replacement, content, count=1, flags=re.MULTILINE)
    if updated == content:
        print(f"SKIP {path.relative_to(ROOT)} (no match)")
        return False
    path.write_text(updated, encoding="utf-8")
    print(f"OK   {path.relative_to(ROOT)}")
    return True


def update_pyproject(version: str) -> bool:
    return _replace(PYPROJECT, r'^version\s*=\s*"[^"]+"', f'version = "{version}"')


def update_apkg_init(version: str) -> bool:
    return _replace(
        APKG_INIT,
        r'__version__\s*=\s*["\'][^"\']+["\']',
        f'__version__ = "{version}"',
    )


def update_package_json(version: str) -> bool:
    data = json.loads(PACKAGE_JSON.read_text(encoding="utf-8"))
    if data.get("version") == version:
        print(f"SKIP {PACKAGE_JSON.relative_to(ROOT)} (already {version})")
        return False
    data["version"] = version
    PACKAGE_JSON.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"OK   {PACKAGE_JSON.relative_to(ROOT)}")
    return True


def update_tauri_conf(version: str) -> bool:
    data = json.loads(TAURI_CONF.read_text(encoding="utf-8"))
    if data.get("version") == version:
        print(f"SKIP {TAURI_CONF.relative_to(ROOT)} (already {version})")
        return False
    data["version"] = version
    TAURI_CONF.write_text(
        json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8"
    )
    print(f"OK   {TAURI_CONF.relative_to(ROOT)}")
    return True


def update_tauri_cargo(version: str) -> bool:
    return _replace(
        TAURI_CARGO,
        r'^version\s*=\s*"[^"]+"',
        f'version = "{version}"',
    )


def main(argv: list[str]) -> int:
    if len(argv) != 2:
        print(__doc__)
        return 2

    argument = argv[1]
    current = get_current_version()
    if argument.startswith("--"):
        try:
            new_version = bump_version(current, argument.lstrip("-"))
        except ValueError as exc:
            print(f"Error: {exc}", file=sys.stderr)
            return 2
    else:
        new_version = argument.lstrip("v")
    parse_version(new_version)

    print(f"Version: {current} -> {new_version}")
    results = [
        update_pyproject(new_version),
        update_apkg_init(new_version),
        update_package_json(new_version),
        update_tauri_conf(new_version),
        update_tauri_cargo(new_version),
    ]
    if not any(results):
        print("No file needed an update.")
        return 1
    print("\nNext: run `python scripts/check_versions.py` and commit the result.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main(sys.argv))
