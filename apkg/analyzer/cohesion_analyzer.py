"""
Cohesion Analyzer - Análisis de cohesión interna de clases.

Este módulo implementa métricas de cohesión que miden qué tan relacionados están
los métodos y atributos dentro de una clase:

- LCOM (Lack of Cohesion of Methods): Métrica clásica de Chidamber & Kemerer
- LCOM4: Versión mejorada que considera llamadas entre métodos
- TCC (Tight Class Cohesion): Proporción de pares de métodos conectados
- Attribute Usage: Cuántos atributos usa cada método

Una baja cohesión sugiere que una clase tiene múltiples responsabilidades
y debería dividirse (violación del SRP - Single Responsibility Principle).
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from typing import Any


@dataclass
class CohesionMetrics:
    """Métricas de cohesión para una clase."""
    
    class_name: str
    lcom: int  # Lack of Cohesion of Methods (original)
    lcom4: int  # LCOM4 - Número de componentes conectados
    tcc: float  # Tight Class Cohesion (0.0 - 1.0)
    
    total_methods: int
    total_attributes: int
    
    # Detalles de uso de atributos
    methods_using_attributes: dict[str, list[str]]  # {method: [attributes]}
    attributes_usage_count: dict[str, int]  # {attribute: count}
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte las métricas a diccionario."""
        return {
            "class_name": self.class_name,
            "lcom": self.lcom,
            "lcom4": self.lcom4,
            "tcc": self.tcc,
            "total_methods": self.total_methods,
            "total_attributes": self.total_attributes,
            "cohesion_level": self._get_cohesion_level(),
            "attributes_usage_count": self.attributes_usage_count,
            "methods_per_attribute": self._average_methods_per_attribute()
        }
    
    def _get_cohesion_level(self) -> str:
        """Determina el nivel de cohesión basado en LCOM4."""
        if self.lcom4 == 1:
            return "high"  # Una sola componente = alta cohesión
        elif self.lcom4 == 2:
            return "medium"
        elif self.lcom4 <= 4:
            return "low"
        else:
            return "very_low"  # Múltiples componentes = muy baja cohesión
    
    def _average_methods_per_attribute(self) -> float:
        """Calcula el promedio de métodos que usan cada atributo."""
        if not self.attributes_usage_count:
            return 0.0
        
        total_usage = sum(self.attributes_usage_count.values())
        return total_usage / len(self.attributes_usage_count)


