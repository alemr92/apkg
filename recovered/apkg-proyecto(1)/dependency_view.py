"""
Dependency View - Dependency Graph enriquecido.

Muestra dependencias críticas, ciclos, hotspots y riesgos
de la estructura real del sistema.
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


class DependencyViewGenerator(ViewGenerator):
    def get_view_type(self) -> ViewType:
        return ViewType.DEPENDENCY

    def get_title(self) -> str:
        return "Dependency Graph"

    def get_description(self) -> str:
        return (
            "Grafo de dependencias enriquecido: ciclos, hotspots, "
            "acoplamiento y riesgos estructurales."
        )

    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        nodes: list[ViewNode] = []
        edges: list[ViewEdge] = []

        entities = model.get("entities", {})
        all_entities: list[dict[str, Any]] = []
        for category in ["controllers", "services", "repositories", "dtos"]:
            for e in entities.get(category, []):
                e_copy = dict(e)
                e_copy["_category"] = category
                all_entities.append(e_copy)

        for ent in all_entities:
            name = ent.get("name", "Unknown")
            coupling = get_numeric_coupling(ent)
            complexity = get_numeric_complexity(ent)
            cat = ent.get("_category", "unknown")

            risk_score = (coupling * 0.4) + (complexity * 0.3)
            deps = ent.get("dependencies", [])
            if isinstance(deps, list):
                risk_score += len(deps) * 0.3

            risk_level = "low"
            if risk_score > 20:
                risk_level = "critical"
            elif risk_score > 12:
                risk_level = "high"
            elif risk_score > 6:
                risk_level = "medium"

            nodes.append(ViewNode(
                id=f"dep-{name}",
                label=name,
                type="component",
                description=ent.get("description", ""),
                technology=cat,
                tags=[cat, risk_level],
                properties={
                    "category": cat,
                    "risk_level": risk_level,
                    "risk_score": round(risk_score, 1),
                },
                metrics={
                    "coupling": coupling,
                    "complexity": complexity,
                    "dependencies": len(deps) if isinstance(deps, list) else 0,
                },
            ))

        for ent in all_entities:
            name = ent.get("name", "")
            deps = ent.get("dependencies", [])
            if isinstance(deps, list):
                for dep in deps:
                    dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                    if dep_name:
                        edges.append(ViewEdge(
                            source=f"dep-{name}",
                            target=f"dep-{dep_name}",
                            label="depends",
                            type="dependency",
                        ))

        graph_analysis = model.get("graph", {})
        cycles = graph_analysis.get("cycles", model.get("architecture_analysis", {}).get("cycles", []))
        for cycle in cycles if isinstance(cycles, list) else []:
            if isinstance(cycle, list) and len(cycle) >= 2:
                for i in range(len(cycle)):
                    src = cycle[i]
                    tgt = cycle[(i + 1) % len(cycle)]
                    edges.append(ViewEdge(
                        source=f"dep-{src}",
                        target=f"dep-{tgt}",
                        label="cycle",
                        type="cycle",
                        properties={"severity": "critical"},
                    ))

        hotspots = graph_analysis.get("hotspots", [])
        for hs in hotspots if isinstance(hotspots, list) else []:
            name = hs.get("name", "") if isinstance(hs, dict) else ""
            if name:
                for node in nodes:
                    if node.id == f"dep-{name}":
                        node.tags.append("hotspot")
                        node.properties["is_hotspot"] = True
                        break

        return ArchitectureView(
            type=ViewType.DEPENDENCY,
            title=self.get_title(),
            description=self.get_description(),
            nodes=nodes,
            edges=edges,
            layout="force_directed",
            properties={
                "total_nodes": len(nodes),
                "total_edges": len(edges),
                "cycle_count": len(cycles) if isinstance(cycles, list) else 0,
                "hotspot_count": len(hotspots) if isinstance(hotspots, list) else 0,
            },
        )
