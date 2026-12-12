"""Idempotency-Key support for expensive POSTs (API-07).

Contract: send ``Idempotency-Key: <client-chosen-value>`` on a POST. The
first request executes; a retry with the same key **and the same payload
fingerprint** returns the original response (same job/same file) instead
of executing twice. Reusing the key with a *different* payload is a 409 —
the client must pick a new key. Keys are scoped per (endpoint, project,
key) and expire with the job/report they produced, so no unbounded store
is needed: job-backed endpoints resolve through the worker queue, and
file-backed exports through the report-history records.

This module is the pure fingerprint/scope logic; routes wire it.
"""

from __future__ import annotations

import hashlib
import json
from typing import Any


def fingerprint_payload(payload: Any) -> str:
    """Stable SHA-256 of a JSON-serializable payload (order-insensitive)."""
    canonical = json.dumps(payload, sort_keys=True, ensure_ascii=False, default=str)
    return hashlib.sha256(canonical.encode("utf-8")).hexdigest()[:32]


def normalize_key(raw: str | None) -> str | None:
    """Trim/validate an Idempotency-Key header value; None when absent."""
    if raw is None:
        return None
    key = str(raw).strip()
    if not key:
        return None
    if len(key) > 255:
        raise ValueError("Idempotency-Key exceeds 255 characters")
    return key


def job_params_for_idempotency(
    endpoint: str,
    project_id: str,
    key: str | None,
    payload: Any,
) -> dict[str, Any]:
    """Params fragment stored on the job so retries can be matched."""
    if not key:
        return {}
    return {
        "idempotency_key": key,
        "idempotency_endpoint": endpoint,
        "idempotency_fingerprint": fingerprint_payload(payload),
    }
