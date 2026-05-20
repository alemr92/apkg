from __future__ import annotations

from dataclasses import dataclass
from typing import Any


def _md_table(headers: list[str], rows: list[list[str]]) -> str:
    head = "| " + " | ".join(headers) + " |"
    sep = "| " + " | ".join(["---"] * len(headers)) + " |"
    body = "\n".join("| " + " | ".join(r) + " |" for r in rows)
    return "\n".join([head, sep, body]).rstrip() + "\n"


@dataclass(frozen=True, slots=True)
class MarkdownExporter:
    def export(self, model: dict[str, Any]) -> str:
        lines: list[str] = []

        lines.append("# APKG Knowledge Model")
        lines.append("")

        # Summary (metadata header)
        metadata = model.get("metadata", {}) or {}
        lines.append("## Summary")
        lines.append("")
        lines.append(f"- schema_version: `{model.get('schema_version')}`")
        if metadata.get("generated_at"):
            lines.append(f"- generated_at: `{metadata.get('generated_at')}`")
        if metadata.get("apkg_version"):
            lines.append(f"- apkg_version: `{metadata.get('apkg_version')}`")
        lines.append("")

        # Entities
        entities = model.get("entities", {}) or {}
        lines.append("## Entities")
        lines.append("")

        def entity_table(title: str, items: list[dict[str, Any]]) -> None:
            lines.append(f"### {title}")
            lines.append("")
            if not items:
                lines.append("_None_")
                lines.append("")
                return
            rows = [
                [str(i.get("name", "")), str(i.get("file", "")), str(i.get("line", ""))] for i in items
            ]
            lines.append(_md_table(["Name", "File", "Line"], rows).rstrip())
            lines.append("")

        entity_table("Controllers", list(entities.get("controllers", []) or []))
        entity_table("Services", list(entities.get("services", []) or []))
        entity_table("Repositories", list(entities.get("repositories", []) or []))
        entity_table("DTOs", list(entities.get("dtos", []) or []))

        # Relations
        relations = model.get("relations", {}) or {}
        lines.append("## Relations")
        lines.append("")
        calls = list(relations.get("calls", []) or [])
        if not calls:
            lines.append("_None_")
            lines.append("")
        else:
            for c in calls:
                lines.append(f"- {c.get('from')} -> {c.get('to')}")
            lines.append("")

        # Endpoints
        lines.append("## Endpoints")
        lines.append("")
        endpoints = list(model.get("endpoints", []) or [])
        if not endpoints:
            lines.append("_None_")
            lines.append("")
        else:
            rows = [
                [str(e.get("method", "")), str(e.get("route", "")), str(e.get("controller", ""))]
                for e in endpoints
            ]
            lines.append(_md_table(["Method", "Route", "Controller"], rows).rstrip())
            lines.append("")

        return "\n".join(lines).rstrip() + "\n"
