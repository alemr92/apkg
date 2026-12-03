"""Security regression tests: path traversal, SSRF guards, auth matrix, log redaction, and report sandbox (SEC-02, SEC-03, SEC-07, SEC-08, SEC-10)."""
from __future__ import annotations

import re
from pathlib import Path

import pytest
from fastapi import HTTPException
from fastapi.testclient import TestClient

from apkg.analysis.pr_diff_publisher import publish_pr_comment
from apkg.exporters import ApplicationDossierExporter, HTMLReportExporter, InteractiveHTMLExporter
from apkg.server.app import create_app
from apkg.server.logging_config import redact_sensitive
from apkg.server.path_policy import ensure_path_allowed
from apkg.server.routes.integrations import _validate_jira, _validate_slack


def test_path_traversal_blocked_by_allowed_roots(tmp_path: Path, monkeypatch) -> None:
    allowed = tmp_path / "workspace"
    allowed.mkdir()
    outside = tmp_path / "secrets.txt"
    outside.write_text("top-secret", encoding="utf-8")

    monkeypatch.setenv("APKG_ALLOWED_ROOTS", str(allowed))
    inside = allowed / "proj"
    inside.mkdir()
    assert ensure_path_allowed(str(inside)) == inside.resolve()

    for bad in (str(outside), str(allowed / ".." / "secrets.txt"), "/etc/passwd"):
        with pytest.raises(HTTPException) as exc:
            ensure_path_allowed(bad)
        assert exc.value.status_code == 403


def test_ssrf_guards_reject_cleartext_and_private_hosts() -> None:
    assert _validate_slack("https://hooks.slack.com/services/T00/B00/XXX") is True
    for bad_slack in (
        "http://hooks.slack.com/services/T00/B00/XXX",
        "https://127.0.0.1/hook",
        "https://169.254.169.254/latest/meta-data",
        "https://evil.example.com/hook",
    ):
        assert _validate_slack(bad_slack) is False

    assert _validate_jira("https://acme.atlassian.net", "dev@acme.com", "secret-token-123") is True
    assert _validate_jira("http://acme.atlassian.net", "dev@acme.com", "secret-token-123") is False

    with pytest.raises(ValueError, match="HTTPS"):
        publish_pr_comment("acme/app", 1, "hi", api_base="http://127.0.0.1:8080", dry_run=True)


def test_bearer_auth_and_ws_ticket_matrix(monkeypatch) -> None:
    monkeypatch.setenv("APKG_API_TOKEN", "test-secret-token")
    client = TestClient(create_app())

    assert client.get("/api/projects").status_code == 401
    assert client.get("/api/projects", headers={"Authorization": "Bearer wrong"}).status_code == 401
    assert client.get("/api/projects", headers={"Authorization": "Bearer test-secret-token"}).status_code == 200
    assert client.get("/api/health").status_code == 200


def test_log_redaction_covers_all_secret_patterns() -> None:
    samples = [
        "Authorization: Bearer eyJhbGciOiJIUzI1NiJ9.payload.sig",
        "api_key=sk-1234567890",
        "password=my_pass token=ghp_abc123 secret: topsecret",
    ]
    for s in samples:
        redacted = redact_sensitive(s)
        assert "[REDACTED]" in redacted
        assert "sk-1234567890" not in redacted
        assert "my_pass" not in redacted
        assert "ghp_abc123" not in redacted
        assert "topsecret" not in redacted


def test_html_reports_have_no_external_scripts_or_stylesheets() -> None:
    model = {
        "metadata": {"project_name": "SecCheck"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "classes": []},
        "architecture_analysis": {"score": {"overall": 90, "grade": "A", "dimensions": {}}},
        "smell_analysis": {"smells": []},
    }
    outputs = [
        HTMLReportExporter().export(model),
        InteractiveHTMLExporter().export(model),
        ApplicationDossierExporter().export_html(model, "SecCheck"),
    ]
    for html in outputs:
        assert not re.search(r"<script[^>]+src=[\"']https?://", html, re.I)
        assert not re.search(r"<link[^>]+href=[\"']https?://", html, re.I)
