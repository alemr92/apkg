"""API routes for integrations settings and credentials validation."""

from __future__ import annotations

import json
import os
import urllib.error
import urllib.request
from urllib.parse import urlparse
from typing import Any
from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field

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


def send_slack_message(webhook_url: str, text: str) -> dict[str, Any]:
    """POST one message to a Slack incoming webhook (INT27-03).

    SSRF-guarded exactly like credential validation: HTTPS only, public
    host, Slack host pin. Returns a small receipt dict; raises
    ``ValueError`` for a refused URL and ``RuntimeError`` (with the HTTP
    status when known) when Slack rejects the delivery. Never logs the
    webhook URL — it is a credential.
    """
    if not text or not text.strip():
        raise ValueError("Slack message text must not be empty")
    if not _validate_slack(webhook_url):
        raise ValueError("Slack webhook URL refused by SSRF policy")
    body = json.dumps({"text": text.strip()}).encode("utf-8")
    req = urllib.request.Request(
        webhook_url,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=10) as response:
            status = int(getattr(response, "status", 200) or 200)
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"Slack webhook returned HTTP {exc.code}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Slack webhook unreachable: {exc.reason}") from exc
    if status >= 400:
        raise RuntimeError(f"Slack webhook returned HTTP {status}")
    return {"delivered": True, "status": status}


def _validate_jira(url: str, email: str, token: str) -> bool:
    """Validate Jira credential shape + outbound URL safety (SEC-05).

    The URL must pass the SSRF guard (HTTPS, public host, no embedded
    credentials) so a saved endpoint can never point at internal services.
    Issue creation itself lives in :func:`create_jira_issue`.
    """
    if not validate_outbound_url(url):
        return False
    return len(token) > 5 and "@" in email


