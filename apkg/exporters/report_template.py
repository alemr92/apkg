"""Editable report templates (EXP-04): title, cover and section selection.

A template is plain data (JSON-serializable dict) resolved by name:

* ``default``   — the historic full report (every section, standard cover).
* ``executive`` — cover + executive summary + score/smells/insights/risks.
* ``minimal``   — cover + executive summary + entities only.

Templates may be supplied inline (API request) or loaded from a JSON file
named by ``APKG_REPORT_TEMPLATE`` / an explicit path. Unknown section
names, unknown report types and malformed templates fail loudly
(``ValueError``) instead of silently dropping content: a template that
asks for a section APKG cannot render must not produce a shorter report
pretending to be complete.

The template only *selects* existing sections and overrides cover copy;
it never invents data. ``title_override``/``subtitle_override`` replace
the cover title/subtitle text when provided.
"""

from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any

# Sections the onboarding/full ReportLab report can render, in order.
ONBOARDING_SECTIONS: tuple[str, ...] = (
    "cover",
    "toc",
    "executive_summary",
    "intro",
    "map",
    "methodology",
    "architecture_overview",
    "architecture",
    "score",
    "smells",
    "insights",
    "advanced_metrics",
    "flows",
    "charts",
    "communication",
    "entities",
    "entity_groups",
    "data_models",
    "exception_handling",
    "catalog",
    "data_flows",
    "configuration",
    "testing",
    "onboarding",
    "appendices",
    "conclusions",
    "glossary",
    "traceability",
    "risks",
    "next_steps",
    "cta",
    "legend",
)

DEFAULT_TEMPLATE_NAME = "default"

BUILTIN_TEMPLATES: dict[str, dict[str, Any]] = {
    "default": {
        "name": "default",
        "report_type": "onboarding",
        "sections": list(ONBOARDING_SECTIONS),
    },
    "executive": {
        "name": "executive",
        "report_type": "onboarding",
        "sections": [
            "cover",
            "toc",
            "executive_summary",
            "score",
            "smells",
            "insights",
            "risks",
            "next_steps",
            "conclusions",
        ],
    },
    "minimal": {
        "name": "minimal",
        "report_type": "onboarding",
        "sections": ["cover", "toc", "executive_summary", "entities", "entity_groups"],
    },
}


class ReportTemplateError(ValueError):
    """Raised for unknown templates/sections or malformed template data."""


def validate_template(raw: Any) -> dict[str, Any]:
    """Validate and normalize a template mapping. Raises on any problem."""
    if not isinstance(raw, dict):
        raise ReportTemplateError("template must be a JSON object")
    report_type = str(raw.get("report_type") or "onboarding")
    if report_type not in {"audit", "onboarding", "technical"}:
        raise ReportTemplateError(f"unknown report_type: {report_type!r}")
    sections_raw = raw.get("sections")
    if sections_raw is None:
        sections = list(ONBOARDING_SECTIONS)
    else:
        if not isinstance(sections_raw, list) or not all(
            isinstance(s, str) for s in sections_raw
        ):
            raise ReportTemplateError("sections must be a list of strings")
        unknown = [s for s in sections_raw if s not in ONBOARDING_SECTIONS]
        if unknown:
            raise ReportTemplateError(
                f"unknown sections: {unknown} (known: {', '.join(ONBOARDING_SECTIONS)})"
            )
        seen: set[str] = set()
        sections = []
        for s in sections_raw:
            if s not in seen:
                seen.add(s)
                sections.append(s)
    if not sections:
        raise ReportTemplateError("template must include at least one section")
    title = raw.get("title_override")
    subtitle = raw.get("subtitle_override")
    for label, value in (("title_override", title), ("subtitle_override", subtitle)):
        if value is not None and not isinstance(value, str):
            raise ReportTemplateError(f"{label} must be a string")
    return {
        "name": str(raw.get("name") or "custom"),
        "report_type": report_type,
        "sections": sections,
        "title_override": title,
        "subtitle_override": subtitle,
    }


def resolve_template(
    name_or_path: str | None = None,
    *,
    inline: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Resolve a template by inline data, env var, file path, or builtin name."""
    if inline is not None:
        return validate_template(inline)
    spec = (name_or_path or os.environ.get("APKG_REPORT_TEMPLATE") or DEFAULT_TEMPLATE_NAME).strip()
    if spec in BUILTIN_TEMPLATES:
        return validate_template(BUILTIN_TEMPLATES[spec])
    candidate = Path(spec).expanduser()
    if candidate.is_file():
        try:
            data = json.loads(candidate.read_text(encoding="utf-8"))
        except (OSError, json.JSONDecodeError) as exc:
            raise ReportTemplateError(f"cannot read template {spec!r}: {exc}") from exc
        return validate_template(data)
    known = ", ".join(sorted(BUILTIN_TEMPLATES))
    raise ReportTemplateError(
        f"unknown report template {spec!r} (builtin: {known}; or pass a JSON file path)"
    )


def filter_sections(requested: list[str]) -> list[str]:
    """Sections to render, always starting with the cover + TOC anchors."""
    ordered = [s for s in ONBOARDING_SECTIONS if s in requested]
    for anchor in ("cover", "toc"):
        if anchor not in ordered:
            ordered.insert(0, anchor)
    # De-duplicate while preserving canonical order.
    seen: set[str] = set()
    result: list[str] = []
    for section in ordered:
        if section not in seen:
            seen.add(section)
            result.append(section)
    return result
