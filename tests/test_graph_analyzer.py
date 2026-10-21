"""
Tests for GraphAnalyzer - Advanced graph analysis with NetworkX.
"""

import pytest

try:
    import networkx as nx
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False

from apkg.analyzer.graph_analyzer import GraphAnalyzer, analyze_graph


@pytest.mark.skipif(not HAS_NETWORKX, reason="NetworkX not installed")
class TestGraphAnalyzer:
    """Tests for GraphAnalyzer class."""
    
    def test_initialization(self):
        """Test GraphAnalyzer initialization."""
        analyzer = GraphAnalyzer()
        assert analyzer.graph is not None
        assert analyzer.graph.number_of_nodes() == 0
    
    def test_initialization_with_graph(self):
        """Test GraphAnalyzer initialization with existing graph."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        
        analyzer = GraphAnalyzer(graph)
        assert analyzer.graph.number_of_nodes() == 2
        assert analyzer.graph.number_of_edges() == 1
    
    def test_detect_cycles_simple(self):
        """Test cycle detection with simple cycle."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        graph.add_edge("C", "A")  # Cycle: A -> B -> C -> A
        
        analyzer = GraphAnalyzer(graph)
        cycles = analyzer.detect_cycles()
        
        assert len(cycles) == 1
        assert len(cycles[0]) == 3
        assert set(cycles[0]) == {"A", "B", "C"}
    
    def test_detect_cycles_multiple(self):
        """Test cycle detection with multiple cycles."""
        graph = nx.DiGraph()
        # Cycle 1: A -> B -> C -> A
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        graph.add_edge("C", "A")
        
        # Cycle 2: D -> E -> D
        graph.add_edge("D", "E")
        graph.add_edge("E", "D")
        
        analyzer = GraphAnalyzer(graph)
        cycles = analyzer.detect_cycles()
        
        assert len(cycles) == 2
    
    def test_detect_cycles_no_cycles(self):
        """Test cycle detection with no cycles (DAG)."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        graph.add_edge("A", "C")  # DAG
        
        analyzer = GraphAnalyzer(graph)
        cycles = analyzer.detect_cycles()
        
        assert len(cycles) == 0
    
    def test_calculate_centrality_simple(self):
        """Test centrality calculation on simple graph."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        graph.add_edge("A", "C")
        
        analyzer = GraphAnalyzer(graph)
        centrality = analyzer.calculate_centrality()
        
        assert "A" in centrality
        assert "B" in centrality
        assert "C" in centrality
        
        # A should have higher out-degree
        assert centrality["A"]["out_degree"] == 2
        assert centrality["B"]["out_degree"] == 1
        assert centrality["C"]["out_degree"] == 0
        
        # C should have higher in-degree
        assert centrality["C"]["in_degree"] == 2
        assert centrality["B"]["in_degree"] == 1
        assert centrality["A"]["in_degree"] == 0
    
    def test_calculate_centrality_empty_graph(self):
        """Test centrality calculation on empty graph."""
        analyzer = GraphAnalyzer()
        centrality = analyzer.calculate_centrality()
        
        assert centrality == {}
    
    def test_identify_hotspots(self):
        """Test hotspot identification."""
        graph = nx.DiGraph()
        # Create hub node (high out-degree)
        graph.add_edge("Hub", "A")
        graph.add_edge("Hub", "B")
        graph.add_edge("Hub", "C")
        graph.add_edge("Hub", "D")
        
        # Create sink node (high in-degree)
        graph.add_edge("A", "Sink")
        graph.add_edge("B", "Sink")
        graph.add_edge("C", "Sink")
        
        analyzer = GraphAnalyzer(graph)
        hotspots = analyzer.identify_hotspots(top_n=5)
        
        assert len(hotspots) > 0
        
        # Hub and Sink should be in top hotspots
        hotspot_nodes = [h["node"] for h in hotspots]
        assert "Hub" in hotspot_nodes or "Sink" in hotspot_nodes
        
        # Check hotspot structure
        first_hotspot = hotspots[0]
        assert "node" in first_hotspot
        assert "score" in first_hotspot
        assert "pagerank" in first_hotspot
        assert "in_degree" in first_hotspot
        assert "out_degree" in first_hotspot
    
    def test_identify_hotspots_empty(self):
        """Test hotspot identification on empty graph."""
        analyzer = GraphAnalyzer()
        hotspots = analyzer.identify_hotspots()
        
        assert hotspots == []
    
    def test_find_communities_simple(self):
        """Test community detection on simple graph."""
        graph = nx.DiGraph()
        # Community 1
        graph.add_edge("A1", "A2")
        graph.add_edge("A2", "A3")
        graph.add_edge("A3", "A1")
        
        # Community 2
        graph.add_edge("B1", "B2")
        graph.add_edge("B2", "B3")
        
        # Link between communities
        graph.add_edge("A1", "B1")
        
        analyzer = GraphAnalyzer(graph)
        communities = analyzer.find_communities()
        
        # Should find at least 1 community
        assert len(communities) >= 1
        
        # Communities should contain multiple nodes
        for comm in communities:
            assert len(comm) >= 2
    
    def test_find_communities_empty(self):
        """Test community detection on empty graph."""
        analyzer = GraphAnalyzer()
        communities = analyzer.find_communities()
        
        assert communities == []
    
    def test_find_critical_paths(self):
        """Test critical path finding between layers."""
        graph = nx.DiGraph()
        # Controller -> Service -> Repository
        graph.add_edge("UserController.getUser", "UserService.findById")
        graph.add_edge("UserService.findById", "UserRepository.findById")
        
        analyzer = GraphAnalyzer(graph)
        paths = analyzer.find_critical_paths(
            from_layer="controller",
            to_layer="repository",
            max_paths=5
        )
        
        # Should find at least one path
        assert len(paths) >= 1
        
        # Path should start with controller and end with repository
        if paths:
            path = paths[0]
            assert "controller" in path[0].lower()
            assert "repository" in path[-1].lower()
    
    def test_find_critical_paths_no_match(self):
        """Test critical path finding with no matching nodes."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        
        analyzer = GraphAnalyzer(graph)
        paths = analyzer.find_critical_paths(
            from_layer="controller",
            to_layer="repository"
        )
        
        assert paths == []
    
    def test_calculate_graph_metrics_simple(self):
        """Test graph metrics calculation."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        graph.add_edge("A", "C")
        
        analyzer = GraphAnalyzer(graph)
        metrics = analyzer.calculate_graph_metrics()
        
        assert metrics["nodes"] == 3
        assert metrics["edges"] == 3
        assert "density" in metrics
        assert "average_degree" in metrics
        assert "is_connected" in metrics
    
    def test_calculate_graph_metrics_empty(self):
        """Test graph metrics on empty graph."""
        analyzer = GraphAnalyzer()
        metrics = analyzer.calculate_graph_metrics()
        
        assert metrics["nodes"] == 0
        assert metrics["edges"] == 0
        assert metrics["density"] == 0.0
        assert metrics["average_degree"] == 0.0
        assert metrics["is_connected"] is False
    
    def test_analyze_complete(self):
        """Test complete analysis."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        graph.add_edge("C", "A")  # Cycle
        
        analyzer = GraphAnalyzer(graph)
        analysis = analyzer.analyze()
        
        assert "metrics" in analysis
        assert "cycles" in analysis
        assert "hotspots" in analysis
        assert "centrality" in analysis
        assert "communities" in analysis
        
        # Should detect the cycle
        assert len(analysis["cycles"]) > 0
    
    def test_analyze_graph_function(self):
        """Test analyze_graph convenience function."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        
        analysis = analyze_graph(graph)
        
        assert "metrics" in analysis
        assert "cycles" in analysis
        assert "hotspots" in analysis
        assert analysis["metrics"]["nodes"] == 3
        assert analysis["metrics"]["edges"] == 2
    
    def test_large_graph_performance(self):
        """Test analyzer performance on larger graph."""
        graph = nx.DiGraph()
        
        # Create graph with 50 nodes
        for i in range(50):
            for j in range(i + 1, min(i + 5, 50)):
                graph.add_edge(f"Node{i}", f"Node{j}")
        
        analyzer = GraphAnalyzer(graph)
        
        # Should complete without errors
        cycles = analyzer.detect_cycles(max_cycles=10)
        hotspots = analyzer.identify_hotspots(top_n=10)
        metrics = analyzer.calculate_graph_metrics()
        
        assert metrics["nodes"] == 50
        assert len(hotspots) <= 10
        assert isinstance(cycles, list)
    
    def test_weighted_graph(self):
        """Test analyzer with weighted edges."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B", weight=5)
        graph.add_edge("B", "C", weight=3)
        graph.add_edge("A", "C", weight=1)
        
        analyzer = GraphAnalyzer(graph)
        centrality = analyzer.calculate_centrality()
        
        # Should handle weighted edges
        assert "A" in centrality
        assert centrality["A"]["out_degree"] == 2
    
    def test_self_loop(self):
        """Test analyzer with self-loops."""
        graph = nx.DiGraph()
        graph.add_edge("A", "A")  # Self-loop
        graph.add_edge("A", "B")
        
        analyzer = GraphAnalyzer(graph)
        cycles = analyzer.detect_cycles()
        
        # Self-loops should be filtered out
        assert all(len(cycle) > 1 for cycle in cycles)
    
    def test_disconnected_components(self):
        """Test analyzer with disconnected graph."""
        graph = nx.DiGraph()
        # Component 1
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        
        # Component 2 (disconnected)
        graph.add_edge("X", "Y")
        graph.add_edge("Y", "Z")
        
        analyzer = GraphAnalyzer(graph)
        metrics = analyzer.calculate_graph_metrics()
        
        assert metrics["nodes"] == 6
        assert metrics["is_connected"] is False
        assert metrics.get("number_of_components", 0) == 2


@pytest.mark.skipif(HAS_NETWORKX, reason="Test only when NetworkX not installed")
def test_missing_networkx():
    """Test that missing NetworkX raises appropriate error."""
    with pytest.raises(ImportError):
        GraphAnalyzer()
