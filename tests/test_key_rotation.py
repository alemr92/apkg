"""Local encryption-key rotation (SEC-02)."""

from __future__ import annotations

from pathlib import Path

from click.testing import CliRunner

from apkg.cli import cli
from apkg.workspace.manager import WorkspaceManager
from apkg.workspace.secrets import ENC_PREFIX


def test_rotation_reencrypts_and_preserves_values(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    manager.set_credential("github_token", "ghp_secret_123")
    manager.set_credential("slack_token", "xoxb-secretiom")

    # Read raw stored values to prove ciphertext changes.
    import sqlite3

    with sqlite3.connect(str(manager.db_path)) as conn:
        before = dict(conn.execute("SELECT key, value FROM credentials").fetchall())
    assert before["github_token"].startswith(ENC_PREFIX)

    result = manager.rotate_encryption_key()

    assert result["rotated"] == 2
    assert manager.get_credential("github_token") == "ghp_secret_123"
    assert manager.get_credential("slack_token") == "xoxb-secretiom"

    with sqlite3.connect(str(manager.db_path)) as conn:
        after = dict(conn.execute("SELECT key, value FROM credentials").fetchall())
    assert after["github_token"] != before["github_token"]
    assert after["github_token"].startswith(ENC_PREFIX)
    # Previous key backup is discarded after verified rotation.
    assert not (tmp_path / ".apkg.key.prev").exists()


def test_rotation_with_no_credentials_is_noop_safe(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    result = manager.rotate_encryption_key()
    assert result["rotated"] == 0
    # New credentials still work under the rotated key.
    manager.set_credential("k", "v")
    assert manager.get_credential("k") == "v"


def test_rotation_rolls_back_on_verification_failure(tmp_path, monkeypatch):
    manager = WorkspaceManager(apkg_home=tmp_path)
    manager.set_credential("github_token", "ghp_secret_123")

    import apkg.workspace.manager as manager_module

    original_encrypt = None
    import apkg.workspace.secrets as secrets_module

    real_encrypt = secrets_module.encrypt_secret

    def broken_encrypt(plaintext, home):
        value = real_encrypt(plaintext, home)
        # Corrupt the ciphertext so verification under the new key fails.
        return value[:-2] + "AA" if len(value) > 4 else value

    monkeypatch.setattr(manager_module, "encrypt_secret", broken_encrypt, raising=False)
    # The manager imports encrypt_secret lazily from .secrets at call time.
    monkeypatch.setattr(secrets_module, "encrypt_secret", broken_encrypt)

    try:
        manager.rotate_encryption_key()
        raise AssertionError("expected rotation to fail")
    except Exception:
        pass

    # Original credential still decrypts with the restored key.
    assert manager.get_credential("github_token") == "ghp_secret_123"
    assert not (tmp_path / ".apkg.key.prev").exists()


def test_cli_rotate_key(tmp_path):
    manager = WorkspaceManager(apkg_home=tmp_path)
    manager.set_credential("github_token", "ghp_secret_123")

    runner = CliRunner()
    result = runner.invoke(cli, ["rotate-key", "--home", str(tmp_path), "--yes"])

    assert result.exit_code == 0, result.output
    assert "rotated" in result.output.lower()
    assert manager.get_credential("github_token") == "ghp_secret_123"
