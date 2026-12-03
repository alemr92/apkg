"""Local authenticated encryption for workspace integration secrets (IN-11).

Uses Python standard library primitives (SHA-256 CTR-mode stream + HMAC-SHA256)
with a 32-byte machine-local key stored at ``<apkg_home>/.apkg.key`` (chmod 0600).
Legacy plaintext values without the ``enc:v1:`` prefix remain readable for
backward compatibility and are upgraded on the next write.
"""
from __future__ import annotations

import base64
import hashlib
import hmac
import os
import secrets
from pathlib import Path

ENC_PREFIX = "enc:v1:"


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
    """Encrypt ``plaintext`` with an authenticated ``enc:v1:`` envelope."""
    if not plaintext:
        return ""
    key = _load_or_create_key(home)
    nonce = secrets.token_bytes(16)
    data = plaintext.encode("utf-8")
    stream = _keystream(key, nonce, len(data))
    ciphertext = bytes(a ^ b for a, b in zip(data, stream))
    tag = hmac.new(key, nonce + ciphertext, hashlib.sha256).digest()
    payload = base64.urlsafe_b64encode(nonce + tag + ciphertext).decode("ascii")
    return f"{ENC_PREFIX}{payload}"


def decrypt_secret(stored: str | None, home: Path) -> str | None:
    """Decrypt an ``enc:v1:`` secret, or return legacy plaintext as-is."""
    if stored is None:
        return None
    if not stored.startswith(ENC_PREFIX):
        return stored
    raw = base64.urlsafe_b64decode(stored[len(ENC_PREFIX) :].encode("ascii"))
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
