"""
Sequence Analyzer - Análisis y generación de diagramas de secuencia.

Genera diagramas de secuencia automáticos mostrando el flujo
de ejecución entre componentes.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class SequenceStep:
    """Paso en un diagrama de secuencia."""
    
    from_component: str
    to_component: str
    method_call: str
    order: int
    is_async: bool = False
    return_type: str | None = None
    
    def to_mermaid(self) -> str:
        """Convierte a sintaxis Mermaid."""
        arrow = "->>" if self.is_async else "->>"
        return_arrow = "-->>" if self.is_async else "-->"
        
        line = f"    {self.from_component}-{arrow}{self.to_component}: {self.method_call}"
        
        if self.return_type:
            line += f"\n    {self.to_component}-{return_arrow}{self.from_component}: {self.return_type}"
        
        return line


@dataclass
class SequenceDiagram:
    """Diagrama de secuencia completo."""
    
    title: str
    participants: list[str]
    steps: list[SequenceStep]
    notes: list[tuple[str, str]]  # (participant, note)
    
    def to_mermaid(self) -> str:
        """Convierte a diagrama Mermaid."""
        lines = [
            "sequenceDiagram",
            f"    title {self.title}"
        ]
        
        # Agregar participantes
        for participant in self.participants:
            lines.append(f"    participant {participant}")
        
        # Agregar steps
        for step in sorted(self.steps, key=lambda s: s.order):
            lines.append(step.to_mermaid())
        
        # Agregar notas
        for participant, note in self.notes:
            lines.append(f"    Note over {participant}: {note}")
        
        return "\n".join(lines)


class SequenceAnalyzer:
    """
    Analizador de secuencias.
    
    Genera diagramas de secuencia automáticos a partir del
    análisis de call graph y relaciones entre componentes.
    """
    
    @staticmethod
    def generate_endpoint_sequence(
        endpoint_data: dict[str, Any],
        call_graph: dict[str, Any]
    ) -> SequenceDiagram:
        """
        Genera diagrama de secuencia para un endpoint.
        
        Muestra el flujo típico: Client -> Controller -> Service -> Repository
        
        Args:
            endpoint_data: Datos del endpoint
            call_graph: Grafo de llamadas del sistema
            
        Returns:
            SequenceDiagram generado
        """
        method = endpoint_data.get("http_method", "GET")
        path = endpoint_data.get("path", "/")
        controller = endpoint_data.get("controller", "Controller")
        handler = endpoint_data.get("handler_method", "handle")
        
        title = f"{method} {path}"
        participants = ["Client", controller]
        steps = []
        notes = []
        
        # Paso 1: Client -> Controller
        steps.append(SequenceStep(
            from_component="Client",
            to_component=controller,
            method_call=f"{method} {path}",
            order=1,
            return_type="Response"
        ))
        
        # Analizar llamadas desde el controller
        order = 2
        service = SequenceAnalyzer._find_service_dependency(controller, call_graph)
        
        if service:
            participants.append(service)
            
            # Paso 2: Controller -> Service
            steps.append(SequenceStep(
                from_component=controller,
                to_component=service,
                method_call=SequenceAnalyzer._infer_service_method(handler),
                order=order,
                return_type="Entity"
            ))
            order += 1
            
            # Paso 3: Service -> Repository
            repository = SequenceAnalyzer._find_repository_dependency(service, call_graph)
            
            if repository:
                participants.append(repository)
                
                steps.append(SequenceStep(
                    from_component=service,
                    to_component=repository,
                    method_call=SequenceAnalyzer._infer_repository_method(handler),
                    order=order,
                    return_type="Entity"
                ))
                order += 1
                
                # Nota sobre transacción
                notes.append((service, "Transactional"))
        
        return SequenceDiagram(
            title=title,
            participants=participants,
            steps=steps,
            notes=notes
        )
    
    @staticmethod
    def _find_service_dependency(controller: str, call_graph: dict[str, Any]) -> str | None:
        """Encuentra el servicio que usa el controller."""
        # Buscar en dependencias del controller
        edges = call_graph.get("edges", [])
        
        for edge in edges:
            if isinstance(edge, dict):
                source = edge.get("from") or edge.get("source")
                target = edge.get("to") or edge.get("target")
                
                if source == controller and "Service" in target:
                    return target
        
        return None
    
    @staticmethod
    def _find_repository_dependency(service: str, call_graph: dict[str, Any]) -> str | None:
        """Encuentra el repositorio que usa el servicio."""
        edges = call_graph.get("edges", [])
        
        for edge in edges:
            if isinstance(edge, dict):
                source = edge.get("from") or edge.get("source")
                target = edge.get("to") or edge.get("target")
                
                if source == service and "Repository" in target:
                    return target
        
        return None
    
    @staticmethod
    def _infer_service_method(handler_method: str) -> str:
        """Infiere el método del servicio basándose en el handler."""
        # Quitar prefijos HTTP comunes
        method = handler_method.replace("handle", "")
        
        if not method:
            return "process()"
        
        return f"{method[0].lower()}{method[1:]}()"
    
    @staticmethod
    def _infer_repository_method(handler_method: str) -> str:
        """Infiere el método del repositorio."""
        name = handler_method.lower()
        
        if "create" in name or "save" in name:
            return "save(entity)"
        elif "update" in name:
            return "save(entity)"
        elif "delete" in name:
            return "delete(id)"
        elif "get" in name or "find" in name:
            return "findById(id)"
        elif "list" in name or "all" in name:
            return "findAll()"
        else:
            return "query()"
    
    @staticmethod
    def generate_use_case_sequence(
        use_case_name: str,
        components: list[str],
        operations: list[tuple[str, str, str]]  # (from, to, operation)
    ) -> SequenceDiagram:
        """
        Genera diagrama de secuencia para un caso de uso.
        
        Args:
            use_case_name: Nombre del caso de uso
            components: Lista de componentes involucrados
            operations: Lista de operaciones (from, to, operation)
            
        Returns:
            SequenceDiagram generado
        """
        steps = []
        
        for i, (from_comp, to_comp, operation) in enumerate(operations, 1):
            steps.append(SequenceStep(
                from_component=from_comp,
                to_component=to_comp,
                method_call=operation,
                order=i
            ))
        
        return SequenceDiagram(
            title=use_case_name,
            participants=components,
            steps=steps,
            notes=[]
        )


def generate_endpoint_sequence(
    endpoint_data: dict[str, Any],
    call_graph: dict[str, Any]
) -> SequenceDiagram:
    """Helper function: genera sequence diagram para endpoint."""
    return SequenceAnalyzer.generate_endpoint_sequence(endpoint_data, call_graph)
