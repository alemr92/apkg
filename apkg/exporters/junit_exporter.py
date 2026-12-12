"""JUnit XML exporter for CI quality gates (EXP-07).

Maps every normalized finding to a failing ``<testcase>`` so generic CI
runners (Jenkins, GitLab, GitHub Actions test reporters) surface APKG
findings without a bespoke integration: one testsuite per source category,
one testcase per finding, ``<failure>`` for high/critical severity and
``<error>`` otherwise. Output is deterministic (same model → same bytes)
and carries the unified provenance (rule_id/source/evidence/finding_id)
in the failure text and properties.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any
from xml.sax.saxutils import escape, quoteattr

from .findings import collect_model_findings

_FAILURE_SEVERITIES = {"critical", "high"}


def _clean(value: Any) -> str:
    return str(value or "").replace("\x00", "�").strip()


@dataclass(frozen=True, slots=True)
class JUnitExporter:
    """Export findings as a JUnit ``<testsuites>`` document."""

    def export(self, model: dict[str, Any]) -> str:
        findings = collect_model_findings(model)
        by_source: dict[str, list[dict[str, Any]]] = {}
        for finding in findings:
            by_source.setdefault(str(finding.get("source") or "finding"), []).append(finding)

        suites_xml: list[str] = []
        total_tests = 0
        total_failures = 0
        total_errors = 0
        for source in sorted(by_source):
            items = by_source[source]
            failures = sum(1 for f in items if str(f.get("severity") or "").lower() in _FAILURE_SEVERITIES)
            errors = len(items) - failures
            total_tests += len(items)
            total_failures += failures
            total_errors += errors

            cases: list[str] = []
            for finding in items:
                rule_id = _clean(finding.get("rule_id") or finding.get("type"))
                entity = _clean(finding.get("entity")) or "unknown"
                file_path = _clean(finding.get("file_path") or finding.get("file"))
                line = finding.get("line")
                classname = f"apkg.{source}.{rule_id}"
                name = f"{entity} ({file_path}:{line})" if file_path else entity
                description = _clean(finding.get("description") or finding.get("message"))
                finding_id = _clean(finding.get("finding_id"))
                confidence = _clean(finding.get("confidence"))
                severity = _clean(finding.get("severity") or "medium")
                detail_lines = [
                    description,
                    f"rule_id: {rule_id}",
                    f"source: {source}",
                    f"severity: {severity}",
                    f"confidence: {confidence or 'unknown'}",
                    f"finding_id: {finding_id}",
                    f"evidence: {file_path}:{line}" if file_path else "evidence: (none)",
                ]
                detail = "\n".join(detail_lines)
                tag = "failure" if severity.lower() in _FAILURE_SEVERITIES else "error"
                cases.append(
                    "    <testcase"
                    f" classname={quoteattr(classname)} name={quoteattr(name)}>"
                    f"<{tag} message={quoteattr(description or rule_id)}"
                    f' type="apkg.{rule_id}">{escape(detail)}</{tag}>'
                    "</testcase>"
                )
            suites_xml.append(
                f'  <testsuite name={quoteattr("apkg." + source)}'
                f' tests="{len(items)}" failures="{failures}" errors="{errors}" skipped="0">\n'
                + "\n".join(cases)
                + "\n  </testsuite>"
            )

        if not suites_xml:
            suites_xml.append('  <testsuite name="apkg" tests="0" failures="0" errors="0" skipped="0"/>')

        lines = [
            '<?xml version="1.0" encoding="UTF-8"?>',
            f'<testsuites tests="{total_tests}" failures="{total_failures}" errors="{total_errors}">',
            *suites_xml,
            "</testsuites>",
        ]
        return "\n".join(lines) + "\n"
