from __future__ import annotations

from dataclasses import dataclass
from typing import Any


def _node_id(name: str) -> str:
    return "".join(ch if ch.isalnum() else "_" for ch in name)


@dataclass(frozen=True, slots=True)
class MermaidExporter:
    def export(self, model: dict[str, Any]) -> str:
        lines: list[str] = ["graph LR", ""]

        relations = model.get("relations", {}) or {}
        calls = list(relations.get("calls", []) or [])

        if not calls:
            lines.append('  empty["No relationships detected"]')
        else:
            for rel in calls:
                src = str(rel.get("from", ""))
                dst = str(rel.get("to", ""))
                if not src or not dst:
                    continue
                lines.append(f'  {_node_id(src)}["{src}"] --> {_node_id(dst)}["{dst}"]')

        return "\n".join(lines).rstrip() + "\n"
