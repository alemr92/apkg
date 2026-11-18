"""
Architecture Graph Engine using NetworkX.
Provides advanced graph analysis: cycles, hotspots, centralità, clustering.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any

try:
    import networkx as nx
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False
    nx = None  # type: ignore


@dataclass(frozen=True, slots=True)
class GraphMetrics:
    """Metrics from graph analysis."""
    num_nodes: int
    num_edges: int
    num_cycles: int
    cycles: list[list[str]]
    hotspots: list[dict[str, Any]]  # Nodes with high centrality
    clusters: list[list[str]]  # Groups of highly connected nodes
    isolated_nodes: list[str]
    average_degree: float
    density: float
    

@dataclass(frozen=True, slots=True)
class NodeMetrics:
    """Metrics for a single node."""
    name: str
    in_degree: int  # Fan-in: how many depend on this
    out_degree: int  # Fan-out: how many this depends on
    degree_centrality: float
    betweenness_centrality: float
    closeness_centrality: float
    clustering_coefficient: float
    is_hotspot: bool
    is_isolated: bool
    

class ArchitectureGraphEngine:
    """
    Advanced graph analysis engine for architecture.
    Uses NetworkX for sophisticated graph algorithms.
    """
    
    def __init__(self):
        if not HAS_NETWORKX:
            raise ImportError("NetworkX is required for graph analysis. Install with: pip install networkx")
        self.graph = nx.DiGraph()
    
    def build_from_entities(self, entities: list[dict[str, Any]]) -> None:
        """
        Build dependency graph from entities.
        
        Args:
            entities: List of entity dictionaries with 'name' and 'dependencies'
        """
        self.graph.clear()
        
        # Add nodes
        for entity in entities:
            name = entity.get("name", "")
            if not name:
                continue
            
            self.graph.add_node(
                name,
                type=entity.get("type", "unknown"),
                file=entity.get("file", ""),
                methods_count=len(entity.get("methods", [])),
                complexity=entity.get("complexity", {}).get("total_complexity", 0)
            )
        
        # Add edges from dependencies
        for entity in entities:
            source = entity.get("name", "")
            if not source:
                continue
            
            dependencies = entity.get("dependencies", [])
            for dep in dependencies:
                # Normalize dependency name (might be full package path)
                dep_name = self._normalize_dependency_name(dep, entities)
                if dep_name and dep_name in self.graph:
                    self.graph.add_edge(source, dep_name)
    
    def _normalize_dependency_name(self, dep: str, entities: list[dict[str, Any]]) -> str | None:
        """Extract class name from full dependency path."""
        if not dep:
            return None
        
        # If it's already a simple name and exists, return it
        entity_names = {e.get("name", "") for e in entities}
        if dep in entity_names:
            return dep
        
        # Try to extract simple name from package path
        if "." in dep:
            simple_name = dep.split(".")[-1]
            if simple_name in entity_names:
                return simple_name
        
        return None
    
    def detect_cycles(self) -> list[list[str]]:
        """Detect all cycles in the dependency graph."""
        try:
            cycles = list(nx.simple_cycles(self.graph))
            return cycles
        except Exception:
            return []
    
    def find_hotspots(self, top_n: int = 10) -> list[dict[str, Any]]:
        """
        Find architectural hotspots: nodes with high centrality.
        
        Args:
            top_n: Number of top hotspots to return
            
        Returns:
            List of hotspot dictionaries with name and metrics
        """
        if len(self.graph) == 0:
            return []
        
        # Calculate centrality metrics
        try:
            degree_cent = nx.degree_centrality(self.graph)
            betweenness_cent = nx.betweenness_centrality(self.graph)
            
            # Combine metrics
            hotspot_scores = {}
            for node in self.graph.nodes():
                score = (
                    degree_cent.get(node, 0) * 0.5 +
                    betweenness_cent.get(node, 0) * 0.5
                )
                hotspot_scores[node] = score
            
            # Sort by score
            sorted_hotspots = sorted(
                hotspot_scores.items(),
                key=lambda x: x[1],
                reverse=True
            )[:top_n]
            
            # Build result
            hotspots = []
            for node, score in sorted_hotspots:
                node_data = self.graph.nodes[node]
                hotspots.append({
                    "name": node,
                    "score": score,
                    "type": node_data.get("type", "unknown"),
                    "in_degree": self.graph.in_degree(node),
                    "out_degree": self.graph.out_degree(node),
                    "degree_centrality": degree_cent.get(node, 0),
                    "betweenness_centrality": betweenness_cent.get(node, 0)
                })
            
            return hotspots
        except Exception:
            return []
    
    def find_clusters(self) -> list[list[str]]:
        """
        Find clusters of highly connected components.
        
        Returns:
            List of clusters (each cluster is a list of node names)
        """
        try:
            # Convert to undirected for community detection
            undirected = self.graph.to_undirected()
            
            # Find strongly connected components in directed graph
            components = list(nx.strongly_connected_components(self.graph))
            
            # Filter out single-node components
            clusters = [list(comp) for comp in components if len(comp) > 1]
            
            return clusters
        except Exception:
            return []
    
    def get_node_metrics(self, node_name: str) -> NodeMetrics | None:
        """
        Get detailed metrics for a specific node.
        
        Args:
            node_name: Name of the node to analyze
            
        Returns:
            NodeMetrics or None if node not found
        """
        if node_name not in self.graph:
            return None
        
        try:
            # Calculate centrality metrics
            degree_cent = nx.degree_centrality(self.graph)
            betweenness_cent = nx.betweenness_centrality(self.graph)
            closeness_cent = nx.closeness_centrality(self.graph)
            
            # Clustering coefficient (for undirected version)
            undirected = self.graph.to_undirected()
            clustering = nx.clustering(undirected)
            
            in_deg = self.graph.in_degree(node_name)
            out_deg = self.graph.out_degree(node_name)
            
            # Determine if hotspot (top 20% by degree centrality)
            all_degree_cents = list(degree_cent.values())
            threshold = sorted(all_degree_cents, reverse=True)[int(len(all_degree_cents) * 0.2)] if all_degree_cents else 0
            is_hotspot = degree_cent.get(node_name, 0) >= threshold
            
            # Isolated if no connections
            is_isolated = (in_deg == 0 and out_deg == 0)
            
            return NodeMetrics(
                name=node_name,
                in_degree=in_deg,
                out_degree=out_deg,
                degree_centrality=degree_cent.get(node_name, 0),
                betweenness_centrality=betweenness_cent.get(node_name, 0),
                closeness_centrality=closeness_cent.get(node_name, 0),
                clustering_coefficient=clustering.get(node_name, 0),
                is_hotspot=is_hotspot,
                is_isolated=is_isolated
            )
        except Exception:
            return None
    
    def analyze(self) -> GraphMetrics:
        """
        Perform complete graph analysis.
        
        Returns:
            GraphMetrics with all analysis results
        """
        num_nodes = len(self.graph.nodes())
        num_edges = len(self.graph.edges())
        
        cycles = self.detect_cycles()
        hotspots = self.find_hotspots(top_n=10)
        clusters = self.find_clusters()
        
        # Find isolated nodes
        isolated = [
            node for node in self.graph.nodes()
            if self.graph.in_degree(node) == 0 and self.graph.out_degree(node) == 0
        ]
        
        # Calculate average degree
        if num_nodes > 0:
            total_degree = sum(dict(self.graph.degree()).values())
            avg_degree = total_degree / num_nodes
        else:
            avg_degree = 0.0
        
        # Calculate density
        if num_nodes > 1:
            max_edges = num_nodes * (num_nodes - 1)
            density = num_edges / max_edges if max_edges > 0 else 0.0
        else:
            density = 0.0
        
        return GraphMetrics(
            num_nodes=num_nodes,
            num_edges=num_edges,
            num_cycles=len(cycles),
            cycles=cycles,
            hotspots=hotspots,
            clusters=clusters,
            isolated_nodes=isolated,
            average_degree=avg_degree,
            density=density
        )
    
    def get_paths_between(self, source: str, target: str, max_paths: int = 5) -> list[list[str]]:
        """
        Find paths between two nodes.
        
        Args:
            source: Source node name
            target: Target node name
            max_paths: Maximum number of paths to return
            
        Returns:
            List of paths (each path is a list of node names)
        """
        if source not in self.graph or target not in self.graph:
            return []
        
        try:
            paths = list(nx.all_simple_paths(
                self.graph,
                source=source,
                target=target,
                cutoff=5  # Max path length
            ))
            return paths[:max_paths]
        except (nx.NetworkXNoPath, nx.NodeNotFound):
            return []
    
    def calculate_instability(self, node_name: str) -> float:
        """
        Calculate instability metric (I = Fan-out / (Fan-in + Fan-out)).
        
        I = 0: maximally stable (only dependencies come in)
        I = 1: maximally instable (only dependencies go out)
        
        Args:
            node_name: Name of the node
            
        Returns:
            Instability score between 0 and 1
        """
        if node_name not in self.graph:
            return 0.0
        
        fan_in = self.graph.in_degree(node_name)
        fan_out = self.graph.out_degree(node_name)
        
        total = fan_in + fan_out
        if total == 0:
            return 0.0
        
        return fan_out / total
