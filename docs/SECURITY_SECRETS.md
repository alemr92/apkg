# Local Secret Storage (`apkg/workspace/secrets.py`)

APKG stores integration credentials (GitHub token, Slack webhook URL, Jira token) locally in the SQLite workspace (`~/.apkg/projects.db`, `credentials` table).

## Encryption at Rest

- New secrets written via `WorkspaceManager.set_credential()` are encrypted using `apkg.workspace.secrets.encrypt_secret()`.
- Format: `enc:v1:<base64url(nonce[16] || hmac_sha256[32] || ciphertext)>`.
- Key management: a 32-byte random key is generated once at `<apkg_home>/.apkg.key` with `0600` permissions.
- Integrity: `decrypt_secret()` verifies the HMAC-SHA256 tag in constant time before decrypting.
- Backward compatibility: legacy values without the `enc:v1:` prefix remain readable and are upgraded on the next save.
- Logging: `apkg.server.logging_config.redact_sensitive()` masks bearer tokens and `token=` / `password=` / `secret=` / `api_key=` values before emitting logs.
