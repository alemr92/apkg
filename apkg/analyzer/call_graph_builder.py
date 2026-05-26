"""
Call Graph Builder - Construcción de grafo dirigido de llamadas con NetworkX.

Este módulo construye un grafo dirigido (DiGraph) donde:
- Nodos = métodos (formato: "ClassName.methodName")
- Aristas = llamadas (dirigidas de caller a callee)
- Atributos de aristas: tipo de llamada, línea, frecuencia

El grafo permite análisis avanzados como:
- Identificación de métodos "hub" (muchas llamadas salientes)
- Identificación de métodos "sink" (muchas llamadas entrantes)
- Detección de dependencias circulares entre métodos
- Análisis de flujo de ejecución
"""

from __future__ import annotations

from typing import Any

try:
    import networkx as nx
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False
    nx = None  # type: ignore

from apkg.analyzer.call_graph_extractor import MethodCall


class CallGraphBuilder:
    """
    Constructor de grafo de llamadas usando NetworkX.
    
    Crea un DiGraph (grafo dirigido) donde cada nodo representa un método
    y cada arista representa una llamada de método.
    
    El grafo incluye métricas útiles como:
    - In-degree: cuántos métodos llaman a este método
    - Out-degree: cuántos métodos son llamados por este método
    - Centralidad: importancia del método en el sistema
    """
    
    def __init__(self):
        """Inicializa el builder del call graph."""
        if not HAS_NETWORKX:
            raise ImportError(
                "NetworkX is required for call graph analysis. "
                "Install with: pip install networkx>=3.0"
            )
        
        self.graph: nx.DiGraph = nx.DiGraph()
        self._call_counts: dict[tuple[str, str], int] = {}
    
    def add_call(self, call: MethodCall):
        """
        Añade una llamada al grafo.
        
        Args:
            call: MethodCall a añadir
        """
        caller = f"{call.caller_class}.{call.caller_method}"
        callee = call.callee
        
        # Añadir nodos si no existen
        if not self.graph.has_node(caller):
            self.graph.add_node(
                caller,
                class_name=call.caller_class,
                method_name=call.caller_method,
                node_type="method"
            )
        
        # Añadir nodo callee (puede no tener información completa si es externo)
        if not self.graph.has_node(callee):
            # Intentar separar clase.método
            parts = callee.rsplit(".", 1)
            if len(parts) == 2:
                callee_class, callee_method = parts
            else:
                callee_class, callee_method = callee, ""
            
            self.graph.add_node(
                callee,
                class_name=callee_class,
                method_name=callee_method,
                node_type="method"
            )
        
        # Contar llamadas para la arista
        edge_key = (caller, callee)
        self._call_counts[edge_key] = self._call_counts.get(edge_key, 0) + 1
        
        # Añadir o actualizar arista
        if self.graph.has_edge(caller, callee):
            # Ya existe, incrementar frecuencia
            self.graph[caller][callee]["frequency"] += 1
        else:
            # Nueva arista
            self.graph.add_edge(
                caller,
                callee,
                call_type=call.call_type,
                line=call.line,
                qualifier=call.qualifier,
                frequency=1
            )
    
    def add_calls(self, calls: list[MethodCall]):
        """Añade múltiples llamadas al grafo."""
        for call in calls:
            self.add_call(call)
    
    def get_metrics(self) -> dict[str, Any]:
        """
        Calcula métricas del grafo de llamadas.
        
        Returns:
            Diccionario con métricas del grafo
        """
        if self.graph.number_of_nodes() == 0:
            return {
                "total_nodes": 0,
                "total_edges": 0,
                "total_calls": 0,
                "density": 0.0,
                "average_degree": 0.0,
                "hub_methods": [],
                "sink_methods": [],
                "isolated_methods": []
            }
        
        total_calls = sum(self._call_counts.values())
        
        # Métodos hub (alto out-degree)
        out_degrees = dict(self.graph.out_degree())
        hub_methods = sorted(
            out_degrees.items(),
            key=lambda x: x[1],
            reverse=True
        )[:10]
        
        # Métodos sink (alto in-degree)
        in_degrees = dict(self.graph.in_degree())
        sink_methods = sorted(
            in_degrees.items(),
            key=lambda x: x[1],
            reverse=True
        )[:10]
        
        # Métodos aislados (sin llamadas entrantes ni salientes)
        isolated = [
            node for node in self.graph.nodes()
            if self.graph.degree(node) == 0
        ]
        
        # Densidad del grafo
        density = nx.density(self.graph)
        
        # Grado promedio
        avg_degree = sum(dict(self.graph.degree()).values()) / self.graph.number_of_nodes()
        
        return {
            "total_nodes": self.graph.number_of_nodes(),
            "total_edges": self.graph.number_of_edges(),
            "total_calls": total_calls,
            "density": density,
            "average_degree": avg_degree,
            "hub_methods": [
                {"method": method, "out_degree": degree}
                for method, degree in hub_methods
            ],
            "sink_methods": [
                {"method": method, "in_degree": degree}
                for method, degree in sink_methods
            ],
            "isolated_methods": isolated[:10]  # Limitar a 10
        }
    
    def find_cycles(self) -> list[list[str]]:
        """
        Encuentra ciclos en el call graph.
        
        Returns:
            Lista de ciclos (cada ciclo es una lista de métodos)
        """
        try:
            cycles = list(nx.simple_cycles(self.graph))
            # Ordenar por longitud (ciclos más largos primero)
            cycles.sort(key=len, reverse=True)
            return cycles[:20]  # Limitar a 20 ciclos
        except Exception:
            return []
    
    def get_method_centrality(self, method: str) -> dict[str, float]:
        """
        Calcula métricas de centralidad para un método específico.
        
        Args:
            method: Nombre completo del método (ClassName.methodName)
            
        Returns:
            Diccionario con métricas de centralidad
        """
        if method not in self.graph:
            return {
                "in_degree": 0,
                "out_degree": 0,
                "degree_centrality": 0.0,
                "betweenness_centrality": 0.0
            }
        
        # Grados
        in_degree = self.graph.in_degree(method)
        out_degree = self.graph.out_degree(method)
        
        # Centralidad de grado
        degree_centrality = nx.degree_centrality(self.graph).get(method, 0.0)
        
        # Centralidad de intermediación (puede ser costoso en grafos grandes)
        try:
            betweenness = nx.betweenness_centrality(self.graph).get(method, 0.0)
        except Exception:
            betweenness = 0.0
        
        return {
            "in_degree": in_degree,
            "out_degree": out_degree,
            "degree_centrality": degree_centrality,
            "betweenness_centrality": betweenness
        }
    
    def get_call_paths(self, from_method: str, to_method: str, max_paths: int = 5) -> list[list[str]]:
        """
        Encuentra caminos entre dos métodos en el call graph.
        
        Args:
            from_method: Método origen
            to_method: Método destino
            max_paths: Número máximo de caminos a retornar
            
        Returns:
            Lista de caminos (cada camino es una lista de métodos)
        """
        if from_method not in self.graph or to_method not in self.graph:
            return []
        
        try:
            # Usar generador de caminos simples
            paths_generator = nx.all_simple_paths(
                self.graph,
                from_method,
                to_method,
                cutoff=10  # Limitar longitud de caminos
            )
            
            paths = []
            for path in paths_generator:
                paths.append(path)
                if len(paths) >= max_paths:
                    break
            
            return paths
        except (nx.NetworkXNoPath, nx.NodeNotFound):
            return []
    
    def export_to_dict(self) -> dict[str, Any]:
        """
        Exporta el grafo a formato diccionario serializable.
        
        Returns:
            Diccionario con nodos y aristas del grafo
        """
        return {
            "nodes": [
                {
                    "id": node,
                    **self.graph.nodes[node]
                }
                for node in self.graph.nodes()
            ],
            "edges": [
                {
                    "source": source,
                    "target": target,
                    **self.graph[source][target]
                }
                for source, target in self.graph.edges()
            ],
            "metrics": self.get_metrics()
        }
    
    def get_strongly_connected_components(self) -> list[list[str]]:
        """
        Encuentra componentes fuertemente conectados (grupos de métodos interdependientes).
        
        Returns:
            Lista de componentes (cada componente es una lista de métodos)
        """
        try:
            components = list(nx.strongly_connected_components(self.graph))
            # Filtrar componentes triviales (un solo nodo)
            non_trivial = [list(comp) for comp in components if len(comp) > 1]
            # Ordenar por tamaño
            non_trivial.sort(key=len, reverse=True)
            return non_trivial[:10]  # Top 10
        except Exception:
            return []


def build_call_graph(calls: list[MethodCall]) -> CallGraphBuilder:
    """
    Función de conveniencia para construir un call graph desde una lista de llamadas.
    
    Args:
        calls: Lista de MethodCall
        
    Returns:
        CallGraphBuilder con el grafo construido
    """
    builder = CallGraphBuilder()
    builder.add_calls(calls)
    return builder


def analyze_call_graph(calls: list[MethodCall]) -> dict[str, Any]:
    """
    Analiza un call graph y retorna métricas completas.
    
    Args:
        calls: Lista de MethodCall
        
    Returns:
        Diccionario con análisis completo del call graph
    """
    if not HAS_NETWORKX:
        return {
            "error": "NetworkX not installed",
            "total_calls": len(calls),
            "graph": None
        }
    
    builder = build_call_graph(calls)
    
    return {
        "total_calls": len(calls),
        "metrics": builder.get_metrics(),
        "cycles": builder.find_cycles(),
        "strongly_connected_components": builder.get_strongly_connected_components(),
        "graph_data": builder.export_to_dict()
    }
