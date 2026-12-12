"""Semgrep sandboxing (SEC-06): env, flags, timeout."""

from __future__ import annotations

import json
from pathlib import Path
from types import SimpleNamespace

import pytest

from apkg.semgrep.scanner import SemgrepScanner, _sandbox_env, semgrep_timeout_seconds


def test_sandbox_env_excludes_secrets(monkeypatch):
    monkeypatch.setenv("APKG_API_TOKEN", "super-secret-token")
    monkeypatch.setenv("GITHUB_TOKEN", "ghp_secret")

    env = _sandbox_env()

    assert "APKG_API_TOKEN" not in env
    assert "GITHUB_TOKEN" not in env
    assert env["SEMGREP_SEND_METRICS"] == "off"
    assert "PATH" in env


def test_timeout_parsing_and_clamping(monkeypatch):
    monkeypatch.delenv("APKG_SEMGREP_TIMEOUT_SECONDS", raising=False)
    assert semgrep_timeout_seconds() == 120

    monkeypatch.setenv("APKG_SEMGREP_TIMEOUT_SECONDS", "30")
    assert semgrep_timeout_seconds() == 30

    monkeypatch.setenv("APKG_SEMGREP_TIMEOUT_SECONDS", "99999")
    assert semgrep_timeout_seconds() == 1800

    monkeypatch.setenv("APKG_SEMGREP_TIMEOUT_SECONDS", "garbage")
    assert semgrep_timeout_seconds() == 120


def _fake_run_factory(captured: dict, *, stdout: str = "", returncode: int = 0):
    def fake_run(cmd, **kwargs):
        captured["cmd"] = cmd
        captured["kwargs"] = kwargs
        return SimpleNamespace(returncode=returncode, stdout=stdout, stderr="")

    return fake_run


def test_scan_invokes_sandboxed_subprocess(tmp_path, monkeypatch):
    captured: dict = {}
    payload = json.dumps(
        {
            "results": [
                {
                    "check_id": "sql-injection-concat",
                    "path": str(tmp_path / "src" / "Bad.java"),
                    "start": {"line": 4, "col": 2},
                    "extra": {"message": "concat", "severity": "ERROR", "lines": "x"},
                }
            ]
        }
    )
    monkeypatch.setattr("apkg.semgrep.scanner.subprocess.run", _fake_run_factory(captured, stdout=payload))
    scanner = SemgrepScanner(tmp_path)
    scanner.executable = "/usr/bin/semgrep"

    findings = scanner.scan()

    assert findings and findings[0]["rule_id"] == "sql-injection-concat"
    cmd = captured["cmd"]
    assert "--metrics=off" in cmd
    assert "--jobs=1" in cmd
    assert "--disable-version-check" in cmd
    assert captured["kwargs"]["env"]["SEMGREP_SEND_METRICS"] == "off"
    assert "APKG_API_TOKEN" not in captured["kwargs"]["env"]
    assert captured["kwargs"]["timeout"] == 120
    assert captured["kwargs"]["cwd"] == str(tmp_path.resolve())


def test_scan_timeout_reports_configured_limit(tmp_path, monkeypatch):
    import subprocess as sp

    def slow_run(cmd, **kwargs):
        raise sp.TimeoutExpired(cmd, kwargs.get("timeout", 120))

    monkeypatch.setenv("APKG_SEMGREP_TIMEOUT_SECONDS", "7")
    monkeypatch.setattr("apkg.semgrep.scanner.subprocess.run", slow_run)
    scanner = SemgrepScanner(tmp_path)
    scanner.executable = "/usr/bin/semgrep"

    assert scanner.scan() == []
    assert "7 seconds" in (scanner.last_error or "")


def test_missing_semgrep_degrades_honestly(tmp_path, monkeypatch):
    monkeypatch.setattr("apkg.semgrep.scanner.shutil.which", lambda name: None)
    scanner = SemgrepScanner(tmp_path)
    assert scanner.scan() == []
    assert "not installed" in (scanner.last_error or "")
