"""
Graph Analyzer - Análisis avanzado de grafos con NetworkX.

Este módulo implementa análisis profundos de grafos de dependencias y llamadas usando NetworkX:
- Detección de ciclos (dependencias circulares)
- Cálculo de centralidad (PageRank, betweenness, degree)
- Identificación de hotspots (nodos críticos)
- Clustering y detección de comunidades
- Análisis de rutas críticas
- Métricas de conectividad

El análisis ayuda a identificar puntos críticos del sistema, dependencias problemáticas
y oportunidades de refactorización.
"""

from __future__ import annotations

from typing import Any

try:
    import networkx as nx
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False
    nx = None  # type: ignore


class GraphAnalyzer:
    """
    Analizador avanzado de grafos de dependencias y llamadas.
    
    Proporciona análisis profundos usando NetworkX para identificar:
    - Ciclos y dependencias circulares
    - Nodos críticos (alta centralidad)
    - Comunidades de componentes relacionados
    - Rutas críticas entre capas
    - Métricas de conectividad
    """
    
    def __init__(self, graph: Any = None):
        """
        Inicializa el analizador de grafos.
        
        Args:
            graph: Grafo NetworkX (DiGraph o Graph) para analizar
        """
        if not HAS_NETWORKX:
            raise ImportError(
                "NetworkX is required for graph analysis. "
                "Install with: pip install networkx>=3.0"
            )
        
        self.graph = graph if graph is not None else nx.DiGraph()
    
    def detect_cycles(self, max_cycles: int = 20) -> list[list[str]]:
        """
        Detecta ciclos en el grafo (dependencias circulares).
        
        Los ciclos representan dependencias circulares problemáticas que pueden
        dificultar el mantenimiento y testing del código.
        
        Args:
            max_cycles: Número máximo de ciclos a retornar
            
        Returns:
            Lista de ciclos, cada uno como lista de nodos
        """
        try:
            cycles = list(nx.simple_cycles(self.graph))
            
            # Ordenar por longitud (ciclos más largos primero)
            cycles.sort(key=len, reverse=True)
            
            # Filtrar ciclos triviales (self-loops)
            non_trivial = [c for c in cycles if len(c) > 1]
            
            return non_trivial[:max_cycles]
        except Exception:
            return []
    
    def calculate_centrality(self) -> dict[str, dict[str, float]]:
        """
        Calcula múltiples métricas de centralidad para cada nodo.
        
        Métricas calculadas:
        - Degree centrality: Número de conexiones directas
        - Betweenness centrality: Importancia como intermediario
        - PageRank: Importancia basada en enlaces entrantes (como Google)
        - In-degree: Número de dependencias entrantes
        - Out-degree: Número de dependencias salientes
        
        Returns:
            Diccionario {nodo: {métrica: valor}}
        """
        if self.graph.number_of_nodes() == 0:
            return {}
        
        centrality_data: dict[str, dict[str, float]] = {}
        
        try:
            degree_cent = nx.degree_centrality(self.graph)
        except Exception:
            degree_cent = {}

        try:
            betweenness = nx.betweenness_centrality(self.graph)
        except Exception:
            betweenness = {}

        try:
            pagerank = nx.pagerank(self.graph)
        except Exception:
            pagerank = {}

        in_degree = dict(self.graph.in_degree())
        out_degree = dict(self.graph.out_degree())

        for node in self.graph.nodes():
            centrality_data[node] = {
                "degree_centrality": degree_cent.get(node, 0.0),
                "betweenness_centrality": betweenness.get(node, 0.0),
                "pagerank": pagerank.get(node, 0.0),
                "in_degree": in_degree.get(node, 0),
                "out_degree": out_degree.get(node, 0)
            }
        
        return centrality_data
    
    def identify_hotspots(self, top_n: int = 10) -> list[dict[str, Any]]:
        """
        Identifica nodos "hotspot" (críticos) en el grafo.
        
        Un hotspot es un nodo con alta centralidad que probablemente:
        - Tiene muchas dependencias (alto out-degree)
        - Es usado por muchos otros (alto in-degree)
        - Es crítico para el flujo del sistema (alta betweenness)
        
        Args:
            top_n: Número de hotspots a retornar
            
        Returns:
            Lista de hotspots ordenados por score de criticidad
        """
        centrality = self.calculate_centrality()
        
        if not centrality:
            return []
        
        # Calcular score de hotspot combinando métricas
        hotspots = []
        for node, metrics in centrality.items():
            # Score = weighted sum de métricas normalizadas
            score = (
                metrics["degree_centrality"] * 0.3 +
                metrics["betweenness_centrality"] * 0.3 +
                metrics["pagerank"] * 0.4
            )
            
            hotspots.append({
                "node": node,
                "score": score,
                "degree_centrality": metrics["degree_centrality"],
                "betweenness_centrality": metrics["betweenness_centrality"],
                "pagerank": metrics["pagerank"],
                "in_degree": metrics["in_degree"],
                "out_degree": metrics["out_degree"],
                "total_degree": metrics["in_degree"] + metrics["out_degree"]
            })
        
        # Ordenar por score descendente
        hotspots.sort(key=lambda x: x["score"], reverse=True)
        
        return hotspots[:top_n]
    
    def find_communities(self, algorithm: str = "louvain") -> list[list[str]]:
        """
        Detecta comunidades (clusters) de nodos relacionados.
        
        Las comunidades son grupos de nodos fuertemente conectados entre sí
        pero débilmente conectados con otros grupos.
        
        Args:
            algorithm: Algoritmo de detección ('louvain' | 'greedy')
            
        Returns:
            Lista de comunidades, cada una como lista de nodos
        """
        if self.graph.number_of_nodes() < 2:
            return []
        
        try:
            # Convertir a grafo no dirigido para algoritmos de comunidad
            undirected = self.graph.to_undirected()
            
            if algorithm == "louvain":
                # Louvain method (requiere python-louvain)
                try:
                    import community as community_louvain  # type: ignore
                    partition = community_louvain.best_partition(undirected)
                    
                    # Agrupar nodos por comunidad
                    communities_dict: dict[int, list[str]] = {}
                    for node, comm_id in partition.items():
                        if comm_id not in communities_dict:
                            communities_dict[comm_id] = []
                        communities_dict[comm_id].append(node)
                    
                    communities = list(communities_dict.values())
                except ImportError:
                    # Fallback a greedy si no está disponible python-louvain
                    algorithm = "greedy"
            
            if algorithm == "greedy":
                # Greedy modularity communities
                communities_gen = nx.community.greedy_modularity_communities(undirected)
                communities = [list(comm) for comm in communities_gen]
            
            # Filtrar comunidades triviales (1 solo nodo)
            non_trivial = [c for c in communities if len(c) > 1]
            
            # Ordenar por tamaño
            non_trivial.sort(key=len, reverse=True)
            
            return non_trivial[:20]  # Top 20 comunidades
        except Exception:
            return []
    
    def find_critical_paths(
        self,
        from_layer: str = "controller",
        to_layer: str = "repository",
        max_paths: int = 10
    ) -> list[list[str]]:
        """
        Encuentra rutas críticas entre capas arquitectónicas.
        
        Útil para analizar flujos típicos como Controller -> Service -> Repository.
        
        Args:
            from_layer: Capa origen (ej: "controller")
            to_layer: Capa destino (ej: "repository")
            max_paths: Número máximo de rutas a encontrar
            
        Returns:
            Lista de rutas (cada ruta es lista de nodos)
        """
        # Identificar nodos por capa (basado en nombre o atributos)
        from_nodes = [
            n for n in self.graph.nodes()
            if from_layer.lower() in n.lower()
        ]
        
        to_nodes = [
            n for n in self.graph.nodes()
            if to_layer.lower() in n.lower()
        ]
        
        if not from_nodes or not to_nodes:
            return []
        
        paths = []
        try:
            # Encontrar rutas desde cada nodo origen a cada nodo destino
            for from_node in from_nodes[:5]:  # Limitar a 5 nodos origen
                for to_node in to_nodes[:5]:  # Limitar a 5 nodos destino
                    try:
                        # Encontrar todas las rutas simples
                        simple_paths = nx.all_simple_paths(
                            self.graph,
                            from_node,
                            to_node,
                            cutoff=10  # Máximo 10 nodos en la ruta
                        )
                        
                        for path in simple_paths:
                            paths.append(path)
                            if len(paths) >= max_paths:
                                return paths
                    except (nx.NetworkXNoPath, nx.NodeNotFound):
                        continue
        except Exception:
            pass
        
        return paths[:max_paths]
    
    def calculate_graph_metrics(self) -> dict[str, Any]:
        """
        Calcula métricas globales del grafo.
        
        Returns:
            Diccionario con métricas del grafo
        """
        if self.graph.number_of_nodes() == 0:
            return {
                "nodes": 0,
                "edges": 0,
                "density": 0.0,
                "is_connected": False,
                "average_degree": 0.0
            }
        
        metrics = {
            "nodes": self.graph.number_of_nodes(),
            "edges": self.graph.number_of_edges(),
            "density": nx.density(self.graph),
            "average_degree": sum(dict(self.graph.degree()).values()) / self.graph.number_of_nodes()
        }
        
        # Conectividad (para grafos no dirigidos)
        try:
            undirected = self.graph.to_undirected()
            metrics["is_connected"] = nx.is_connected(undirected)
            metrics["number_of_components"] = nx.number_connected_components(undirected)
        except Exception:
            metrics["is_connected"] = False
            metrics["number_of_components"] = 0
        
        # Diámetro y radio (solo si está conectado)
        if metrics.get("is_connected"):
            try:
                undirected = self.graph.to_undirected()
                metrics["diameter"] = nx.diameter(undirected)
                metrics["radius"] = nx.radius(undirected)
            except Exception:
                pass
        
        return metrics
    
    def analyze(self) -> dict[str, Any]:
        """
        Realiza análisis completo del grafo.
        
        Returns:
            Diccionario con todos los análisis
        """
        return {
            "metrics": self.calculate_graph_metrics(),
            "cycles": self.detect_cycles(),
            "hotspots": self.identify_hotspots(),
            "centrality": self.calculate_centrality(),
            "communities": self.find_communities()
        }