class CohesionAnalyzer:
    """
    Analizador de cohesión interna de clases.
    
    Calcula métricas de cohesión que ayudan a identificar clases con
    baja cohesión que pueden violar el Single Responsibility Principle.
    """
    
    def __init__(self):
        """Inicializa el analizador de cohesión."""
        pass
    
    def calculate_lcom(
        self,
        methods_using_attributes: dict[str, set[str]]
    ) -> int:
        """
        Calcula LCOM (Lack of Cohesion of Methods) original.
        
        LCOM = |P| - |Q|, donde:
        - P = pares de métodos que NO comparten atributos
        - Q = pares de métodos que SÍ comparten atributos
        - Si LCOM < 0, se considera 0
        
        Args:
            methods_using_attributes: {method_name: {attributes_used}}
            
        Returns:
            Valor LCOM (0 o mayor, menor es mejor)
        """
        methods = list(methods_using_attributes.keys())
        n = len(methods)
        
        if n <= 1:
            return 0  # No hay pares para comparar
        
        p = 0  # Pares sin atributos compartidos
        q = 0  # Pares con atributos compartidos
        
        # Comparar cada par de métodos
        for i in range(n):
            for j in range(i + 1, n):
                method1_attrs = methods_using_attributes[methods[i]]
                method2_attrs = methods_using_attributes[methods[j]]
                
                # Verificar si comparten atributos
                if method1_attrs & method2_attrs:  # Intersección
                    q += 1
                else:
                    p += 1
        
        lcom = max(0, p - q)
        return lcom
    
    def calculate_lcom4(
        self,
        methods_using_attributes: dict[str, set[str]],
        method_calls: dict[str, set[str]] | None = None
    ) -> int:
        """
        Calcula LCOM4 - Número de componentes conectados.
        
        LCOM4 cuenta componentes conectados en el grafo donde:
        - Nodos = métodos
        - Aristas = métodos comparten atributos O se llaman entre sí
        
        LCOM4 = 1 indica alta cohesión (todos los métodos conectados)
        LCOM4 > 1 indica baja cohesión (múltiples responsabilidades)
        
        Args:
            methods_using_attributes: {method_name: {attributes_used}}
            method_calls: {method_name: {methods_called}} (opcional)
            
        Returns:
            Número de componentes conectados (1 o mayor, menor es mejor)
        """
        methods = list(methods_using_attributes.keys())
        n = len(methods)
        
        if n == 0:
            return 0
        if n == 1:
            return 1
        
        # Construir grafo de conectividad
        graph: dict[str, set[str]] = {method: set() for method in methods}
        
        # Conectar métodos que comparten atributos
        for i in range(n):
            for j in range(i + 1, n):
                method1 = methods[i]
                method2 = methods[j]
                
                attrs1 = methods_using_attributes[method1]
                attrs2 = methods_using_attributes[method2]
                
                # Si comparten atributos, están conectados
                if attrs1 & attrs2:
                    graph[method1].add(method2)
                    graph[method2].add(method1)
        
        # Conectar métodos que se llaman entre sí (si está disponible)
        if method_calls:
            for method, called in method_calls.items():
                if method in graph:
                    for target in called:
                        if target in graph:
                            graph[method].add(target)
                            graph[target].add(method)
        
        # Encontrar componentes conectados usando DFS
        visited = set()
        components = 0
        
        def dfs(node: str) -> None:
            """Depth-first search para marcar componente."""
            visited.add(node)
            for neighbor in graph[node]:
                if neighbor not in visited:
                    dfs(neighbor)
        
        for method in methods:
            if method not in visited:
                dfs(method)
                components += 1
        
        return components
    
    def calculate_tcc(
        self,
        methods_using_attributes: dict[str, set[str]]
    ) -> float:
        """
        Calcula TCC (Tight Class Cohesion).
        
        TCC = NP / NP_max
        donde:
        - NP = número de pares de métodos directamente conectados
        - NP_max = n * (n-1) / 2 (total de pares posibles)
        
        TCC está en rango [0.0, 1.0], donde 1.0 es máxima cohesión.
        
        Args:
            methods_using_attributes: {method_name: {attributes_used}}
            
        Returns:
            TCC value (0.0 - 1.0)
        """
        methods = list(methods_using_attributes.keys())
        n = len(methods)
        
        if n <= 1:
            return 1.0  # Trivialmente cohesivo
        
        np_max = (n * (n - 1)) // 2  # Total de pares posibles
        np = 0  # Pares conectados
        
        # Contar pares que comparten atributos
        for i in range(n):
            for j in range(i + 1, n):
                attrs1 = methods_using_attributes[methods[i]]
                attrs2 = methods_using_attributes[methods[j]]
                
                if attrs1 & attrs2:
                    np += 1
        
        tcc = np / np_max if np_max > 0 else 0.0
        return tcc
    
    def analyze_class(
        self,
        class_name: str,
        methods_using_attributes: dict[str, set[str]],
        method_calls: dict[str, set[str]] | None = None
    ) -> CohesionMetrics:
        """
        Analiza la cohesión de una clase.
        
        Args:
            class_name: Nombre de la clase
            methods_using_attributes: {method: {attributes_used}}
            method_calls: {method: {methods_called}} (opcional)
            
        Returns:
            Métricas de cohesión de la clase
        """
        # Calcular métricas
        lcom = self.calculate_lcom(methods_using_attributes)
        lcom4 = self.calculate_lcom4(methods_using_attributes, method_calls)
        tcc = self.calculate_tcc(methods_using_attributes)
        
        # Contar métodos y atributos
        total_methods = len(methods_using_attributes)
        
        all_attributes = set()
        for attrs in methods_using_attributes.values():
            all_attributes.update(attrs)
        total_attributes = len(all_attributes)
        
        # Contar uso de atributos
        attributes_usage: dict[str, int] = {}
        for attrs in methods_using_attributes.values():
            for attr in attrs:
                attributes_usage[attr] = attributes_usage.get(attr, 0) + 1
        
        # Convertir sets a lists para serialización
        methods_attrs_list = {
            method: list(attrs)
            for method, attrs in methods_using_attributes.items()
        }
        
        return CohesionMetrics(
            class_name=class_name,
            lcom=lcom,
            lcom4=lcom4,
            tcc=tcc,
            total_methods=total_methods,
            total_attributes=total_attributes,
            methods_using_attributes=methods_attrs_list,
            attributes_usage_count=attributes_usage
        )
    
    def get_low_cohesion_classes(
        self,
        classes_data: dict[str, dict[str, set[str]]],
        lcom4_threshold: int = 3
    ) -> list[CohesionMetrics]:
        """
        Identifica clases con baja cohesión.
        
        Args:
            classes_data: {class_name: {method: {attributes}}}
            lcom4_threshold: Umbral de LCOM4 para considerar baja cohesión
            
        Returns:
            Lista de clases con baja cohesión, ordenadas por LCOM4
        """
        low_cohesion = []
        
        for class_name, methods_attrs in classes_data.items():
            if not methods_attrs:
                continue
            
            metrics = self.analyze_class(class_name, methods_attrs)
            
            if metrics.lcom4 >= lcom4_threshold:
                low_cohesion.append(metrics)
        
        # Ordenar por LCOM4 descendente
        low_cohesion.sort(key=lambda m: m.lcom4, reverse=True)
        
        return low_cohesion


