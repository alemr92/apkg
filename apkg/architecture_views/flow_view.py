"""
Flow View - Sequence Diagrams automáticos.

Detecta y genera diagramas de secuencia para flujos relevantes:
login, checkout, creación de órdenes, pagos, etc.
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


class FlowViewGenerator(ViewGenerator):
    def get_view_type(self) -> ViewType:
        return ViewType.FLOW

    def get_title(self) -> str:
        return "Flow Diagrams"

    def get_description(self) -> str:
        return "Diagramas de secuencia automáticos para flujos clave del sistema."

    def _detect_flows(self, model: dict[str, Any]) -> list[dict[str, Any]]:
        entities = model.get("entities", {})
        flows: list[dict[str, Any]] = []

        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])

        for ctrl in controllers:
            ctrl_name = ctrl.get("name", "")
            if not ctrl_name:
                continue
            ctrl_methods = ctrl.get("methods")
            methods = ctrl_methods if isinstance(ctrl_methods, list) else []
            for method in methods:
                method_name = method if isinstance(method, str) else (method.get("name", "") if isinstance(method, dict) else "")
                if not method_name:
                    continue

                flow_steps: list[dict[str, str]] = [
                    {"from": ctrl_name, "to": ctrl_name, "action": method_name, "type": "request"},
                ]

                http_method = "GET"
                if any(v in method_name.lower() for v in ["create", "post", "save", "add"]):
                    http_method = "POST"
                elif any(v in method_name.lower() for v in ["update", "put", "patch"]):
                    http_method = "PUT"
                elif any(v in method_name.lower() for v in ["delete", "remove"]):
                    http_method = "DELETE"

                domain = ctrl_name.replace("Controller", "").replace("Resource", "")
                ctrl_deps = ctrl.get("dependencies", []) or []
                
                related_service = None
                for dep in ctrl_deps:
                    dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                    for svc in services:
                        svc_name = svc.get("name", "")
                        if svc_name == dep_name:
                            related_service = svc_name
                            break
                    if related_service:
                        break

                if not related_service:
                    for svc in services:
                        svc_name = svc.get("name", "")
                        if domain and domain.lower() in svc_name.lower():
                            related_service = svc_name
                            break

                if related_service:
                    flow_steps.append({
                        "from": ctrl_name,
                        "to": related_service,
                        "action": f"delegate {method_name}",
                        "type": "service_call",
                    })

                    svc_entity = None
                    for svc in services:
                        if svc.get("name") == related_service:
                            svc_entity = svc
                            break
                    
                    svc_deps = svc_entity.get("dependencies", []) or [] if svc_entity else []
                    related_repo = None
                    for dep in svc_deps:
                        dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                        for repo in repositories:
                            repo_name = repo.get("name", "")
                            if repo_name == dep_name:
                                related_repo = repo_name
                                break
                        if related_repo:
                            break

                    if not related_repo:
                        for repo in repositories:
                            repo_name = repo.get("name", "")
                            if domain and domain.lower() in repo_name.lower():
                                related_repo = repo_name
                                break

                    if related_repo:
                        flow_steps.append({
                            "from": related_service,
                            "to": related_repo,
                            "action": f"persist data",
                            "type": "db_call",
                        })
                else:
                    # Direct controller -> repository flow (if any)
                    related_repo = None
                    for dep in ctrl_deps:
                        dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                        for repo in repositories:
                            repo_name = repo.get("name", "")
                            if repo_name == dep_name:
                                related_repo = repo_name
                                break
                        if related_repo:
                            break
                    
                    if related_repo:
                        flow_steps.append({
                            "from": ctrl_name,
                            "to": related_repo,
                            "action": "access database",
                            "type": "db_call",
                        })

                if len(flow_steps) >= 1:
                    flows.append({
                        "name": f"{http_method} {ctrl_name}.{method_name}",
                        "steps": flow_steps,
                        "http_method": http_method,
                        "controller": ctrl_name,
                        "endpoint": f"/api/{domain.lower()}" if domain else "/api",
                    })

        return flows

    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        nodes: list[ViewNode] = []
        edges: list[ViewEdge] = []

        flows = self._detect_flows(model)

        seen_participants: set[str] = set()
        for flow in flows:
            for step in flow.get("steps", []):
                from_p = step.get("from", "")
                to_p = step.get("to", "")
                if from_p:
                    seen_participants.add(from_p)
                if to_p:
                    seen_participants.add(to_p)

        for participant in sorted(seen_participants):
            nodes.append(ViewNode(
                id=f"participant-{participant}",
                label=participant,
                type="participant",
                tags=["participant"],
            ))

        for flow in flows[:10]:
            flow_name = flow.get("name", "Unknown Flow")
            steps = flow.get("steps", [])

            flow_node = ViewNode(
                id=f"flow-{flow_name.lower().replace(' ', '-').replace('.', '-')}",
                label=flow_name,
                type="flow",
                description=f"HTTP {flow.get('http_method', 'GET')}",
                tags=["flow", flow.get("http_method", "GET").lower()],
                properties={"endpoint": flow.get("endpoint", "")},
            )
            nodes.insert(0, flow_node)

            for step in steps:
                src = step.get("from", "")
                tgt = step.get("to", "")
                action = step.get("action", "calls")
                if src and tgt:
                    edges.append(ViewEdge(
                        source=f"participant-{src}",
                        target=f"participant-{tgt}",
                        label=action,
                        type=step.get("type", "call"),
                        properties={"flow": flow_name, "step": action},
                    ))

        return ArchitectureView(
            type=ViewType.FLOW,
            title=self.get_title(),
            description=self.get_description(),
            nodes=nodes,
            edges=edges,
            layout="sequence",
            properties={
                "total_flows": len(flows),
                "flow_names": [f.get("name", "") for f in flows],
                "total_participants": len(seen_participants),
            },
        )