def analyze_graph(graph: Any) -> dict[str, Any]:
    """
    Función de conveniencia para análisis completo de un grafo.
    
    Args:
        graph: Grafo NetworkX a analizar
        
    Returns:
        Diccionario con análisis completo
    """
    if not HAS_NETWORKX:
        return {
            "error": "NetworkX not installed",
            "metrics": {},
            "cycles": [],
            "hotspots": []
        }
    
    analyzer = GraphAnalyzer(graph)
    return analyzer.analyze()


def compute_blast_radius(
    model: dict[str, Any],
    target: str,
    max_hops: int = 4,
) -> dict[str, Any]:
    """Compute reverse transitive dependents (blast radius) for a node in the dependency graph."""
    from collections import deque

    graph_data = ((model.get("architecture_analysis") or {}).get("graph") or {})
    raw_edges = graph_data.get("edges") or []
    reverse_adj: dict[str, set[str]] = {}
    for edge in raw_edges:
        if not isinstance(edge, dict):
            continue
        src = str(edge.get("source") or edge.get("from") or "")
        dst = str(edge.get("target") or edge.get("to") or "")
        if src and dst and src != dst:
            reverse_adj.setdefault(dst, set()).add(src)

    safe_max = max(1, min(int(max_hops), 10))
    visited: set[str] = {target}
    hops: dict[str, list[str]] = {}
    impacted: list[str] = []
    queue: deque[tuple[str, int]] = deque([(target, 0)])

    while queue:
        current, depth = queue.popleft()
        if depth >= safe_max:
            continue
        for dependent in sorted(reverse_adj.get(current, ())):
            if dependent in visited:
                continue
            visited.add(dependent)
            next_depth = depth + 1
            hops.setdefault(str(next_depth), []).append(dependent)
            impacted.append(dependent)
            queue.append((dependent, next_depth))

    return {
        "target": target,
        "max_hops": safe_max,
        "total_impacted": len(impacted),
        "impacted_nodes": impacted,
        "hops": hops,
    }
