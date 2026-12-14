"""Tests for MCP tools, CLI parity, PR diff dry-run, integration sync honesty, and secret encryption (IN-01, IN-03, IN-05, IN-06, IN-11)."""
from __future__ import annotations

import json
import sqlite3
from pathlib import Path
from typing import Any

import pytest
from click.testing import CliRunner
from fastapi.testclient import TestClient

from apkg.analysis.pr_diff_publisher import format_pr_comment, publish_pr_comment
from apkg.cli import cli
from apkg.mcp_server import MCP_TOOLS, handle_mcp_request
from apkg.server.app import create_app
from apkg.workspace import WorkspaceManager
from apkg.workspace.secrets import ENC_PREFIX, decrypt_secret, encrypt_secret


class _FakeManager:
    def __init__(self, model: dict[str, Any]) -> None:
        self._model = model

    def load_model(self, project_id: str) -> dict[str, Any] | None:
        return self._model if project_id == "p1" else None


def _sample_model() -> dict[str, Any]:
    return {
        "architecture_analysis": {
            "score": {
                "overall": 84.0,
                "grade": "B",
                "dimensions": {"complexity": 82.0, "coupling": 88.0, "maintainability": 85.0, "cohesion": 80.0},
            },
            "cycles": [],
        },
        "smell_analysis": {
            "smells": [
                {
                    "type": "solid:dip",
                    "severity": "medium",
                    "entity": "OrderController",
                    "file_path": "src/OrderController.java",
                    "description": "Depends on concrete service",
                }
            ]
        },
        "relations": {
            "calls": [{"from": "OrderController", "to": "OrderService"}],
            "dependencies": [],
        },
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "classes": []},
    }


def test_mcp_tools_list_and_all_four_calls() -> None:
    mgr = _FakeManager(_sample_model())
    listed = handle_mcp_request({"jsonrpc": "2.0", "id": 1, "method": "tools/list"}, manager=mgr)
    names = {t["name"] for t in listed["result"]["tools"]}
    # Canonical tools plus INT27-09 v1 aliases (same implementations).
    assert names == {t["name"] for t in MCP_TOOLS} | {"check_gate", "get_findings"}

    for tool_name, args in (
        ("apkg_quality_gate", {"project_id": "p1"}),
        ("apkg_solid_violations", {"project_id": "p1"}),
        ("apkg_blast_radius", {"project_id": "p1", "entity_name": "OrderService"}),
        ("apkg_export_sarif", {"project_id": "p1"}),
    ):
        resp = handle_mcp_request(
            {
                "jsonrpc": "2.0",
                "id": 2,
                "method": "tools/call",
                "params": {"name": tool_name, "arguments": args},
            },
            manager=mgr,
        )
        text = resp["result"]["content"][0]["text"]
        parsed = json.loads(text)
        assert parsed is not None


def test_cli_parity_commands_registered() -> None:
    runner = CliRunner()
    help_out = runner.invoke(cli, ["--help"])
    assert help_out.exit_code == 0
    for cmd in ("analyze", "compare", "open", "check", "diff", "watch", "mcp"):
        assert cmd in help_out.output


def test_pr_comment_format_and_dry_run() -> None:
    md = format_pr_comment(
        {"score_delta": 2.5, "new_smells": [{"severity": "high", "type": "god_class", "entity": "Svc"}], "fixed_smells": []},
        {"passed": True},
    )
    assert "PASSED" in md
    assert "+2.50" in md
    assert "god_class" in md

    dry = publish_pr_comment("acme/app", 12, md, dry_run=True)
    assert dry["dry_run"] is True
    assert dry["published"] is False
    assert dry["url"] == "https://api.github.com/repos/acme/app/issues/12/comments"


def test_integrations_honest_sync_capability() -> None:
    client = TestClient(create_app())
    resp = client.get("/api/settings/integrations")
    assert resp.status_code == 200
    by_name = {item["name"]: item for item in resp.json()["integrations"]}
    assert by_name["GitHub"]["sync_supported"] is True
    # INT27-04: Jira now really creates issues (dry-run by default).
    assert by_name["Jira"]["sync_supported"] is True
    # INT27-03: Slack now really sends (dry-run default), so it declares it.
    assert by_name["Slack"]["sync_supported"] is True
    assert "jira/issues" in by_name["Jira"]["status_note"]


def test_secret_encryption_at_rest_and_legacy_fallback(tmp_path: Path, monkeypatch) -> None:
    monkeypatch.setenv("APKG_HOME", str(tmp_path))
    enc = encrypt_secret("ghp_supersecret12345", tmp_path)
    assert enc.startswith(ENC_PREFIX)
    assert "ghp_supersecret12345" not in enc
    assert decrypt_secret(enc, tmp_path) == "ghp_supersecret12345"
    assert decrypt_secret("legacy_plain_token", tmp_path) == "legacy_plain_token"

    mgr = WorkspaceManager()
    mgr.set_credential("github_token", "ghp_roundtrip_999")
    assert mgr.get_credential("github_token") == "ghp_roundtrip_999"
    with sqlite3.connect(str(mgr.db_path)) as conn:
        raw = conn.execute("SELECT value FROM credentials WHERE key = 'github_token'").fetchone()[0]
    assert raw.startswith(ENC_PREFIX)


def test_secret_encryption_rejects_tampering(tmp_path: Path) -> None:
    enc = encrypt_secret("top-secret", tmp_path)
    payload = enc[len(ENC_PREFIX) :]
    tampered = ENC_PREFIX + ("A" if payload[0] != "A" else "B") + payload[1:]

    with pytest.raises(ValueError, match="integrity"):
        decrypt_secret(tampered, tmp_path)


def test_legacy_v1_secrets_still_decrypt(tmp_path: Path) -> None:
    import base64
    import hashlib
    import hmac
    import secrets as py_secrets

    from apkg.workspace.secrets import LEGACY_ENC_PREFIX, _keystream, _load_or_create_key

    key = _load_or_create_key(tmp_path)
    nonce = py_secrets.token_bytes(16)
    plaintext = "old-format-token"
    data = plaintext.encode("utf-8")
    ciphertext = bytes(a ^ b for a, b in zip(data, _keystream(key, nonce, len(data))))
    tag = hmac.new(key, nonce + ciphertext, hashlib.sha256).digest()
    legacy = LEGACY_ENC_PREFIX + base64.urlsafe_b64encode(nonce + tag + ciphertext).decode()

    assert decrypt_secret(legacy, tmp_path) == plaintext
