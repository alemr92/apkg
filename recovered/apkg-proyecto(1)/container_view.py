"""
Container View - Container Diagram.

Muestra el despliegue lógico: APIs, microservicios, bases de datos,
workers y brokers.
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
)


class ContainerViewGenerator(ViewGenerator):
    def get_view_type(self) -> ViewType:
        return ViewType.CONTAINER

    def get_title(self) -> str:
        return "Container Diagram"

    def get_description(self) -> str:
        return "Despliegue lógico del sistema: APIs, servicios, bases de datos y colas."

    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        nodes: list[ViewNode] = []
        edges: list[ViewEdge] = []

        entities = model.get("entities", {})

        all_entities: list[dict[str, Any]] = []
        for cat in ["controllers", "services", "repositories", "dtos"]:
            all_entities.extend(entities.get(cat, []))

        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])
        dtos = entities.get("dtos", [])

        if controllers:
            nodes.append(ViewNode(
                id="container-api",
                label="API Gateway",
                type="container",
                description=f"Interfaz REST ({len(controllers)} endpoints)",
                technology="Spring Boot / REST",
                tags=["api", "spring"],
                children=[
                    ViewNode(
                        id=f"ctrl-{c.get('name', f'c{i}')}",
                        label=c.get("name", f"Controller {i}"),
                        type="api_endpoint",
                        technology="RestController",
                        tags=["controller"],
                        metrics={
                            "methods": len(c.get("methods")) if isinstance(c.get("methods"), list) else 0,
                            "complexity": get_numeric_complexity(c),
                        },
                    )
                    for i, c in enumerate(controllers)
                ],
            ))

        if services:
            nodes.append(ViewNode(
                id="container-services",
                label="Business Services",
                type="container",
                description=f"{len(services)} servicios de negocio",
                technology="Spring Services",
                tags=["service", "business"],
                children=[
                    ViewNode(
                        id=f"svc-{s.get('name', f's{i}')}",
                        label=s.get("name", f"Service {i}"),
                        type="service",
                        technology="@Service",
                        tags=["service"],
                        metrics={
                            "methods": len(s.get("methods")) if isinstance(s.get("methods"), list) else 0,
                            "complexity": get_numeric_complexity(s),
                        },
                    )
                    for i, s in enumerate(services)
                ],
            ))

        if repositories:
            nodes.append(ViewNode(
                id="container-data",
                label="Data Access Layer",
                type="container",
                description=f"{len(repositories)} repositorios",
                technology="Spring Data JPA",
                tags=["data", "persistence"],
                children=[
                    ViewNode(
                        id=f"repo-{r.get('name', f'r{i}')}",
                        label=r.get("name", f"Repository {i}"),
                        type="database",
                        technology="@Repository",
                        tags=["repository"],
                    )
                    for i, r in enumerate(repositories)
                ],
            ))

        container_ids = [n.id for n in nodes]
        for src_idx in range(1, len(container_ids)):
            edges.append(ViewEdge(
                source=container_ids[src_idx - 1],
                target=container_ids[src_idx],
                label="depends on",
                type="dependency",
            ))

        return ArchitectureView(
            type=ViewType.CONTAINER,
            title=self.get_title(),
            description=self.get_description(),
            nodes=nodes,
            edges=edges,
            layout="left_right",
            properties={
                "total_containers": len(nodes),
                "has_api": bool(controllers),
                "has_services": bool(services),
                "has_database": bool(repositories),
            },
        )
