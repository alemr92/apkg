"""Snapshot diff report exporter (EXP-10): Markdown + standalone HTML.

Turns the numeric ``compare_snapshots`` payload plus the finding-level
baseline diff into a human-deliverable document: score/metric deltas,
breaking API changes, new findings, and resolved counts. Everything shown
is either stored snapshot metadata or recomputed from the stored models —
no invented values, and legacy snapshots without stored models render an
explicit note instead of zeros pretending to be a diff.
"""

from __future__ import annotations

from dataclasses import dataclass
from html import escape
from typing import Any


def _fmt_delta(delta: dict[str, Any]) -> str:
    if not isinstance(delta, dict):
        return "—"
    trend = str(delta.get("trend") or "stable")
    arrow = {"up": "↑", "down": "↓", "stable": "→"}.get(trend, "→")
    return f"{delta.get('from')} → {delta.get('to')} ({arrow} {delta.get('delta')})"


@dataclass(frozen=True, slots=True)
class DiffReportExporter:
    """Render a snapshot comparison as Markdown or self-contained HTML."""

    def export_markdown(
        self,
        comparison: dict[str, Any],
        *,
        baseline_diff: dict[str, Any] | None = None,
        title: str = "Snapshot diff",
    ) -> str:
        lines: list[str] = [f"# {title}", ""]
        source = comparison.get("from") or {}
        target = comparison.get("to") or {}
        lines.append(
            f"**From:** `{source.get('id')}` ({source.get('analyzed_at')})  "
            f"**To:** `{target.get('id')}` ({target.get('analyzed_at')})"
        )
        lines.append("")

        lines.append("## Score and counts")
        lines.append("")
        lines.append("| Metric | Change |")
        lines.append("| --- | --- |")
        for key in (
            "score",
            "classes_count",
            "endpoints_count",
            "smells_count",
            "entities_count",
            "relations_count",
            "cycles_count",
            "hotspots_count",
        ):
            if key in comparison:
                lines.append(f"| {key} | {_fmt_delta(comparison[key])} |")
        lines.append("")

        dimensions = comparison.get("dimensions") or {}
        if dimensions:
            lines.append("## Dimensions")
            lines.append("")
            for name, delta in sorted(dimensions.items()):
                lines.append(f"- **{name}**: {_fmt_delta(delta)}")
            lines.append("")

        api_changes = comparison.get("api_changes")
        lines.append("## API changes")
        lines.append("")
        if api_changes is None:
            lines.append("_Not available: one or both snapshots predate stored full models._")
        elif api_changes.get("is_breaking"):
            lines.append(f"**Breaking changes: {api_changes.get('breaking_count', 0)}**")
            lines.append("")
            for item in api_changes.get("removed") or []:
                lines.append(f"- REMOVED `{item.get('method')} {item.get('route')}` ({item.get('controller')})")
            for item in api_changes.get("method_changed") or []:
                lines.append(f"- METHOD `{item.get('route')}` {item.get('from_method')} → {item.get('to_method')}")
        else:
            lines.append("No breaking API changes.")
            lines.append("")
            for item in api_changes.get("added") or []:
                lines.append(f"- ADDED `{item.get('method')} {item.get('route')}`")
            for item in api_changes.get("moved") or []:
                lines.append(f"- MOVED `{item.get('method')} {item.get('from_route')}` → `{item.get('to_route')}`")
        lines.append("")

        findings_diff = comparison.get("findings_diff")
        if findings_diff is not None:
            lines.append("## Findings changes")
            lines.append("")
            new_b = findings_diff.get("new") or {}
            resolved_b = findings_diff.get("resolved") or {}
            carried_b = findings_diff.get("carried") or {}
            lines.append(
                f"- **New: {new_b.get('count', 0)}** | "
                f"Resolved: {resolved_b.get('count', 0)} | "
                f"Carried: {carried_b.get('count', 0)}"
            )
            lines.append("")
            lines.append("### New findings by severity")
            lines.append("")
            lines.append(
                ", ".join(f"{sev}: {n}" for sev, n in sorted((new_b.get("by_severity") or {}).items())) or "none"
            )
            lines.append("")
            for finding in new_b.get("findings") or []:
                evidence = finding.get("evidence") or {}
                where = evidence.get("file_path") or finding.get("file_path") or ""
                lines.append(
                    f"- NEW [{finding.get('severity')}] {finding.get('rule_id')} "
                    f"— {finding.get('entity')} ({where}:{evidence.get('line') or finding.get('line') or ''})"
                )
            if new_b.get("findings"):
                lines.append("")
            lines.append("### Resolved findings by severity")
            lines.append("")
            lines.append(
                ", ".join(f"{sev}: {n}" for sev, n in sorted((resolved_b.get("by_severity") or {}).items())) or "none"
            )
            lines.append("")

        if baseline_diff is not None:
            lines.append("## Findings vs baseline")
            lines.append("")
            lines.append(
                f"- Baseline findings: {baseline_diff.get('baseline_count', 0)} | "
                f"Current: {baseline_diff.get('current_count', 0)} | "
                f"**New: {baseline_diff.get('new_count', 0)}** | "
                f"Carried: {baseline_diff.get('carried_count', 0)} | "
                f"Suppressed: {baseline_diff.get('suppressed_count', 0)}"
            )
            lines.append("")
            for finding in baseline_diff.get("new_findings") or []:
                evidence = finding.get("evidence") or {}
                where = evidence.get("file_path") or finding.get("file_path") or ""
                lines.append(
                    f"- NEW [{finding.get('severity')}] {finding.get('rule_id')} "
                    f"— {finding.get('entity')} ({where}:{evidence.get('line') or finding.get('line') or ''})"
                )
            lines.append("")

        return "\n".join(lines)

    def export_html(
        self,
        comparison: dict[str, Any],
        *,
        baseline_diff: dict[str, Any] | None = None,
        title: str = "Snapshot diff",
    ) -> str:
        markdown = self.export_markdown(comparison, baseline_diff=baseline_diff, title=title)
        # Intentionally simple, dependency-free rendering: preformatted with
        # escaped content (the Markdown above is the canonical text).
        body = escape(markdown)
        return (
            '<!doctype html>\n<html lang="en"><head><meta charset="utf-8">'
            f"<title>{escape(title)}</title>"
            "<style>body{font-family:system-ui,sans-serif;max-width:900px;margin:2rem auto;padding:0 1rem}"
            "pre{white-space:pre-wrap;background:#111827;color:#e5e7eb;padding:1rem;border-radius:8px}</style>"
            f"</head><body><pre>{body}</pre></body></html>\n"
        )
