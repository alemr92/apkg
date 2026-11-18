"""
Architecture Export Engine - Exporta vistas arquitectónicas a
Mermaid, PlantUML, SVG y PNG.
"""

from __future__ import annotations

from typing import Any

from apkg.architecture_views.base import ArchitectureView, ViewType


class ViewExportEngine:
    """
    Exporta ArchitectureView a múltiples formatos de diagrama.
    """

    def to_mermaid(self, view: ArchitectureView) -> str:
        method = getattr(self, f"_mermaid_{view.type.value}", None)
        if method:
            return method(view)
        return self._mermaid_generic(view)

    def to_plantuml(self, view: ArchitectureView) -> str:
        method = getattr(self, f"_plantuml_{view.type.value}", None)
        if method:
            return method(view)
        return self._plantuml_generic(view)

    # ─── Mermaid renderers ───────────────────────────────

    def _mermaid_header(self, view: ArchitectureView) -> str:
        direction = "LR" if view.layout == "left_right" else "TB"
        return f"graph {direction}\n"

    def _mermaid_node(self, node_id: str, label: str, node_type: str) -> str:
        escaped_label = label.replace('"', "'")
        style_map = {
            "system": f'{node_id}["{escaped_label}"]',
            "subsystem": f'{node_id}["{escaped_label}"]',
            "container": f'{node_id}["{escaped_label}"]',
            "layer": f'subgraph {node_id}["{escaped_label}"]',
            "external": f'{node_id}["{escaped_label}"]',
            "bounded_context": f'subgraph {node_id}["{escaped_label}"]',
            "flow": f'{node_id}["{escaped_label}"]',
        }
        return style_map.get(node_type, f'{node_id}["{escaped_label}"]')

    def _mermaid_generic(self, view: ArchitectureView) -> str:
        lines = [self._mermaid_header(view)]
        for node in view.nodes:
            if node.type in ("layer", "bounded_context"):
                lines.append(f"    subgraph {node.id}[\"{node.label}\"]")
                for child in node.children:
                    lines.append(f"        {self._mermaid_node(child.id, child.label, child.type)}")
                lines.append("    end")
            else:
                lines.append(f"    {self._mermaid_node(node.id, node.label, node.type)}")
            if node.description:
                lines.append(f"    %% {node.id}: {node.description}")
        for edge in view.edges:
            style = "x-->" if edge.type == "cycle" else "-->"
            label = f"|{edge.label}|" if edge.label else ""
            lines.append(f"    {edge.source} {style}{label} {edge.target}")
        return "\n".join(lines)

    def _mermaid_sequence(self, view: ArchitectureView) -> str:
        def sanitize(name: str) -> str:
            return "".join(c if c.isalnum() else "_" for c in name)

        lines = ["sequenceDiagram"]
        participants: set[str] = set()
        for edge in view.edges:
            for node_name in (edge.source, edge.target):
                if node_name not in participants:
                    sanitized = sanitize(node_name)
                    lines.append(f'    participant {sanitized} as "{node_name}"')
                    participants.add(node_name)
        for edge in view.edges:
            arrow = "->>+" if edge.type == "request" else "->>"
            src = sanitize(edge.source)
            tgt = sanitize(edge.target)
            lines.append(f"    {src}{arrow}{tgt}: {edge.label or 'calls'}")
        return "\n".join(lines)

    def _mermaid_landscape(self, view: ArchitectureView) -> str:
        return self._mermaid_generic(view)

    def _mermaid_system(self, view: ArchitectureView) -> str:
        return self._mermaid_generic(view)

    def _mermaid_container(self, view: ArchitectureView) -> str:
        return self._mermaid_generic(view)

    def _mermaid_component(self, view: ArchitectureView) -> str:
        return self._mermaid_generic(view)

    def _mermaid_dependency(self, view: ArchitectureView) -> str:
        return self._mermaid_generic(view)

    def _mermaid_context(self, view: ArchitectureView) -> str:
        return self._mermaid_generic(view)

    def _mermaid_flow(self, view: ArchitectureView) -> str:
        return self._mermaid_sequence(view)

    # ─── PlantUML renderers ──────────────────────────────

    def _plantuml_header(self, view: ArchitectureView) -> str:
        direction = "left to right direction" if view.layout == "left_right" else "top to bottom direction"
        return f"@startuml\n{direction}\n"

    def _plantuml_generic(self, view: ArchitectureView) -> str:
        lines = [self._plantuml_header(view), "skinparam packageStyle rectangle", ""]
        for node in view.nodes:
            if node.type in ("layer", "bounded_context"):
                lines.append(f"package \"{node.label}\" as {node.id} {{")
                for child in node.children:
                    lines.append(f"    component \"{child.label}\" as {child.id}")
                lines.append("}")
            elif node.type == "system":
                lines.append(f"rectangle \"{node.label}\" as {node.id}")
            else:
                lines.append(f"component \"{node.label}\" as {node.id}")
        lines.append("")
        for edge in view.edges:
            arrow = "[#red]" if edge.type == "cycle" else ""
            label = f" : {edge.label}" if edge.label else ""
            lines.append(f"{edge.source} -{arrow}-> {edge.target}{label}")
        lines.append("@enduml")
        return "\n".join(lines)

    def _plantuml_sequence(self, view: ArchitectureView) -> str:
        lines = ["@startuml", "autonumber", ""]
        participants: set[str] = set()
        for edge in view.edges:
            if edge.source not in participants:
                lines.append(f"participant \"{edge.source}\" as {edge.source}")
                participants.add(edge.source)
            if edge.target not in participants:
                lines.append(f"participant \"{edge.target}\" as {edge.target}")
                participants.add(edge.target)
        lines.append("")
        for edge in view.edges:
            arrow = "->" if edge.type == "request" else "->>"
            lines.append(f"{edge.source}{arrow}{edge.target}: {edge.label or 'calls'}")
        lines.append("@enduml")
        return "\n".join(lines)

    def _plantuml_landscape(self, view: ArchitectureView) -> str:
        return self._plantuml_generic(view)

    def _plantuml_system(self, view: ArchitectureView) -> str:
        return self._plantuml_generic(view)

    def _plantuml_container(self, view: ArchitectureView) -> str:
        return self._plantuml_generic(view)

    def _plantuml_component(self, view: ArchitectureView) -> str:
        return self._plantuml_generic(view)

    def _plantuml_dependency(self, view: ArchitectureView) -> str:
        return self._plantuml_generic(view)

    def _plantuml_context(self, view: ArchitectureView) -> str:
        return self._plantuml_generic(view)

    def _plantuml_flow(self, view: ArchitectureView) -> str:
        return self._plantuml_sequence(view)

    def export_all(self, view: ArchitectureView) -> dict[str, str]:
        return {
            "mermaid": self.to_mermaid(view),
            "plantuml": self.to_plantuml(view),
        }
