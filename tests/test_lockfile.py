"""Lockfile presence + pin shape (OPS-02 smoke; full check needs pip-tools)."""

from __future__ import annotations

import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LOCK = ROOT / "requirements.lock"
_PIN_RE = re.compile(r"^([A-Za-z0-9_.-]+)==([^\s\\]+)", re.MULTILINE)


def test_lockfile_exists_with_core_pins():
    assert LOCK.is_file(), "requirements.lock missing — regenerate with piptools compile"
    text = LOCK.read_text(encoding="utf-8")
    pins = {m.group(1).lower(): m.group(2) for m in _PIN_RE.finditer(text)}

    for core in ("fastapi", "pydantic", "pytest", "black", "cryptography", "networkx"):
        assert core in pins, f"missing pin: {core}"
        assert pins[core] and pins[core] != "*", core


def test_lockfile_pins_have_hashes():
    text = LOCK.read_text(encoding="utf-8")
    # Every pinned entry produced by --generate-hashes carries --hash lines.
    assert text.count("--hash=sha256:") >= 100
    assert "--generate-hashes" in text
