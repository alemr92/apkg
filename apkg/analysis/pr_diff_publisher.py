"""Optional PR comment formatter and publisher with dry-run support (IN-05)."""
from __future__ import annotations

import json
import urllib.request
from typing import Any
from urllib.parse import urlparse


def format_pr_comment(
    diff_summary: dict[str, Any],
    gate_result: dict[str, Any] | None = None,
) -> str:
    """Build a deterministic Markdown PR comment from diff and quality-gate data."""
    score_delta = diff_summary.get("score_delta")
    new_smells = diff_summary.get("new_smells") or []
    fixed_smells = diff_summary.get("fixed_smells") or []

    lines = ["## APKG Architecture & Quality Summary", ""]
    if gate_result:
        passed = bool(gate_result.get("passed"))
        status = "PASSED" if passed else "FAILED"
        lines.append(f"- **Quality Gate:** {status}")
    if score_delta is not None:
        lines.append(f"- **Score delta:** {score_delta:+.2f}" if isinstance(score_delta, (int, float)) else f"- **Score delta:** {score_delta}")
    lines.append(f"- **New findings:** {len(new_smells)}")
    lines.append(f"- **Resolved findings:** {len(fixed_smells)}")

    if new_smells:
        lines.extend(["", "### Top new findings", ""])
        for item in new_smells[:10]:
            if isinstance(item, dict):
                lines.append(
                    f"- `[{str(item.get('severity', 'medium')).upper()}]` "
                    f"`{item.get('type', 'finding')}` in `{item.get('entity', '')}`"
                )
    return "\n".join(lines) + "\n"


def publish_pr_comment(
    repo: str,
    pr_number: int,
    body: str,
    *,
    token: str | None = None,
    dry_run: bool = True,
    api_base: str = "https://api.github.com",
) -> dict[str, Any]:
    """Publish a PR comment to GitHub or return a dry-run preview payload."""
    parsed = urlparse(api_base)
    if parsed.scheme != "https" or not parsed.hostname:
        raise ValueError("api_base must be an HTTPS URL")
    if "/" not in repo or pr_number <= 0:
        raise ValueError("repo must be 'owner/name' and pr_number > 0")

    url = f"{api_base.rstrip('/')}/repos/{repo}/issues/{pr_number}/comments"
    if dry_run:
        return {
            "dry_run": True,
            "published": False,
            "url": url,
            "body": body,
        }

    if not token or not token.strip():
        raise ValueError("A GitHub token is required when dry_run=False")

    req = urllib.request.Request(
        url,
        data=json.dumps({"body": body}).encode("utf-8"),
        method="POST",
        headers={
            "Authorization": f"Bearer {token.strip()}",
            "Accept": "application/vnd.github+json",
            "Content-Type": "application/json",
            "User-Agent": "apkg-pr-diff",
        },
    )
    with urllib.request.urlopen(req, timeout=15) as resp:
        resp_body = json.loads(resp.read().decode("utf-8"))
        return {
            "dry_run": False,
            "published": True,
            "status_code": resp.status,
            "comment_url": resp_body.get("html_url"),
        }