def analyze_cohesion_from_parser_output(
    parser_output: dict[str, Any]
) -> dict[str, Any]:
    """
    Analiza cohesión desde la salida del parser.
    
    Args:
        parser_output: Salida del parser Java con información de clases
        
    Returns:
        Diccionario con análisis de cohesión
    """
    analyzer = CohesionAnalyzer()
    all_metrics = []
    
    # Extraer información de clases
    classes = parser_output.get("classes", [])
    
    for class_data in classes:
        class_name = class_data.get("name", "Unknown")
        methods = class_data.get("methods", [])
        attributes = class_data.get("attributes", [])
        
        if not methods:
            continue
        
        # Construir mapa de métodos y atributos realmente usados (AN-06)
        attribute_names = {attr.get("name", f"attr{i}") for i, attr in enumerate(attributes)}

        methods_using_attrs: dict[str, set[str]] = {}
        method_calls: dict[str, set[str]] = {}
        for method in methods:
            method_name = method.get("name", "unknown")
            explicit = method.get("attributes_used") or method.get("fields_used")
            if isinstance(explicit, (list, set, tuple)):
                used = {str(a) for a in explicit}
                if attribute_names:
                    used &= attribute_names
            else:
                body = str(method.get("body") or method.get("source") or "")
                if body and attribute_names:
                    tokens = set(re.findall(r"\b([A-Za-z_][A-Za-z0-9_]*)\b", body))
                    used = tokens & attribute_names
                else:
                    used = set()
            methods_using_attrs[method_name] = used
            calls = method.get("calls") or []
            if isinstance(calls, (list, set, tuple)):
                method_calls[method_name] = {str(c) for c in calls}

        if methods_using_attrs:
            metrics = analyzer.analyze_class(
                class_name,
                methods_using_attrs,
                method_calls=method_calls or None,
            )
            all_metrics.append(metrics)
    
    # Identificar clases con baja cohesión
    low_cohesion = [m for m in all_metrics if m.lcom4 >= 3]
    low_cohesion.sort(key=lambda m: m.lcom4, reverse=True)
    
    # Calcular estadísticas
    if all_metrics:
        avg_lcom4 = sum(m.lcom4 for m in all_metrics) / len(all_metrics)
        avg_tcc = sum(m.tcc for m in all_metrics) / len(all_metrics)
    else:
        avg_lcom4 = 0.0
        avg_tcc = 0.0
    
    return {
        "summary": {
            "total_classes_analyzed": len(all_metrics),
            "average_lcom4": avg_lcom4,
            "average_tcc": avg_tcc,
            "low_cohesion_count": len(low_cohesion)
        },
        "all_classes": [m.to_dict() for m in all_metrics[:50]],  # Top 50
        "low_cohesion": [m.to_dict() for m in low_cohesion[:20]]  # Top 20
    }


def extract_method_attribute_usage(
    method_node: Any,
    class_attributes: set[str],
    source_bytes: bytes
) -> set[str]:
    """
    Extrae qué atributos de la clase usa un método (análisis AST).
    
    Args:
        method_node: Nodo AST del método
        class_attributes: Conjunto de atributos de la clase
        source_bytes: Código fuente en bytes
        
    Returns:
        Conjunto de atributos usados en el método
    """
    used_attributes = set()
    
    # Función recursiva para buscar identificadores en el AST
    def traverse(node: Any) -> None:
        if node.type == "identifier":
            identifier_name = source_bytes[node.start_byte:node.end_byte].decode("utf-8")
            if identifier_name in class_attributes:
                used_attributes.add(identifier_name)
        
        # Recursión en hijos
        for child in node.children:
            traverse(child)
    
    # Buscar en el cuerpo del método
    for child in method_node.children:
        if child.type in ("block", "method_body"):
            traverse(child)
    
    return used_attributes
