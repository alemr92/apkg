"""Short-lived, single-use tickets for WebSocket authentication.

The master bearer token must not travel in a URL query string, where it ends up
in proxy/access logs. Clients exchange it for a ticket over the authenticated
HTTP API and use that ticket once for the upgrade request.
"""
from __future__ import annotations

import secrets
import time
from threading import Lock

DEFAULT_TTL_SECONDS = 30.0

_tickets: dict[str, tuple[float, str]] = {}
_lock = Lock()


def _prune(now: float) -> None:
    expired = [token for token, (expires, _) in _tickets.items() if expires < now]
    for token in expired:
        _tickets.pop(token, None)


def issue_ticket(project_id: str, ttl: float = DEFAULT_TTL_SECONDS) -> str:
    """Create a single-use ticket bound to one project."""
    token = secrets.token_urlsafe(32)
    now = time.monotonic()
    with _lock:
        _prune(now)
        _tickets[token] = (now + ttl, project_id)
    return token


def consume_ticket(token: str, project_id: str) -> bool:
    """Validate and revoke a ticket. Returns False for unknown/expired/mismatched."""
    if not token:
        return False
    with _lock:
        entry = _tickets.pop(token, None)
    if entry is None:
        return False
    expires, bound_project = entry
    if expires < time.monotonic():
        return False
    return secrets.compare_digest(bound_project, project_id)
