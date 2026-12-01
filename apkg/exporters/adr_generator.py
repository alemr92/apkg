"""Automatic Architecture Decision Record (ADR) drafter from snapshot diffs."""

from __future__ import annotations

from datetime import date
from typing import Any


def _entity_names(model: dict[str, Any], bucket: str) -> set[str]:
    items = (model.get("entities") or {}).get(bucket) or []
    return {str(e.get("name")) for e in items if isinstance(e, dict) and e.get("name")}


def _cycle_count(model: dict[str, Any]) -> int:
    graph = (model.get("architecture_analysis") or {}).get("graph") or {}
    return int(graph.get("num_cycles") or graph.get("cycle_count") or 0)


def generate_adr_from_diff(
    base_model: dict[str, Any],
    head_model: dict[str, Any],
    *,
    title: str | None = None,
    adr_number: int = 1,
) -> str:
    """Draft a Markdown ADR summarizing structural changes between two snapshots."""
    base_services = _entity_names(base_model, "services")
    head_services = _entity_names(head_model, "services")
    added_services = sorted(head_services - base_services)
    removed_services = sorted(base_services - head_services)

    base_controllers = _entity_names(base_model, "controllers")
    head_controllers = _entity_names(head_model, "controllers")
    added_controllers = sorted(head_controllers - base_controllers)

    base_cycles = _cycle_count(base_model)
    head_cycles = _cycle_count(head_model)
    cycle_delta = head_cycles - base_cycles

    resolved_title = title or (
        f"Evolución estructural: +{len(added_services)} servicios / {cycle_delta:+d} ciclos"
    )
    today = date.today().isoformat()

    changes: list[str] = []
    if added_services:
        changes.append(f"- **Servicios añadidos ({len(added_services)}):** {', '.join(f'`{s}`' for s in added_services)}")
    if removed_services:
        changes.append(f"- **Servicios retirados ({len(removed_services)}):** {', '.join(f'`{s}`' for s in removed_services)}")
    if added_controllers:
        changes.append(f"- **Controladores añadidos ({len(added_controllers)}):** {', '.join(f'`{c}`' for c in added_controllers)}")
    changes.append(f"- **Ciclos de dependencia:** {base_cycles} → {head_cycles} ({cycle_delta:+d})")

    consequences = []
    if cycle_delta > 0:
        consequences.append("- ⚠️ Se introdujeron nuevos ciclos; revisar inversión de dependencias (DIP).")
    elif cycle_delta < 0:
        consequences.append("- ✅ Se redujeron ciclos de dependencia, mejorando la modularidad.")
    else:
        consequences.append("- ✅ Sin nuevos ciclos introducidos en la topología.")

    return "\n".join(
        [
            f"# ADR-{adr_number:03d}: {resolved_title}",
            "",
            f"- **Fecha:** {today}",
            "- **Estado:** Propuesto (borrador automático APKG)",
            "",
            "## Contexto",
            "Comparación estructural automática entre el snapshot base y el snapshot actual.",
            "",
            "## Cambios detectados",
            *changes,
            "",
            "## Consecuencias",
            *consequences,
            "",
        ]
    )
