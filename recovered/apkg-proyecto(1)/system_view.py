"""
System View - System Context Diagram.

Muestra el ecosistema completo: sistemas internos, sistemas externos
y las relaciones entre ellos.
"""

from __future__ import annotations

from typing import Any

from apkg.architecture_views.base import (
    ViewType,
    ViewNode,
    ViewEdge,
    ArchitectureView,
    ViewGenerator,
)


class SystemViewGenerator(ViewGenerator):
    def get_view_type(self) -> ViewType:
        return ViewType.SYSTEM

    def get_title(self) -> str:
        return "System Context"

    def get_description(self) -> str:
        return "Ecosistema del sistema: actores internos, externos y sus relaciones."

    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        nodes: list[ViewNode] = []
        edges: list[ViewEdge] = []

        metadata = model.get("metadata", {})
        project_name = model.get("project_name", metadata.get("project_name", "System"))
        entities = model.get("entities", {})

        system = ViewNode(
            id="system",
            label=project_name,
            type="system",
            description="Sistema analizado",
            technology="Spring Boot / Java",
            tags=["internal", "system"],
        )
        nodes.append(system)

        internal_systems: list[ViewNode] = []
        for category, label, tech in [
            ("controllers", "API Layer", "REST Controllers"),
            ("services", "Business Services", "Spring Services"),
            ("repositories", "Data Layer", "JPA Repositories"),
        ]:
            items = entities.get(category, [])
            if items:
                internal_systems.append(ViewNode(
                    id=f"internal-{category}",
                    label=label,
                    description=f"{len(items)} componentes",
                    technology=tech,
                    type="internal_system",
                    tags=["internal"],
                ))

        for s in internal_systems:
            nodes.append(s)
            edges.append(ViewEdge(
                source="system",
                target=s.id,
                label="contains",
                type="composition",
            ))

        for i, s in enumerate(internal_systems):
            if i > 0:
                edges.append(ViewEdge(
                    source=internal_systems[i - 1].id,
                    target=s.id,
                    label="depends on",
                    type="dependency",
                ))

        analysis = model.get("architecture_analysis", {})
        smell_data = analysis.get("smells", {})
        all_smells = (
            smell_data.get("detected", [])
            or smell_data.get("smells", [])
            or []
        )

        return ArchitectureView(
            type=ViewType.SYSTEM,
            title=self.get_title(),
            description=self.get_description(),
            nodes=nodes,
            edges=edges,
            layout="hierarchical",
            properties={
                "total_smells": len(all_smells),
                "layers": len(internal_systems),
            },
        )