def create_jira_issue(
    *,
    base_url: str,
    email: str,
    token: str,
    project_key: str,
    summary: str,
    description: str,
    issue_type: str = "Task",
) -> dict[str, Any]:
    """Create one Jira issue via REST API v3 (INT27-04).

    SSRF-guarded (SEC-05), Basic auth ``email:token`` in the Authorization
    header only (never in the URL). Returns the created issue key/url.
    Raises ``ValueError`` for refused input/URL and ``RuntimeError``
    (with HTTP status) when Jira rejects the creation.
    """
    import base64

    if not project_key or not project_key.strip():
        raise ValueError("Jira project key must not be empty")
    if not summary or not summary.strip():
        raise ValueError("Jira issue summary must not be empty")
    base = (base_url or "").rstrip("/")
    if not validate_outbound_url(f"{base}/rest/api/3/issue"):
        raise ValueError("Jira URL refused by SSRF policy")
    payload = {
        "fields": {
            "project": {"key": project_key.strip()},
            "summary": summary.strip(),
            "description": {
                "type": "doc",
                "version": 1,
                "content": [
                    {
                        "type": "paragraph",
                        "content": [{"type": "text", "text": (description or "").strip()}],
                    }
                ],
            },
            "issuetype": {"name": issue_type.strip() or "Task"},
        }
    }
    auth = base64.b64encode(f"{email}:{token}".encode("utf-8")).decode("ascii")
    req = urllib.request.Request(
        f"{base}/rest/api/3/issue",
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Accept": "application/json",
            "Authorization": f"Basic {auth}",
        },
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=15) as response:
            status = int(getattr(response, "status", 201) or 201)
            raw = response.read() if hasattr(response, "read") else b"{}"
            data = json.loads(raw.decode("utf-8") or "{}")
    except urllib.error.HTTPError as exc:
        raise RuntimeError(f"Jira returned HTTP {exc.code}") from exc
    except urllib.error.URLError as exc:
        raise RuntimeError(f"Jira unreachable: {exc.reason}") from exc
    if status >= 400:
        raise RuntimeError(f"Jira returned HTTP {status}")
    key = str(data.get("key") or "")
    return {
        "created": True,
        "status": status,
        "key": key,
        "url": f"{base}/browse/{key}" if key else base,
    }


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
                "sync_supported": name in {"GitHub", "Jira", "Slack"},
                "status_note": (
                    "Token stored locally for PR diff workflows."
                    if name == "GitHub"
                    else "Webhook stored locally; messages are sent via POST /settings/integrations/slack/notify."
                    if name == "Slack"
                    else "Issues are created via POST /settings/integrations/jira/issues (dry-run by default)."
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


class SlackNotifyRequest(BaseModel):
    text: str = Field(min_length=1, max_length=4000)
    dry_run: bool = True


@router.post("/settings/integrations/slack/notify")
def slack_notify(body: SlackNotifyRequest) -> dict[str, Any]:
    """Send (or preview) a message to the stored Slack webhook (INT27-03).

    Dry-run by default: returns the exact payload that would be posted
    without contacting Slack. With ``dry_run=false`` the message is really
    delivered through :func:`send_slack_message`.
    """
    webhook = _manager.get_credential("slack_token")
    if not webhook:
        raise HTTPException(
            status_code=400,
            detail="Slack is not configured: save a webhook under Settings first.",
        )
    if body.dry_run:
        return {
            "dry_run": True,
            "delivered": False,
            "payload": {"text": body.text.strip()},
        }
    try:
        receipt = send_slack_message(webhook, body.text)
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    record_event("integration.slack_notified", detail="slack", home=_manager.home)
    return {"dry_run": False, "delivered": True, "status": receipt["status"]}


class JiraIssueRequest(BaseModel):
    project_key: str = Field(min_length=1, max_length=32)
    summary: str = Field(min_length=1, max_length=255)
    description: str = Field(default="", max_length=10000)
    issue_type: str = "Task"
    dry_run: bool = True


@router.post("/settings/integrations/jira/issues")
def jira_create_issue(body: JiraIssueRequest) -> dict[str, Any]:
    """Create (or preview) a Jira issue from a finding (INT27-04).

    Dry-run by default: returns the exact payload that would be posted
    without contacting Jira. With ``dry_run=false`` the issue is really
    created through :func:`create_jira_issue` using the stored vault
    credentials (url/email/token).
    """
    base_url = _manager.get_credential("jira_url")
    email = _manager.get_credential("jira_email")
    token = _manager.get_credential("jira_token")
    if not (base_url and email and token):
        raise HTTPException(
            status_code=400,
            detail="Jira is not configured: save url, email and token under Settings first.",
        )
    if body.dry_run:
        return {
            "dry_run": True,
            "created": False,
            "payload": {
                "fields": {
                    "project": {"key": body.project_key.strip()},
                    "summary": body.summary.strip(),
                    "issuetype": {"name": body.issue_type.strip() or "Task"},
                }
            },
        }
    try:
        receipt = create_jira_issue(
            base_url=base_url,
            email=email,
            token=token,
            project_key=body.project_key,
            summary=body.summary,
            description=body.description,
            issue_type=body.issue_type,
        )
    except ValueError as exc:
        raise HTTPException(status_code=400, detail=str(exc)) from exc
    except RuntimeError as exc:
        raise HTTPException(status_code=502, detail=str(exc)) from exc
    record_event("integration.jira_issue_created", detail=body.project_key, home=_manager.home)
    return {"dry_run": False, **receipt}


@router.delete("/settings/integrations/{name}")
def delete_integration(name: str) -> dict[str, Any]:
    """Disconnect and clear credentials for an integration."""
    name_key = name.lower()
    # Delete from DB by overriding with None or removing
    with get_connection(_manager.db_path) as conn:
        conn.execute("DELETE FROM credentials WHERE key LIKE ?", (f"{name_key}_%",))

    record_event("integration.deleted", detail=name, home=_manager.home)
    return {"status": "success", "message": f"Successfully disconnected from {name}", "connected": False}
