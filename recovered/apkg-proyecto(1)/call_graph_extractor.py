"""
Call Graph Extractor - Extrae grafo de llamadas entre métodos.

Este módulo analiza el AST de tree-sitter para identificar qué métodos
llaman a qué otros métodos, construyendo el grafo de llamadas completo.

Funcionalidades:
- Extracción de llamadas a métodos (method_invocation)
- Detección de recursión
- Construcción de cadenas de llamadas
- Análisis de flujo de ejecución
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from tree_sitter import Node


@dataclass(frozen=True, slots=True)
class MethodCall:
    """Representa una llamada a un método."""
    
    caller: str
    """Método que realiza la llamada."""
    
    callee: str
    """Método que es llamado."""
    
    line: int
    """Línea donde ocurre la llamada."""
    
    call_type: str
    """Tipo de llamada: 'direct' | 'super' | 'constructor'."""


@dataclass(frozen=True, slots=True)
class CallGraphData:
    """Datos del grafo de llamadas de un archivo."""
    
    calls: list[MethodCall]
    """Lista de todas las llamadas encontradas."""
    
    recursive_methods: list[str]
    """Métodos que son recursivos."""
    
    method_fan_out: dict[str, int]
    """Cantidad de métodos únicos que cada método llama."""


class CallGraphExtractor:
    """
    Extractor de grafo de llamadas desde AST de tree-sitter.
    
    Analiza el AST para encontrar todas las invocaciones de métodos
    y construir el grafo de quién llama a quién.
    """
    
    def extract_from_file(self, root_node: Node, source_code: bytes) -> CallGraphData:
        """
        Extrae todas las llamadas de un archivo completo.
        
        Args:
            root_node: Nodo raíz del AST
            source_code: Código fuente como bytes
            
        Returns:
            CallGraphData con todas las llamadas encontradas
        """
        calls: list[MethodCall] = []
        method_contexts: dict[str, Node] = {}
        
        # Primero, mapear todos los métodos del archivo
        self._map_methods(root_node, method_contexts)
        
        # Luego, extraer llamadas de cada método
        for method_name, method_node in method_contexts.items():
            method_calls = self._extract_calls_from_method(
                method_node,
                method_name,
                source_code
            )
            calls.extend(method_calls)
        
        # Detectar recursión
        recursive = self._detect_recursive_methods(calls)
        
        # Calcular fan-out
        fan_out = self._calculate_fan_out(calls)
        
        return CallGraphData(
            calls=calls,
            recursive_methods=recursive,
            method_fan_out=fan_out
        )
    
    def _map_methods(self, root_node: Node, method_map: dict[str, Node]) -> None:
        """Mapea todos los métodos del archivo por nombre."""
        def visit(node: Node):
            if node.type in {"method_declaration", "constructor_declaration"}:
                # Extraer nombre del método
                method_name = self._get_method_name(node)
                if method_name:
                    method_map[method_name] = node
            
            for child in node.children:
                visit(child)
        
        visit(root_node)
    
    def _get_method_name(self, method_node: Node) -> str | None:
        """Extrae el nombre de un método."""
        for child in method_node.children:
            if child.type == "identifier":
                return child.text.decode("utf-8", errors="ignore") if child.text else None
        return None
    
    def _extract_calls_from_method(
        self,
        method_node: Node,
        caller_name: str,
        source_code: bytes
    ) -> list[MethodCall]:
        """
        Extrae todas las llamadas dentro de un método.
        
        Args:
            method_node: Nodo del método
            caller_name: Nombre del método que contiene las llamadas
            source_code: Código fuente
            
        Returns:
            Lista de MethodCall encontradas
        """
        calls: list[MethodCall] = []
        
        def visit(node: Node):
            # Llamada a método normal: object.method() o method()
            if node.type == "method_invocation":
                callee = self._extract_method_name_from_invocation(node, source_code)
                if callee:
                    calls.append(MethodCall(
                        caller=caller_name,
                        callee=callee,
                        line=node.start_point[0] + 1,
                        call_type="direct"
                    ))
            
            # Llamada a super: super.method()
            elif node.type == "super":
                parent = node.parent
                if parent and parent.type == "method_invocation":
                    callee = self._extract_method_name_from_invocation(parent, source_code)
                    if callee:
                        calls.append(MethodCall(
                            caller=caller_name,
                            callee=f"super.{callee}",
                            line=node.start_point[0] + 1,
                            call_type="super"
                        ))
            
            # Constructor: new Class()
            elif node.type == "object_creation_expression":
                class_name = self._extract_class_name_from_constructor(node, source_code)
                if class_name:
                    calls.append(MethodCall(
                        caller=caller_name,
                        callee=f"new {class_name}",
                        line=node.start_point[0] + 1,
                        call_type="constructor"
                    ))
            
            for child in node.children:
                visit(child)
        
        visit(method_node)
        return calls
    
    def _extract_method_name_from_invocation(self, node: Node, source_code: bytes) -> str | None:
        """
        Extrae el nombre del método desde un nodo method_invocation.
        
        Ejemplos:
        - foo() → "foo"
        - object.bar() → "bar"
        - this.baz() → "baz"
        """
        for child in node.children:
            # El último identifier antes de los paréntesis es el nombre del método
            if child.type == "identifier":
                return child.text.decode("utf-8", errors="ignore") if child.text else None
            
            # Para llamadas encadenadas: object.method()
            elif child.type == "field_access":
                # El field_access tiene el método como último hijo
                for subchild in child.children:
                    if subchild.type == "identifier":
                        method_name = subchild.text.decode("utf-8", errors="ignore") if subchild.text else None
                        # Retornar el último identifier encontrado
                        if method_name:
                            return method_name
        
        return None
    
    def _extract_class_name_from_constructor(self, node: Node, source_code: bytes) -> str | None:
        """Extrae el nombre de la clase desde new Class()."""
        for child in node.children:
            if child.type == "type_identifier":
                return child.text.decode("utf-8", errors="ignore") if child.text else None
        return None
    
    def _detect_recursive_methods(self, calls: list[MethodCall]) -> list[str]:
        """
        Detecta métodos recursivos (que se llaman a sí mismos).
        
        Args:
            calls: Lista de todas las llamadas
            
        Returns:
            Lista de nombres de métodos recursivos
        """
        recursive = set()
        
        for call in calls:
            if call.caller == call.callee:
                recursive.add(call.caller)
        
        return sorted(recursive)
    
    def _calculate_fan_out(self, calls: list[MethodCall]) -> dict[str, int]:
        """
        Calcula el fan-out de cada método (cuántos métodos únicos llama).
        
        Args:
            calls: Lista de todas las llamadas
            
        Returns:
            Diccionario {method_name: fan_out_count}
        """
        fan_out: dict[str, set[str]] = {}
        
        for call in calls:
            if call.caller not in fan_out:
                fan_out[call.caller] = set()
            fan_out[call.caller].add(call.callee)
        
        return {method: len(callees) for method, callees in fan_out.items()}


def extract_call_graph(root_node: Node, source_code: bytes) -> dict[str, Any]:
    """
    Función de conveniencia para extraer el grafo de llamadas.
    
    Args:
        root_node: Nodo raíz del AST
        source_code: Código fuente como bytes
        
    Returns:
        Diccionario con datos del grafo de llamadas
    """
    extractor = CallGraphExtractor()
    data = extractor.extract_from_file(root_node, source_code)
    
    return {
        "calls": [
            {
                "caller": call.caller,
                "callee": call.callee,
                "line": call.line,
                "type": call.call_type
            }
            for call in data.calls
        ],
        "recursive_methods": data.recursive_methods,
        "method_fan_out": data.method_fan_out
    }
