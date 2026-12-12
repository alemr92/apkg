"""API routes for integrations settings and credentials validation."""

from __future__ import annotations

import os
import urllib.request
from urllib.parse import urlparse
from typing import Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from apkg.server.ssrf import validate_outbound_url
from apkg.workspace import WorkspaceManager
from apkg.workspace.audit import record_event
from apkg.workspace.database import get_connection

router = APIRouter(tags=["integrations"])
_manager = WorkspaceManager()


class SaveIntegrationRequest(BaseModel):
    name: str  # e.g. "GitHub", "Slack", "Jira"
    token: str
    url: str | None = None
    email: str | None = None


def _validate_github(token: str) -> bool:
    """Validate GitHub token by querying the user profile API (SEC-05 guarded)."""
    if not validate_outbound_url("https://api.github.com/user"):
        return False
    req = urllib.request.Request(
        "https://api.github.com/user",
        headers={"Authorization": f"token {token}", "User-Agent": "APKG-Platform-Governance-Kit"},
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            return response.status == 200
    except Exception:
        # Mock tokens are only accepted when explicitly enabled for tests/dev.
        allow_mock = os.environ.get("APKG_ALLOW_MOCK_INTEGRATIONS") == "1"
        return allow_mock and token.startswith("apkg_mock_")


def _validate_slack(webhook_url: str) -> bool:
    """Validate the Slack webhook host without sending a test message (SEC-05)."""
    if not validate_outbound_url(webhook_url):
        return False
    if webhook_url.startswith("https://hooks.slack.com/"):
        return True
    allow_mock = os.environ.get("APKG_ALLOW_MOCK_INTEGRATIONS") == "1"
    return allow_mock and webhook_url.startswith("https://mock-hooks.slack.com/")


def _validate_jira(url: str, email: str, token: str) -> bool:
    """Validate Jira credential shape + outbound URL safety (SEC-05).

    Credentials are only stored; APKG does not sync with Jira yet. The URL
    must still pass the SSRF guard (HTTPS, public host, no embedded
    credentials) so a saved endpoint can never point at internal services.
    """
    if not validate_outbound_url(url):
        return False
    return len(token) > 5 and "@" in email


@router.get("/settings/integrations")
def get_integrations() -> dict[str, Any]:
    """Get status of all configured integrations."""
    integrations = ["GitHub", "Jira", "Slack"]
    status_list = []

    for name in integrations:
        key_prefix = name.lower()
        token = _manager.get_credential(f"{key_prefix}_token")
        connected = token is not None

        # Mask the token for security
        masked_token = None
        if token:
            masked_token = token[:6] + "********" + token[-4:] if len(token) > 10 else "********"

        status_list.append(
            {
                "name": name,
                "connected": connected,
                "token": masked_token,
                "url": _manager.get_credential(f"{key_prefix}_url"),
                "email": _manager.get_credential(f"{key_prefix}_email"),
                "sync_supported": name == "GitHub",
                "status_note": (
                    "Token stored locally for PR diff workflows."
                    if name == "GitHub"
                    else "Credentials stored locally; external sync is not enabled."
                ),
            }
        )

    return {"integrations": status_list}


@router.post("/settings/integrations")
def save_integration(body: SaveIntegrationRequest) -> dict[str, Any]:
    """Validate credentials and persist integration settings."""
    name_key = body.name.lower()
    valid = False

    # 1. Validate based on integration type
    if body.name == "GitHub":
        valid = _validate_github(body.token)
    elif body.name == "Slack":
        valid = _validate_slack(body.token)  # token is webhook url in Slack case
    elif body.name == "Jira":
        if body.url and body.email:
            valid = _validate_jira(body.url, body.email, body.token)
        else:
            raise HTTPException(status_code=400, detail="Jira url and email are required")
    else:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported integration: {body.name}",
        )

    if not valid:
        raise HTTPException(status_code=400, detail=f"Verification failed: Invalid credentials for {body.name}")

    # 2. Save to SQLite securely
    _manager.set_credential(f"{name_key}_token", body.token)
    if body.url:
        _manager.set_credential(f"{name_key}_url", body.url)
    if body.email:
        _manager.set_credential(f"{name_key}_email", body.email)

    record_event("integration.saved", detail=body.name, home=_manager.home)
    return {"status": "success", "message": f"Successfully connected to {body.name}", "connected": True}


@router.delete("/settings/integrations/{name}")
def delete_integration(name: str) -> dict[str, Any]:
    """Disconnect and clear credentials for an integration."""
    name_key = name.lower()
    # Delete from DB by overriding with None or removing
    with get_connection(_manager.db_path) as conn:
        conn.execute("DELETE FROM credentials WHERE key LIKE ?", (f"{name_key}_%",))

    record_event("integration.deleted", detail=name, home=_manager.home)
    return {"status": "success", "message": f"Successfully disconnected from {name}", "connected": False}
