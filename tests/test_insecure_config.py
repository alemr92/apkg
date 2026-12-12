"""Insecure-configuration detector (AN-23)."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.insecure_config import detect_insecure_config
from apkg.analysis.quality_signals import attach_quality_signals
from apkg.exporters.findings import collect_model_findings


def _write(path: Path, text: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(text, encoding="utf-8")


def test_detects_wildcard_cors_debug_and_tls_off(tmp_path):
    _write(
        tmp_path / "src" / "main" / "resources" / "application.properties",
        "cors.allowed-origins=*\n" "server.error.include-stacktrace=true\n" "DEBUG=true\n" "ssl.verify=false\n",
    )
    _write(
        tmp_path / "src" / "SecurityConfig.java",
        "http.csrf().disable();\n.authorizeHttpRequests(a -> a.anyRequest().permitAll());\n",
    )

    result = detect_insecure_config(tmp_path)
    rules = {f["rule_id"] for f in result["findings"]}

    assert "cors-wildcard-credentials" in rules
    assert "debug-enabled" in rules
    assert "tls-verification-disabled" in rules
    assert "csrf-disabled" in rules
    assert "permit-all-security" in rules


def test_hardcoded_credential_value_is_redacted(tmp_path):
    _write(tmp_path / "config.yml", "password: 'supersecretpassword123'\n")

    result = detect_insecure_config(tmp_path)
    blob = str(result)

    assert "supersecretpassword123" not in blob
    assert any(f["rule_id"] == "hardcoded-credentials-config" for f in result["findings"])


def test_dev_and_test_files_are_skipped(tmp_path):
    _write(tmp_path / "application-dev.properties", "DEBUG=true\n")
    _write(tmp_path / "src" / "test" / "java" / "ConfigTest.java", ".permitAll();\n")
    _write(tmp_path / ".env.example", "password='examplepassword'\n")

    result = detect_insecure_config(tmp_path)

    assert result["findings"] == []


def test_clean_config_produces_no_findings(tmp_path):
    _write(
        tmp_path / "application.properties",
        "cors.allowed-origins=https://app.example.com\ndebug=false\n",
    )

    assert detect_insecure_config(tmp_path)["findings"] == []


def test_env_switch_disables_detector(tmp_path, monkeypatch):
    monkeypatch.setenv("APKG_INSECURE_CONFIG", "off")
    _write(tmp_path / "application.properties", "DEBUG=true\n")

    result = detect_insecure_config(tmp_path)

    assert result["available"] is False
    assert result["findings"] == []


def test_quality_signals_and_collector_surface_config_findings(tmp_path):
    _write(tmp_path / "application.properties", "DEBUG=true\ncors.allowed-origins=*\n")
    model: dict = {"entities": {"services": [], "repositories": [], "dtos": [], "controllers": []}}

    status = attach_quality_signals(model, tmp_path)

    assert status["insecure_config"]["count"] >= 2
    findings = collect_model_findings(model)
    config_findings = [f for f in findings if f["source"] == "insecure_config"]
    assert config_findings
    assert config_findings[0]["finding_id"].startswith("finding:insecure_config:")
    assert "application.properties" in {f["file_path"] for f in config_findings}
