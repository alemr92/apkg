"""Semantic snapshot diff (WS-04): findings grouped by change, type, severity.

Numeric deltas (score, counts) say *how much* changed; this says *what*:
which findings appeared (new), disappeared (resolved) or persisted
(carried), grouped by severity, rule and detector source. Keyed by the
deterministic ``finding_id`` (MODEL-03/AN-14), so every detector — smells,
secrets, leaks, architecture rules, temporal coupling… — participates
identically and a merely re-scored finding stays *carried*.
"""

from __future__ import annotations

from collections import Counter
from typing import Any

_SEVERITY_ORDER = {"critical": 0, "high": 1, "medium": 2, "low": 3, "info": 4}


def _by_id(findings: list[dict[str, Any]]) -> dict[str, dict[str, Any]]:
    return {str(f.get("finding_id")): f for f in findings if f.get("finding_id")}


def _group_counts(findings: list[dict[str, Any]], key: str) -> dict[str, int]:
    counter = Counter(str(f.get(key) or "unknown") for f in findings)
    return dict(sorted(counter.items()))


def semantic_diff(
    before_findings: list[dict[str, Any]],
    after_findings: list[dict[str, Any]],
) -> dict[str, Any]:
    """Classify findings between two models as new / resolved / carried.

    Returns counts plus per-severity, per-rule and per-source groupings for
    each bucket, and the finding lists themselves (bounded by the caller).
    """
    before = _by_id(before_findings)
    after = _by_id(after_findings)

    new_ids = sorted(set(after) - set(before))
    resolved_ids = sorted(set(before) - set(after))
    carried_ids = sorted(set(before) & set(after))

    def bucket(ids: list[str], source: dict[str, dict[str, Any]]) -> dict[str, Any]:
        items = [source[i] for i in ids]
        return {
            "count": len(items),
            "by_severity": _group_counts(items, "severity"),
            "by_rule": _group_counts(items, "rule_id"),
            "by_source": _group_counts(items, "source"),
            "findings": items,
        }

    def severity_rank(item: dict[str, Any]) -> tuple[int, str]:
        return (_SEVERITY_ORDER.get(str(item.get("severity") or "info").lower(), 5), str(item.get("finding_id") or ""))

    new_items = sorted((after[i] for i in new_ids), key=severity_rank)
    resolved_items = sorted((before[i] for i in resolved_ids), key=severity_rank)
    carried_items = sorted((after[i] for i in carried_ids), key=severity_rank)

    def grouped(items: list[dict[str, Any]]) -> dict[str, Any]:
        return {
            "by_severity": _group_counts(items, "severity"),
            "by_rule": _group_counts(items, "rule_id"),
            "by_source": _group_counts(items, "source"),
        }

    return {
        "available": True,
        "before_count": len(before),
        "after_count": len(after),
        "new": {"count": len(new_items), **grouped(new_items), "findings": new_items},
        "resolved": {
            "count": len(resolved_items),
            **grouped(resolved_items),
            "findings": resolved_items,
        },
        "carried": {
            "count": len(carried_items),
            **grouped(carried_items),
            "findings": carried_items,
        },
    }
