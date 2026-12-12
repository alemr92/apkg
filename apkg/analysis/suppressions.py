"""Finding suppressions with expiry + baseline diffing (AN-15/AN-16).

A suppression records that a finding is known and accepted, with a reason
and an optional expiry. Expired suppressions stop applying automatically —
accepted debt must be re-justified, never silently permanent.

Baseline diffing compares two models' normalized findings by the
deterministic ``finding_id`` (MODEL-03/AN-14): findings present now but
absent from the baseline model are *new*; the rest are *carried*. This is
pure set logic over already-normalized findings, so every detector
(smells, secrets, leaks, architecture rules…) participates identically.
"""

from __future__ import annotations

from datetime import datetime, timezone
from typing import Any, Iterable


def _now_iso(now: datetime | None = None) -> str:
    return (now or datetime.now(timezone.utc)).isoformat()


def _parse_dt(value: str | None) -> datetime | None:
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=timezone.utc)
    return parsed


def is_suppression_active(suppression: dict[str, Any], now: datetime | None = None) -> bool:
    """True when the suppression exists and has not expired."""
    expires_at = _parse_dt(suppression.get("expires_at"))
    if expires_at is None:
        return True
    current = now or datetime.now(timezone.utc)
    if current.tzinfo is None:
        current = current.replace(tzinfo=timezone.utc)
    return expires_at > current


def active_suppression_ids(suppressions: Iterable[dict[str, Any]], now: datetime | None = None) -> set[str]:
    return {str(s.get("finding_id")) for s in suppressions if s.get("finding_id") and is_suppression_active(s, now=now)}


def apply_suppressions(
    findings: list[dict[str, Any]],
    suppressions: Iterable[dict[str, Any]],
    *,
    now: datetime | None = None,
) -> tuple[list[dict[str, Any]], list[dict[str, Any]]]:
    """Partition findings into (visible, suppressed) by active suppressions."""
    active = {
        str(s.get("finding_id")): s for s in suppressions if s.get("finding_id") and is_suppression_active(s, now=now)
    }
    visible: list[dict[str, Any]] = []
    suppressed: list[dict[str, Any]] = []
    for finding in findings:
        finding_id = str(finding.get("finding_id") or "")
        record = active.get(finding_id)
        if record is not None:
            enriched = dict(finding)
            enriched["suppression"] = {
                "reason": record.get("reason") or "",
                "expires_at": record.get("expires_at"),
                "created_at": record.get("created_at"),
            }
            suppressed.append(enriched)
        else:
            visible.append(finding)
    return visible, suppressed


def diff_against_baseline(
    current_findings: list[dict[str, Any]],
    baseline_findings: list[dict[str, Any]],
) -> dict[str, Any]:
    """Classify current findings as new vs carried against a baseline model.

    Keyed by deterministic ``finding_id``; severity changes do not create a
    new identity (the id is content-derived from category/entity/rule/file/
    line), so a finding that merely got re-scored stays *carried*.
    """
    baseline_ids = {str(f.get("finding_id")) for f in baseline_findings if f.get("finding_id")}
    new_findings = [f for f in current_findings if str(f.get("finding_id") or "") not in baseline_ids]
    carried = [f for f in current_findings if str(f.get("finding_id") or "") in baseline_ids]
    return {
        "baseline_count": len(baseline_ids),
        "current_count": len(current_findings),
        "new_count": len(new_findings),
        "carried_count": len(carried),
        "new_findings": new_findings,
        "carried_findings": carried,
    }


def annotate_baseline(
    findings: list[dict[str, Any]],
    baseline_findings: list[dict[str, Any]],
) -> list[dict[str, Any]]:
    """Return copies tagged with ``is_new`` relative to the baseline."""
    baseline_ids = {str(f.get("finding_id")) for f in baseline_findings if f.get("finding_id")}
    annotated: list[dict[str, Any]] = []
    for finding in findings:
        enriched = dict(finding)
        enriched["is_new"] = str(finding.get("finding_id") or "") not in baseline_ids
        annotated.append(enriched)
    return annotated
