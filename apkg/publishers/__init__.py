"""Outbound report publishers (EXP-09): GitHub + Confluence, dry-run first.

Same contract as the PR-comment publisher (``analysis.pr_diff_publisher``):
``dry_run=True`` (default) builds and returns the exact request payload
without any network call; publishing requires an explicit token and an
HTTPS base URL that passes the SSRF guard. Nothing is posted implicitly.
"""
from __future__ import annotations

import base64
import json
import urllib.error
import urllib.request
from typing import Any

from apkg.server.ssrf import validate_outbound_url


def _request_json(method: str, url: str, payload: dict[str, Any], headers: dict[str, str]) -> dict[str, Any]:
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8") if payload else None,
        method=method,
        headers=headers,
    )
    with urllib.request.urlopen(req, timeout=20) as resp:  # nosec B310 - validated URL
        raw = resp.read().decode("utf-8", "replace")
        return json.loads(raw) if raw else {}


def _require_token(token: str | None, provider: str) -> str:
    if not token or not token.strip():
        raise ValueError(f"A {provider} token is required when dry_run=False")
    return token.strip()


def _require_safe_base(api_base: str, *, allowed_suffixes: tuple[str, ...]) -> str:
    base = (api_base or "").strip().rstrip("/")
    if not validate_outbound_url(base, allowed_host_suffixes=allowed_suffixes):
        raise ValueError(
            f"api_base must be an HTTPS URL on an allowed host: {api_base!r}"
        )
    return base


# ─── GitHub ──────────────────────────────────────────────────────────────


def publish_github_release(
    repo: str,
    *,
    tag: str,
    name: str,
    body: str,
    token: str | None = None,
    dry_run: bool = True,
    api_base: str = "https://api.github.com",
    upload_base: str = "https://uploads.github.com",
) -> dict[str, Any]:
    """Create a GitHub release (optionally attaching files afterwards)."""
    if "/" not in repo or not tag.strip():
        raise ValueError("repo must be 'owner/name' and tag must be non-empty")
    base = _require_safe_base(api_base, allowed_suffixes=("github.com",))
    uploads = _require_safe_base(upload_base, allowed_suffixes=("github.com",))
    url = f"{base}/repos/{repo}/releases"
    payload = {"tag_name": tag.strip(), "name": name, "body": body, "draft": False}
    if dry_run:
        return {"dry_run": True, "published": False, "provider": "github", "url": url, "payload": payload}
    token_value = _require_token(token, "GitHub")
    result = _request_json(
        "POST",
        url,
        payload,
        {
            "Authorization": f"Bearer {token_value}",
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json",
            "User-Agent": "apkg-publisher",
        },
    )
    return {"dry_run": False, "published": True, "provider": "github", "url": url, "release": result, "upload_base": uploads}


def publish_github_asset(
    repo: str,
    release_id: int | str,
    filename: str,
    content: bytes,
    *,
    token: str | None = None,
    dry_run: bool = True,
    upload_base: str = "https://uploads.github.com",
) -> dict[str, Any]:
    """Upload one asset to an existing GitHub release."""
    if "/" not in repo or not filename.strip():
        raise ValueError("repo must be 'owner/name' and filename must be non-empty")
    uploads = _require_safe_base(upload_base, allowed_suffixes=("github.com",))
    url = f"{uploads}/repos/{repo}/releases/{release_id}/assets?name={filename.strip()}"
    if dry_run:
        return {
            "dry_run": True,
            "published": False,
            "provider": "github-asset",
            "url": url,
            "size_bytes": len(content),
            "filename": filename.strip(),
        }
    token_value = _require_token(token, "GitHub")
    req = urllib.request.Request(
        url,
        data=content,
        method="POST",
        headers={
            "Authorization": f"Bearer {token_value}",
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/octet-stream",
            "Content-Length": str(len(content)),
            "User-Agent": "apkg-publisher",
        },
    )
    with urllib.request.urlopen(req, timeout=60) as resp:  # nosec B310 - validated URL
        raw = resp.read().decode("utf-8", "replace")
        result = json.loads(raw) if raw else {}
    return {"dry_run": False, "published": True, "provider": "github-asset", "url": url, "asset": result}


# ─── Confluence ──────────────────────────────────────────────────────────


def publish_confluence_page(
    base_url: str,
    *,
    space_key: str,
    title: str,
    body_storage_format: str,
    token: str | None = None,
    email: str | None = None,
    dry_run: bool = True,
) -> dict[str, Any]:
    """Create/update a Confluence page from Storage Format XHTML.

    With an email+token pair the Authorization header uses HTTP Basic
    (``email:token`` base64), as Atlassian Cloud requires; a lone token
    is sent as Bearer.
    """
    if not space_key.strip() or not title.strip():
        raise ValueError("space_key and title must be non-empty")
    base = _require_safe_base(base_url, allowed_suffixes=("atlassian.net", "atlassian.com"))
    url = f"{base}/wiki/rest/api/content"
    payload = {
        "type": "page",
        "title": title.strip(),
        "space": {"key": space_key.strip()},
        "body": {"storage": {"value": body_storage_format, "representation": "storage"}},
    }
    if dry_run:
        return {"dry_run": True, "published": False, "provider": "confluence", "url": url, "payload": payload}
    token_value = _require_token(token, "Confluence")
    headers = {
        "Accept": "application/json",
        "Content-Type": "application/json",
        "User-Agent": "apkg-publisher",
    }
    if email and email.strip():
        basic = base64.b64encode(f"{email.strip()}:{token_value}".encode("utf-8")).decode("ascii")
        headers["Authorization"] = f"Basic {basic}"
    else:
        headers["Authorization"] = f"Bearer {token_value}"
    result = _request_json("POST", url, payload, headers)
    return {"dry_run": False, "published": True, "provider": "confluence", "url": url, "page": result}


__all__ = [
    "publish_confluence_page",
    "publish_github_asset",
    "publish_github_release",
]
