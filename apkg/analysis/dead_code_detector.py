"""Dead / Unreferenced Symbol Detector (AN-09).

Explicit entry points (AN-13) come from ``apkg.toml`` / ``APKG_ENTRY_POINTS``
(see :mod:`apkg.analysis.entry_points`) and take precedence over the built-in
stereotype/name heuristics: a symbol the project declares as an entry point
is never reported dead, however unreachable it looks in the graph.
"""

from __future__ import annotations

from typing import Any

from .entry_points import is_entry_point

_ENTRYPOINT_STEREOTYPES = {"controller", "entrypoint", "cli", "test"}


def _qualified_name(cls: dict[str, Any]) -> str | None:
    for key in ("qualified_name", "fully_qualified_name", "fqcn"):
        value = cls.get(key)
        if value:
            return str(value)
    package = cls.get("package")
    name = str(cls.get("name") or "")
    if package and name:
        return f"{package}.{name}"
    return None


def detect_dead_code(
    model: dict[str, Any],
    *,
    entry_points: tuple[str, ...] = (),
) -> list[dict[str, Any]]:
    """Identify unreferenced classes/services in an APKG model with confidence & reason.

    ``entry_points`` are explicit patterns (AN-13); matching symbols are
    treated as roots and excluded from findings even when the graph shows
    no incoming references.
    """
    entities = model.get("entities") or {}
    all_classes: list[dict[str, Any]] = []
    for bucket in ("services", "repositories", "dtos", "classes", "components"):
        items = entities.get(bucket)
        if isinstance(items, list):
            all_classes.extend(e for e in items if isinstance(e, dict))

    if not all_classes:
        univ = (model.get("universal") or {}).get("classes")
        if isinstance(univ, list):
            all_classes.extend(e for e in univ if isinstance(e, dict))

    # Collect all referenced target names from edges and entity dependencies
    referenced: set[str] = set()
    for bucket in ("controllers", "services", "repositories", "dtos", "classes", "components"):
        for item in entities.get(bucket) or []:
            if not isinstance(item, dict):
                continue
            for dep in item.get("dependencies") or []:
                referenced.add(str(dep))
            if item.get("extends"):
                referenced.add(str(item["extends"]))

    graph_edges = ((model.get("architecture_analysis") or {}).get("graph") or {}).get("edges") or []
    for edge in graph_edges:
        if isinstance(edge, dict):
            target = edge.get("target") or edge.get("to")
            if target:
                referenced.add(str(target))

    findings: list[dict[str, Any]] = []
    for cls in all_classes:
        name = str(cls.get("name") or "")
        if not name:
            continue
        if is_entry_point(name, _qualified_name(cls), entry_points):
            continue
        stereotype = str(cls.get("stereotype") or cls.get("kind") or "").lower()
        if stereotype in _ENTRYPOINT_STEREOTYPES or name.endswith(("Controller", "Application", "Main", "Test")):
            continue
        if name not in referenced:
            span = cls.get("source_span") or {}
            line = span.get("start_line") if isinstance(span, dict) else cls.get("line")
            findings.append(
                {
                    "symbol": name,
                    "kind": stereotype or "class",
                    "file": cls.get("file_path") or cls.get("file"),
                    "line": line,
                    "confidence": "medium",
                    "reason": "Sin referencias entrantes en dependencias ni aristas del grafo",
                }
            )
    return findings
