"""
Component View - Component Diagram.

Muestra la arquitectura interna: controllers, services, repositories,
adapters e integraciones.
"""

from __future__ import annotations

from typing import Any

from apkg.architecture_views.base import (
    ViewType,
    ViewNode,
    ViewEdge,
    ArchitectureView,
    ViewGenerator,
    get_numeric_complexity,
    get_numeric_coupling,
)


class ComponentViewGenerator(ViewGenerator):
    def get_view_type(self) -> ViewType:
        return ViewType.COMPONENT

    def get_title(self) -> str:
        return "Component Diagram"

    def get_description(self) -> str:
        return "Arquitectura interna del sistema con todos los componentes y sus relaciones."

    def _build_methods(self, entity: dict[str, Any]) -> list[ViewNode]:
        methods = entity.get("methods")
        methods_list = methods if isinstance(methods, list) else []
        return [
            ViewNode(
                id=f"{entity.get('name', 'e')}-method-{i}",
                label=m.get("name", "method") if isinstance(m, dict) else str(m),
                type="method",
                technology="",
                tags=["method"],
                metrics={
                    "complexity": m.get("complexity", 0) if isinstance(m, dict) else 0,
                    "lines": m.get("LOC", 0) if isinstance(m, dict) else 0,
                },
            )
            for i, m in enumerate(methods_list[:10])
        ]

    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        nodes: list[ViewNode] = []
        edges: list[ViewEdge] = []

        entities = model.get("entities", {})

        for category, label, stereotype in [
            ("controllers", "Controllers", "controller"),
            ("services", "Services", "service"),
            ("repositories", "Repositories", "repository"),
            ("dtos", "DTOs / Models", "dto"),
        ]:
            items = entities.get(category, [])
            if not items:
                continue

            container = ViewNode(
                id=f"layer-{category}",
                label=label,
                type="layer",
                description=f"{len(items)} componentes",
                tags=["layer", category],
                children=[
                    ViewNode(
                        id=f"comp-{e.get('name', f'unknown-{i}')}",
                        label=e.get("name", f"Unknown_{i}"),
                        type=stereotype,
                        description=e.get("description", ""),
                        technology=e.get("stereotype", stereotype),
                        tags=[category],
                        children=self._build_methods(e),
                        metrics={
                            "complexity": get_numeric_complexity(e),
                            "coupling": get_numeric_coupling(e),
                            "methods": len(e.get("methods")) if isinstance(e.get("methods"), list) else 0,
                        },
                    )
                    for i, e in enumerate(items)
                ],
            )
            nodes.append(container)

        graph_model = model.get("graph", {})
        dependencies = graph_model.get("dependencies", [])

        dep_set: set[tuple[str, str]] = set()
        for dep in dependencies:
            src = dep.get("source", "")
            tgt = dep.get("target", "")
            if src and tgt:
                dep_set.add((src, tgt))

        existing_ids = {n.id for n in nodes}
        for src_id, tgt_id in dep_set:
            src_node = f"comp-{src_id}"
            tgt_node = f"comp-{tgt_id}"
            if src_node in existing_ids or tgt_node in existing_ids:
                edges.append(ViewEdge(
                    source=src_node if src_node in existing_ids else src_id,
                    target=tgt_node if tgt_node in existing_ids else tgt_id,
                    label="depends",
                    type="dependency",
                ))

        violations = model.get("architecture_analysis", {}).get("violations", [])
        for v in violations:
            src = v.get("source", "")
            tgt = v.get("target", "")
            if src and tgt:
                edges.append(ViewEdge(
                    source=f"comp-{src}",
                    target=f"comp-{tgt}",
                    label=v.get("type", "violation"),
                    type="violation",
                    properties={"severity": v.get("severity", "high")},
                ))

        return ArchitectureView(
            type=ViewType.COMPONENT,
            title=self.get_title(),
            description=self.get_description(),
            nodes=nodes,
            edges=edges,
            layout="hierarchical",
            properties={
                "total_entities": sum(
                    len(entities.get(cat, []))
                    for cat in ["controllers", "services", "repositories", "dtos"]
                ),
            },
        )
