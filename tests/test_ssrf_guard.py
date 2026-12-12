"""SSRF guard for outbound integration URLs (SEC-05)."""

from __future__ import annotations

import pytest

from apkg.server.routes.integrations import _validate_jira, _validate_slack
from apkg.server.ssrf import validate_outbound_url


def test_public_https_hosts_pass():
    assert validate_outbound_url("https://hooks.slack.com/services/T00/B00/xxx") is True
    assert validate_outbound_url("https://your-domain.atlassian.net") is True
    assert validate_outbound_url("https://api.github.com/user") is True


def test_cleartext_and_credential_urls_fail():
    assert validate_outbound_url("http://hooks.slack.com/services/x") is False
    assert validate_outbound_url("https://user:pass@hooks.slack.com/services/x") is False
    assert validate_outbound_url("ftp://example.com/x") is False
    assert validate_outbound_url("") is False
    assert validate_outbound_url("not a url") is False


def test_private_and_metadata_ips_fail():
    assert validate_outbound_url("https://127.0.0.1/admin") is False
    assert validate_outbound_url("https://10.0.0.5/internal") is False
    assert validate_outbound_url("https://192.168.1.10:8443/x") is False
    assert validate_outbound_url("https://172.16.0.9/x") is False
    assert validate_outbound_url("https://169.254.169.254/latest/meta-data/") is False
    assert validate_outbound_url("https://[::1]/x") is False
    assert validate_outbound_url("https://0.0.0.0/x") is False


def test_public_literal_ip_passes():
    assert validate_outbound_url("https://8.8.8.8/dns") is True


def test_allowlist_environment_restricts_hosts(monkeypatch):
    monkeypatch.setenv("APKG_OUTBOUND_ALLOW_HOSTS", "hooks.slack.com")
    assert validate_outbound_url("https://hooks.slack.com/services/x") is True
    assert validate_outbound_url("https://your-domain.atlassian.net") is False


def test_hostname_resolving_to_private_ip_fails(monkeypatch):
    import socket

    def fake_getaddrinfo(host, port, proto=0):
        return [(socket.AF_INET, socket.SOCK_STREAM, 6, "", ("10.1.2.3", port))]

    monkeypatch.setattr("apkg.server.ssrf.socket.getaddrinfo", fake_getaddrinfo)
    assert validate_outbound_url("https://internal.example.com/x") is False


def test_jira_validation_applies_ssrf_guard():
    assert _validate_jira("https://your-domain.atlassian.net", "a@b.com", "token123") is True
    assert _validate_jira("https://169.254.169.254/", "a@b.com", "token123") is False
    assert _validate_jira("http://your-domain.atlassian.net", "a@b.com", "token123") is False
    assert _validate_jira("https://user:pass@your-domain.atlassian.net", "a@b.com", "token123") is False


def test_slack_validation_applies_ssrf_guard(monkeypatch):
    monkeypatch.delenv("APKG_ALLOW_MOCK_INTEGRATIONS", raising=False)
    assert _validate_slack("https://hooks.slack.com/services/T00/B00/xxx") is True
    assert _validate_slack("http://hooks.slack.com/services/T00/B00/xxx") is False
    assert _validate_slack("https://127.0.0.1/services/x") is False
