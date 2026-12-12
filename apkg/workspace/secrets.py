"""Local authenticated encryption for workspace integration secrets (IN-11).

Uses AES-256-GCM with a 32-byte machine-local key stored at
``<apkg_home>/.apkg.key`` (chmod 0600). The legacy ``enc:v1:`` construction
(SHA-256 CTR stream + HMAC-SHA256) remains readable and is upgraded to
``enc:v2:`` the next time a secret is written. Plaintext values without the
``enc:`` prefix remain readable for backward compatibility.
"""

from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
from pathlib import Path

from cryptography.hazmat.primitives.ciphers.aead import AESGCM

ENC_PREFIX = "enc:v2:"
LEGACY_ENC_PREFIX = "enc:v1:"


def _load_or_create_key(home: Path) -> bytes:
    home.mkdir(parents=True, exist_ok=True)
    key_path = home / ".apkg.key"
    if key_path.exists():
        raw = key_path.read_bytes().strip()
        if len(raw) >= 32:
            return hashlib.sha256(raw).digest()
    key = secrets.token_bytes(32)
    encoded = base64.urlsafe_b64encode(key)
    key_path.write_bytes(encoded)
    try:
        os.chmod(key_path, 0o600)
    except OSError:
        pass
    return hashlib.sha256(encoded).digest()


def _keystream(key: bytes, nonce: bytes, length: int) -> bytes:
    out = bytearray()
    counter = 0
    while len(out) < length:
        block = hashlib.sha256(key + nonce + counter.to_bytes(4, "big")).digest()
        out.extend(block)
        counter += 1
    return bytes(out[:length])


def encrypt_secret(plaintext: str, home: Path) -> str:
    """Encrypt ``plaintext`` with an authenticated ``enc:v2:`` envelope."""
    if not plaintext:
        return ""
    key = _load_or_create_key(home)
    nonce = secrets.token_bytes(12)
    data = plaintext.encode("utf-8")
    ciphertext = AESGCM(key).encrypt(nonce, data, None)
    payload = base64.urlsafe_b64encode(nonce + ciphertext).decode("ascii")
    return f"{ENC_PREFIX}{payload}"


def _decrypt_legacy(stored: str, home: Path) -> str:
    raw = base64.urlsafe_b64decode(stored[len(LEGACY_ENC_PREFIX) :].encode("ascii"))
    if len(raw) < 48:
        raise ValueError("Corrupted encrypted secret payload")
    nonce, tag, ciphertext = raw[:16], raw[16:48], raw[48:]
    key = _load_or_create_key(home)
    expected_tag = hmac.new(key, nonce + ciphertext, hashlib.sha256).digest()
    if not hmac.compare_digest(tag, expected_tag):
        raise ValueError("Secret integrity verification failed")
    stream = _keystream(key, nonce, len(ciphertext))
    plaintext = bytes(a ^ b for a, b in zip(ciphertext, stream))
    return plaintext.decode("utf-8")


def rotate_key_file(home: Path) -> bytes:
    """Replace the machine-local key file with a fresh 32-byte key (SEC-02).

    Returns the *derived* AES key for the new file contents, matching what
    ``_load_or_create_key`` will compute afterwards. Callers must re-encrypt
    every stored secret with the new key before discarding the old one;
    see ``WorkspaceManager.rotate_encryption_key`` for the transactional
    flow. The previous file is kept as ``.apkg.key.prev`` until the caller
    confirms success (and can restore it on failure).
    """
    home.mkdir(parents=True, exist_ok=True)
    key_path = home / ".apkg.key"
    if key_path.exists():
        prev_path = home / ".apkg.key.prev"
        # Atomically move the old key aside before writing the new one.
        os.replace(key_path, prev_path)
        try:
            os.chmod(prev_path, 0o600)
        except OSError:
            pass

    key = secrets.token_bytes(32)
    encoded = base64.urlsafe_b64encode(key)
    key_path.write_bytes(encoded)
    try:
        os.chmod(key_path, 0o600)
    except OSError:
        pass
    return hashlib.sha256(encoded).digest()


def restore_previous_key(home: Path) -> bool:
    """Undo a rotation by restoring ``.apkg.key.prev`` (failure path)."""
    prev_path = home / ".apkg.key.prev"
    key_path = home / ".apkg.key"
    if not prev_path.exists():
        return False
    os.replace(prev_path, key_path)
    try:
        os.chmod(key_path, 0o600)
    except OSError:
        pass
    return True


def discard_previous_key(home: Path) -> None:
    """Delete the previous-key backup after a verified rotation."""
    prev_path = home / ".apkg.key.prev"
    try:
        prev_path.unlink(missing_ok=True)
    except OSError:
        pass


def decrypt_secret(stored: str | None, home: Path) -> str | None:
    """Decrypt an ``enc:`` secret, or return legacy plaintext as-is."""
    if stored is None:
        return None
    if stored.startswith(LEGACY_ENC_PREFIX):
        return _decrypt_legacy(stored, home)
    if not stored.startswith(ENC_PREFIX):
        return stored
    raw = base64.urlsafe_b64decode(stored[len(ENC_PREFIX) :].encode("ascii"))
    if len(raw) < 12 + 16:
        raise ValueError("Corrupted encrypted secret payload")
    nonce, ciphertext = raw[:12], raw[12:]
    key = _load_or_create_key(home)
    try:
        plaintext = AESGCM(key).decrypt(nonce, ciphertext, None)
    except Exception as exc:  # InvalidTag and malformed payloads
        raise ValueError("Secret integrity verification failed") from exc
    return plaintext.decode("utf-8")
