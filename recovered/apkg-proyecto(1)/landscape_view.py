"""
Landscape View - System Landscape Diagram.

Muestra el sistema completo en una sola página: frontend, backend,
bases de datos, APIs externas, brokers y servicios cloud.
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


class LandscapeViewGenerator(ViewGenerator):
    def get_view_type(self) -> ViewType:
        return ViewType.LANDSCAPE

    def get_title(self) -> str:
        return "System Landscape"

    def get_description(self) -> str:
        return (
            "Vista general del sistema completo: componentes, "
            "dependencias externas e infraestructura."
        )

    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        nodes: list[ViewNode] = []
        edges: list[ViewEdge] = []

        entities = model.get("entities", {})
        summary = model.get("summary", {})
        metadata = model.get("metadata", {})

        project_name = model.get("project_name", metadata.get("project_name", "Unknown"))

        system = ViewNode(
            id="system",
            label=project_name,
            type="system",
            description=summary.get("description", "Sistema analizado"),
            technology=summary.get("tech_stack", "Spring Boot / Java"),
            tags=["internal", "system"],
            properties={"analysis_version": metadata.get("version", "")},
        )
        nodes.append(system)

        subsystem_map: dict[str, ViewNode] = {}
        for category in ["controllers", "services", "repositories", "dtos"]:
            items = entities.get(category, [])
            if not items:
                continue
            label_map = {
                "controllers": "Controllers (API Layer)",
                "services": "Services (Business Logic)",
                "repositories": "Repositories (Data Access)",
                "dtos": "DTOs / Models",
            }
            sub = ViewNode(
                id=f"subsystem-{category}",
                label=label_map.get(category, category),
                type="subsystem",
                description=f"{len(items)} {category}",
                tags=["internal", category],
                children=[
                    ViewNode(
                        id=f"entity-{e.get('name', f'unknown-{i}')}",
                        label=e.get("name", "Unknown"),
                        type="entity",
                        description=e.get("description", ""),
                        technology=e.get("stereotype", "class"),
                        tags=[category],
                        metrics={
                            "complexity": get_numeric_complexity(e),
                            "coupling": get_numeric_coupling(e),
                        },
                    )
                    for i, e in enumerate(items)
                ],
            )
            nodes.append(sub)
            subsystem_map[category] = sub
            edges.append(ViewEdge(
                source=system.id,
                target=sub.id,
                label=f"contains {len(items)}",
                type="composition",
            ))

        if entities.get("dependencies"):
            dep_section = ViewNode(
                id="external-deps",
                label="External Dependencies",
                type="external",
                description="APIs externas y servicios cloud",
                tags=["external"],
            )
            nodes.append(dep_section)
            edges.append(ViewEdge(
                source=system.id,
                target=dep_section.id,
                label="integrates with",
                type="relation",
            ))

        return ArchitectureView(
            type=ViewType.LANDSCAPE,
            title=self.get_title(),
            description=self.get_description(),
            nodes=nodes,
            edges=edges,
            layout="hierarchical",
            properties={"project_name": project_name},
        )
