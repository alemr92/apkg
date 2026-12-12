#!/usr/bin/env python3
"""Verify requirements.lock matches pyproject.toml (OPS-02).

Regenerates the lockfile into memory (via pip-compile into a temp file with
the same flags used to produce it) and compares the resolved ``name==version``
pins. Hash churn from index metadata is ignored for the verdict, but any
version drift fails with the differing packages listed. Requires
``pip-tools`` (dev install); exits 2 with guidance when absent so local
runs without it do not silently pass.
"""

from __future__ import annotations

import re
import subprocess
import sys
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOCK = ROOT / "requirements.lock"
_PIN_RE = re.compile(r"^([A-Za-z0-9_.-]+)==([^\s\\]+)", re.MULTILINE)


def _pins(text: str) -> dict[str, str]:
    return {m.group(1).lower(): m.group(2) for m in _PIN_RE.finditer(text)}


def check_lockfile() -> list[str]:
    if not LOCK.is_file():
        return ["requirements.lock is missing (run piptools compile)"]
    current = _pins(LOCK.read_text(encoding="utf-8"))
    if not current:
        return ["requirements.lock contains no pinned versions"]

    try:
        import piptools  # noqa: F401
    except ImportError:
        return ["pip-tools is not installed (pip install pip-tools)"]

    with tempfile.TemporaryDirectory() as tmp:
        regenerated = Path(tmp) / "requirements.lock"
        proc = subprocess.run(
            [
                sys.executable,
                "-m",
                "piptools",
                "compile",
                "--generate-hashes",
                "--extra",
                "dev",
                "--output-file",
                str(regenerated),
                str(ROOT / "pyproject.toml"),
            ],
            capture_output=True,
            text=True,
            check=False,
            cwd=str(ROOT),
        )
        if proc.returncode != 0:
            return [f"pip-compile failed: {(proc.stderr or proc.stdout)[-500:]}"]
        fresh = _pins(regenerated.read_text(encoding="utf-8"))

    errors: list[str] = []
    for name in sorted(set(current) | set(fresh)):
        if current.get(name) != fresh.get(name):
            errors.append(f"{name}: lock={current.get(name)} resolved={fresh.get(name)}")
    return errors


def main() -> int:
    errors = check_lockfile()
    if errors:
        print("ERROR: requirements.lock is out of date with pyproject.toml:", file=sys.stderr)
        for error in errors[:30]:
            print(f"  {error}", file=sys.stderr)
        print(
            "Regenerate with: python -m piptools compile --generate-hashes "
            "--extra dev --output-file requirements.lock pyproject.toml",
            file=sys.stderr,
        )
        return 1
    print("OK: requirements.lock matches pyproject.toml")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
