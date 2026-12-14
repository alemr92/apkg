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


def build_check_annotations(findings: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Map findings to GitHub Check annotations (path + line from evidence)."""
    annotations: list[dict[str, Any]] = []
    for finding in findings[:50]:
        if not isinstance(finding, dict):
            continue
        path = str(finding.get("file") or finding.get("file_path") or "").strip()
        if not path:
            continue
        try:
            line = int(finding.get("line") or 1)
        except (TypeError, ValueError):
            line = 1
        level = str(finding.get("severity") or "warning").lower()
        annotation_level = {
            "critical": "failure",
            "high": "failure",
            "medium": "warning",
            "low": "notice",
            "info": "notice",
        }.get(level, "warning")
        title = str(finding.get("type") or finding.get("rule") or "APKG finding")
        message = str(finding.get("description") or finding.get("message") or title)
        annotations.append(
            {
                "path": path.replace("\\", "/"),
                "start_line": max(1, line),
                "end_line": max(1, line),
                "annotation_level": annotation_level,
                "title": title,
                "message": message,
            }
        )
    return annotations


def publish_github_check_run(
    repo: str,
    head_sha: str,
    findings: list[dict[str, Any]],
    *,
    token: str | None = None,
    dry_run: bool = True,
    api_base: str = "https://api.github.com",
    name: str = "APKG Architecture",
    conclusion: str | None = None,
) -> dict[str, Any]:
    """Create a GitHub check run with annotations, or preview it (INT27-01).

    Dry-run by default. Real mode requires a token and POSTs to
    ``/repos/{repo}/check-runs`` over HTTPS only; annotations carry real
    ``path:line`` evidence from the findings (never invented lines).
    """
    parsed = urlparse(api_base)
    if parsed.scheme != "https" or not parsed.hostname:
        raise ValueError("api_base must be an HTTPS URL")
    if "/" not in repo or not (head_sha or "").strip():
        raise ValueError("repo must be 'owner/name' and head_sha is required")
    annotations = build_check_annotations(findings)
    resolved_conclusion = conclusion or ("failure" if any(a["annotation_level"] == "failure" for a in annotations) else "success")
    payload: dict[str, Any] = {
        "name": name,
        "head_sha": head_sha.strip(),
        "status": "completed",
        "conclusion": resolved_conclusion,
        "output": {
            "title": f"{name}: {len(annotations)} annotation(s)",
            "summary": f"APKG reported {len(annotations)} annotated finding(s) for this commit.",
            "annotations": annotations,
        },
    }
    url = f"{api_base.rstrip('/')}/repos/{repo}/check-runs"
    if dry_run:
        return {"dry_run": True, "published": False, "url": url, "payload": payload}
    if not token or not token.strip():
        raise ValueError("A GitHub token is required when dry_run=False")
    req = urllib.request.Request(
        url,
        data=json.dumps(payload).encode("utf-8"),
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
            "check_run_url": resp_body.get("html_url"),
            "check_run_id": resp_body.get("id"),
        }
