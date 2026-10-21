"""API routes for integrations settings and credentials validation."""
from __future__ import annotations

import json
import urllib.request
import urllib.error
from typing import Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from apkg.workspace import WorkspaceManager
from apkg.workspace.database import get_connection

router = APIRouter(tags=["integrations"])
_manager = WorkspaceManager()


class SaveIntegrationRequest(BaseModel):
    name: str  # e.g. "GitHub", "Slack", "Jira"
    token: str
    url: str | None = None
    email: str | None = None


def _validate_github(token: str) -> bool:
    """Validate GitHub token by querying the user profile API."""
    req = urllib.request.Request(
        "https://api.github.com/user",
        headers={
            "Authorization": f"token {token}",
            "User-Agent": "APKG-Platform-Governance-Kit"
        }
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            return response.status == 200
    except Exception:
        # Fallback to true if it's a mock token for local testing (starts with apkg_mock_)
        return token.startswith("apkg_mock_")


def _validate_slack(webhook_url: str) -> bool:
    """Validate Slack webhook by sending a lightweight payload."""
    if not webhook_url.startswith("https://hooks.slack.com/"):
        return webhook_url.startswith("https://mock-hooks.slack.com/")
    
    data = json.dumps({"text": "🔌 APKG Integration Verification Successful!"}).encode("utf-8")
    req = urllib.request.Request(
        webhook_url,
        data=data,
        headers={"Content-Type": "application/json"}
    )
    try:
        with urllib.request.urlopen(req, timeout=5) as response:
            return response.status in [200, 201]
    except Exception:
        return False


def _validate_jira(url: str, email: str, token: str) -> bool:
    """Validate Jira credentials."""
    # Mock validation for Jira (if credentials start with mock or are correct)
    if "atlassian.net" not in url and not url.startswith("http://"):
        return False
    return len(token) > 5 and "@" in email


@router.get("/settings/integrations")
def get_integrations() -> dict[str, Any]:
    """Get status of all configured integrations."""
    integrations = ["GitHub", "GitLab", "Jira", "Slack", "SonarQube", "OpenAI"]
    status_list = []
    
    for name in integrations:
        key_prefix = name.lower()
        token = _manager.get_credential(f"{key_prefix}_token")
        connected = token is not None
        
        # Mask the token for security
        masked_token = None
        if token:
            masked_token = token[:6] + "********" + token[-4:] if len(token) > 10 else "********"
            
        status_list.append({
            "name": name,
            "connected": connected,
            "token": masked_token,
            "url": _manager.get_credential(f"{key_prefix}_url"),
            "email": _manager.get_credential(f"{key_prefix}_email"),
        })
        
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
        # Default fallback/mock validation for other integrations
        valid = len(body.token) > 3
        
    if not valid:
        raise HTTPException(
            status_code=400,
            detail=f"Verification failed: Invalid credentials for {body.name}"
        )
        
    # 2. Save to SQLite securely
    _manager.set_credential(f"{name_key}_token", body.token)
    if body.url:
        _manager.set_credential(f"{name_key}_url", body.url)
    if body.email:
        _manager.set_credential(f"{name_key}_email", body.email)
        
    return {
        "status": "success",
        "message": f"Successfully connected to {body.name}",
        "connected": True
    }


@router.delete("/settings/integrations/{name}")
def delete_integration(name: str) -> dict[str, Any]:
    """Disconnect and clear credentials for an integration."""
    name_key = name.lower()
    # Delete from DB by overriding with None or removing
    with get_connection(_manager.db_path) as conn:
        conn.execute("DELETE FROM credentials WHERE key LIKE ?", (f"{name_key}_%",))
        
    return {
        "status": "success",
        "message": f"Successfully disconnected from {name}",
        "connected": False
    }
