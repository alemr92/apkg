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

# networkx import is deferred (PERF-08): availability is probed with
# find_spec (no import); the real import happens lazily on first use via
# ``_load_networkx()`` so that importing this module stays cheap.
import importlib.util

HAS_NETWORKX = importlib.util.find_spec("networkx") is not None


def _load_networkx():
    """Import networkx on first use and cache it as module global ``nx``."""
    global nx
    try:
        return nx
    except NameError:
        pass
    import networkx as _nx

    nx = _nx  # type: ignore[assignment]
    return nx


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
            raise ImportError("NetworkX is required for graph analysis. " "Install with: pip install networkx>=3.0")

        self.graph = graph if graph is not None else _load_networkx().DiGraph()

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
            # APP-05: restrict simple-cycle enumeration to nodes inside
            # real SCCs (Rust-accelerated when `apkg_core` is built, pure
            # Python Tarjan otherwise). On huge acyclic graphs this avoids
            # NetworkX enumerating the whole graph to find nothing.
            from apkg.graph.rust_accel import detect_cycles_fast

            edges = [(str(u), str(v)) for u, v in self.graph.edges()]
            cyclic_sccs = detect_cycles_fast(edges)
            if edges and not cyclic_sccs:
                return []
            if cyclic_sccs:
                allowed = {node for scc in cyclic_sccs for node in scc}
                subgraph = self.graph.subgraph(allowed)
            else:
                subgraph = self.graph

            cycles = list(_load_networkx().simple_cycles(subgraph))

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

        degree_cent: dict[str, float] = {}
        betweenness: dict[str, float] = {}
        pagerank: dict[str, float] = {}
        in_degree: dict[str, int] = {}
        out_degree: dict[str, int] = {}

        _nx = _load_networkx()
        try:
            degree_cent = _nx.degree_centrality(self.graph)
        except Exception:
            pass

        try:
            betweenness = _nx.betweenness_centrality(self.graph)
        except Exception:
            pass

        try:
            pagerank = _nx.pagerank(self.graph)
        except Exception:
            pass

        try:
            in_degree = dict(self.graph.in_degree())
            out_degree = dict(self.graph.out_degree())
        except Exception:
            pass

        for node in self.graph.nodes():
            centrality_data[node] = {
                "degree_centrality": degree_cent.get(node, 0.0),
                "betweenness_centrality": betweenness.get(node, 0.0),
                "pagerank": pagerank.get(node, 0.0),
                "in_degree": in_degree.get(node, 0),
                "out_degree": out_degree.get(node, 0),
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
                metrics["degree_centrality"] * 0.3 + metrics["betweenness_centrality"] * 0.3 + metrics["pagerank"] * 0.4
            )

            hotspots.append(
                {
                    "node": node,
                    "score": score,
                    "degree_centrality": metrics["degree_centrality"],
                    "betweenness_centrality": metrics["betweenness_centrality"],
                    "pagerank": metrics["pagerank"],
                    "in_degree": metrics["in_degree"],
                    "out_degree": metrics["out_degree"],
                    "total_degree": metrics["in_degree"] + metrics["out_degree"],
                }
            )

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
                communities_gen = _load_networkx().community.greedy_modularity_communities(undirected)
                communities = [list(comm) for comm in communities_gen]

            # Filtrar comunidades triviales (1 solo nodo)
            non_trivial = [c for c in communities if len(c) > 1]

            # Ordenar por tamaño
            non_trivial.sort(key=len, reverse=True)

            return non_trivial[:20]  # Top 20 comunidades
        except Exception:
            return []

    def find_critical_paths(
        self, from_layer: str = "controller", to_layer: str = "repository", max_paths: int = 10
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
        from_nodes = [n for n in self.graph.nodes() if from_layer.lower() in n.lower()]

        to_nodes = [n for n in self.graph.nodes() if to_layer.lower() in n.lower()]

        if not from_nodes or not to_nodes:
            return []

        paths = []
        _nx = _load_networkx()
        try:
            # Encontrar rutas desde cada nodo origen a cada nodo destino
            for from_node in from_nodes[:5]:  # Limitar a 5 nodos origen
                for to_node in to_nodes[:5]:  # Limitar a 5 nodos destino
                    try:
                        # Encontrar todas las rutas simples
                        simple_paths = _nx.all_simple_paths(
                            self.graph, from_node, to_node, cutoff=10  # Máximo 10 nodos en la ruta
                        )

                        for path in simple_paths:
                            paths.append(path)
                            if len(paths) >= max_paths:
                                return paths
                    except (_nx.NetworkXNoPath, _nx.NodeNotFound):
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
            return {"nodes": 0, "edges": 0, "density": 0.0, "is_connected": False, "average_degree": 0.0}

        _nx = _load_networkx()
        metrics = {
            "nodes": self.graph.number_of_nodes(),
            "edges": self.graph.number_of_edges(),
            "density": _nx.density(self.graph),
            "average_degree": sum(dict(self.graph.degree()).values()) / self.graph.number_of_nodes(),
        }

        # Conectividad (para grafos no dirigidos)
        try:
            undirected = self.graph.to_undirected()
            metrics["is_connected"] = _nx.is_connected(undirected)
            metrics["number_of_components"] = _nx.number_connected_components(undirected)
        except Exception:
            metrics["is_connected"] = False
            metrics["number_of_components"] = 0

        # Diámetro y radio (solo si está conectado)
        if metrics.get("is_connected"):
            try:
                undirected = self.graph.to_undirected()
                metrics["diameter"] = _nx.diameter(undirected)
                metrics["radius"] = _nx.radius(undirected)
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
            "communities": self.find_communities(),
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
        return {"error": "NetworkX not installed", "metrics": {}, "cycles": [], "hotspots": []}

    analyzer = GraphAnalyzer(graph)
    return analyzer.analyze()
