"""
Context View - Bounded Context Diagram.

Muestra los bounded contexts detectados, sus relaciones y acoplamientos.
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


class ContextViewGenerator(ViewGenerator):
    def get_view_type(self) -> ViewType:
        return ViewType.CONTEXT

    def get_title(self) -> str:
        return "Bounded Contexts"

    def get_description(self) -> str:
        return "Contextos delimitados detectados, relaciones y acoplamientos entre dominios."

    def _detect_contexts(self, model: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
        entities = model.get("entities", {})

        name_to_entity: dict[str, dict[str, Any]] = {}
        for cat in ["controllers", "services", "repositories", "dtos"]:
            for e in entities.get(cat, []):
                name = e.get("name", "")
                if name:
                    e_copy = dict(e)
                    e_copy["_category"] = cat
                    name_to_entity[name] = e_copy

        contexts: dict[str, list[dict[str, Any]]] = {}

        domain_prefixes: dict[str, str] = {
            "Product": "Catalog",
            "Order": "Orders",
            "Payment": "Payments",
            "User": "Identity",
            "Auth": "Identity",
            "Cart": "Cart",
            "Inventory": "Inventory",
            "Review": "Reviews",
            "Notification": "Notifications",
            "Report": "Reports",
            "Search": "Search",
        }

        for ent in name_to_entity.values():
            name = ent.get("name", "")
            assigned = False
            for prefix, context_name in domain_prefixes.items():
                if name.startswith(prefix):
                    if context_name not in contexts:
                        contexts[context_name] = []
                    contexts[context_name].append(ent)
                    assigned = True
                    break
            if not assigned:
                context_name = "Shared Kernel"
                if context_name not in contexts:
                    contexts[context_name] = []
                contexts[context_name].append(ent)

        return contexts

    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        nodes: list[ViewNode] = []
        edges: list[ViewEdge] = []

        contexts = self._detect_contexts(model)

        context_names = sorted(contexts.keys())
        for ctx_name in context_names:
            members = contexts[ctx_name]
            coupling_sum = sum(
                get_numeric_coupling(m) for m in members
            )
            complexity_sum = sum(
                get_numeric_complexity(m) for m in members
            )

            nodes.append(ViewNode(
                id=f"context-{ctx_name.lower().replace(' ', '-')}",
                label=ctx_name,
                type="bounded_context",
                description=f"{len(members)} componentes",
                tags=["context"],
                children=[
                    ViewNode(
                        id=f"ctx-{ctx_name.lower().replace(' ', '-')}-{m.get('name', f'unknown-{i}')}",
                        label=m.get("name", "Unknown"),
                        type=m.get("_category", "component"),
                        tags=[m.get("_category", "")],
                        metrics={
                            "coupling": get_numeric_coupling(m),
                            "complexity": get_numeric_complexity(m),
                        },
                    )
                    for i, m in enumerate(members)
                ],
                metrics={
                    "total_members": len(members),
                    "total_coupling": coupling_sum,
                    "total_complexity": complexity_sum,
                },
            ))

        name_to_entity: dict[str, dict[str, Any]] = {}
        for cat in ["controllers", "services", "repositories", "dtos"]:
            for e in model.get("entities", {}).get(cat, []):
                if e.get("name"):
                    e_copy = dict(e)
                    e_copy["_category"] = cat
                    name_to_entity[e["name"]] = e_copy

        for ctx_name in context_names:
            members = contexts[ctx_name]
            for m in members:
                deps = m.get("dependencies", [])
                if isinstance(deps, list):
                    for dep in deps:
                        dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                        if dep_name and dep_name in name_to_entity:
                            target_ctx = None
                            for c_name, c_members in contexts.items():
                                if any(mem.get("name") == dep_name for mem in c_members):
                                    target_ctx = c_name
                                    break
                            if target_ctx and target_ctx != ctx_name:
                                edges.append(ViewEdge(
                                    source=f"context-{ctx_name.lower().replace(' ', '-')}",
                                    target=f"context-{target_ctx.lower().replace(' ', '-')}",
                                    label=f"{m.get('name')} -> {dep_name}",
                                    type="context_relation",
                                ))

        return ArchitectureView(
            type=ViewType.CONTEXT,
            title=self.get_title(),
            description=self.get_description(),
            nodes=nodes,
            edges=edges,
            layout="grid",
            properties={
                "total_contexts": len(contexts),
                "context_names": context_names,
            },
        )
