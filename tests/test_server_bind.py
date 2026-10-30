"""Regression tests for the non-loopback bind guard."""
from __future__ import annotations

import pytest

from apkg.server.app import ensure_safe_bind, is_loopback_host


def test_loopback_hosts_are_recognized():
    assert is_loopback_host("127.0.0.1")
    assert is_loopback_host("::1")
    assert is_loopback_host("localhost")


def test_non_loopback_hosts_are_not_loopback():
    assert not is_loopback_host("0.0.0.0")
    assert not is_loopback_host("192.168.1.10")


def test_non_loopback_bind_requires_token(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    with pytest.raises(SystemExit, match="APKG_API_TOKEN"):
        ensure_safe_bind("0.0.0.0")


def test_non_loopback_bind_allowed_with_token(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "secret")
    ensure_safe_bind("0.0.0.0")


def test_loopback_bind_needs_no_token(monkeypatch):
    monkeypatch.delenv("APKG_API_TOKEN", raising=False)
    ensure_safe_bind("127.0.0.1")
