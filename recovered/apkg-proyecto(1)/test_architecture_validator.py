"""
Tests for ArchitectureValidator - Detection of architectural violations.
"""

import pytest

try:
    import networkx as nx
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False

from apkg.analyzer.architecture_validator import (
    ArchitectureValidator,
    ArchitectureViolation,
    ViolationType,
    validate_architecture
)


@pytest.mark.skipif(not HAS_NETWORKX, reason="NetworkX not installed")
class TestArchitectureValidator:
    """Tests for ArchitectureValidator class."""
    
    def test_initialization(self):
        """Test ArchitectureValidator initialization."""
        validator = ArchitectureValidator()
        assert validator.graph is not None
        assert validator.violations == []
    
    def test_initialization_with_graph(self):
        """Test ArchitectureValidator initialization with graph."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        
        validator = ArchitectureValidator(graph)
        assert validator.graph.number_of_nodes() == 2
    
    def test_get_layer_controller(self):
        """Test layer detection for controllers."""
        validator = ArchitectureValidator()
        
        assert validator._get_layer("UserController.getUser") == "controller"
        assert validator._get_layer("OrderRestController.create") == "restcontroller"
        assert validator._get_layer("PaymentResource.process") == "resource"
    
    def test_get_layer_service(self):
        """Test layer detection for services."""
        validator = ArchitectureValidator()
        
        assert validator._get_layer("UserService.findById") == "service"
        assert validator._get_layer("OrderServiceImpl.create") == "serviceimpl"
        assert validator._get_layer("PaymentComponent.process") == "component"
    
    def test_get_layer_repository(self):
        """Test layer detection for repositories."""
        validator = ArchitectureValidator()
        
        assert validator._get_layer("UserRepository.save") == "repository"
        assert validator._get_layer("OrderDao.find") == "dao"
    
    def test_get_layer_unknown(self):
        """Test layer detection for unknown types."""
        validator = ArchitectureValidator()
        
        assert validator._get_layer("SomeRandomClass.method") is None
        assert validator._get_layer("Util.helper") == "util"
    
    def test_get_layer_level(self):
        """Test layer level calculation."""
        validator = ArchitectureValidator()
        
        assert validator._get_layer_level("controller") == 1
        assert validator._get_layer_level("service") == 2
        assert validator._get_layer_level("repository") == 3
        assert validator._get_layer_level("unknown") == 999
        assert validator._get_layer_level(None) == 999
    
    def test_detect_layer_skip_violation(self):
        """Test detection of layer skip (Controller -> Repository)."""
        graph = nx.DiGraph()
        # Controller calling Repository directly (skipping Service)
        graph.add_edge("UserController.getUser", "UserRepository.findById")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_layer_violations()
        
        assert len(violations) >= 1
        
        # Find the layer skip violation
        layer_skips = [v for v in violations if v.type == ViolationType.LAYER_SKIP]
        assert len(layer_skips) == 1
        
        violation = layer_skips[0]
        assert violation.severity == "high"
        assert "UserController.getUser" in violation.affected_nodes
        assert "UserRepository.findById" in violation.affected_nodes
    
    def test_detect_wrong_direction_violation(self):
        """Test detection of wrong dependency direction (Repository -> Service)."""
        graph = nx.DiGraph()
        # Repository calling Service (wrong direction)
        graph.add_edge("UserRepository.save", "UserService.validate")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_layer_violations()
        
        wrong_dir = [v for v in violations if v.type == ViolationType.WRONG_DIRECTION]
        assert len(wrong_dir) == 1
        
        violation = wrong_dir[0]
        assert violation.severity == "critical"
        assert "UserRepository.save" in violation.affected_nodes
    
    def test_detect_circular_dependency_simple(self):
        """Test detection of simple circular dependency."""
        graph = nx.DiGraph()
        graph.add_edge("ServiceA.method1", "ServiceB.method2")
        graph.add_edge("ServiceB.method2", "ServiceA.method1")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_circular_dependencies()
        
        assert len(violations) == 1
        
        violation = violations[0]
        assert violation.type == ViolationType.CIRCULAR_DEPENDENCY
        assert violation.severity == "high"  # 2-node cycle
        assert len(violation.affected_nodes) == 2
    
    def test_detect_circular_dependency_complex(self):
        """Test detection of complex circular dependency."""
        graph = nx.DiGraph()
        # Cycle: A -> B -> C -> D -> A
        graph.add_edge("A", "B")
        graph.add_edge("B", "C")
        graph.add_edge("C", "D")
        graph.add_edge("D", "A")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_circular_dependencies()
        
        assert len(violations) == 1
        
        violation = violations[0]
        assert len(violation.affected_nodes) == 4
        assert violation.severity in ["medium", "low"]  # Large cycle
    
    def test_detect_god_class(self):
        """Test detection of God class (too many dependencies)."""
        graph = nx.DiGraph()
        
        # Create a class with many dependencies
        god_class = "GodService.processEverything"
        for i in range(20):
            graph.add_edge(god_class, f"Dependency{i}.method")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_god_classes(max_dependencies=15)
        
        assert len(violations) == 1
        
        violation = violations[0]
        assert violation.type == ViolationType.GOD_CLASS
        assert violation.severity in ["medium", "high", "critical"]
        assert god_class in violation.affected_nodes
        assert violation.details["dependency_count"] == 20
    
    def test_detect_god_class_threshold(self):
        """Test God class detection respects threshold."""
        graph = nx.DiGraph()
        
        # Create class with exactly threshold dependencies
        normal_class = "NormalService.method"
        for i in range(10):
            graph.add_edge(normal_class, f"Dependency{i}.method")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_god_classes(max_dependencies=15)
        
        # Should not detect violation (10 < 15)
        assert len(violations) == 0
    
    def test_detect_orphan(self):
        """Test detection of orphan nodes (no connections)."""
        graph = nx.DiGraph()
        graph.add_node("OrphanClass.lonelyMethod")
        graph.add_edge("ConnectedA.method", "ConnectedB.method")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_orphans()
        
        assert len(violations) == 1
        
        violation = violations[0]
        assert violation.type == ViolationType.ORPHAN
        assert violation.severity == "low"
        assert "OrphanClass.lonelyMethod" in violation.affected_nodes
    
    def test_detect_orphan_connected_nodes(self):
        """Test that connected nodes are not detected as orphans."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B")
        graph.add_edge("C", "D")
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_orphans()
        
        # No orphans (all nodes are connected)
        assert len(violations) == 0
    
    def test_detect_tight_coupling(self):
        """Test detection of tight coupling (many calls between same pair)."""
        graph = nx.DiGraph()
        # Add edge with high weight (many calls)
        graph.add_edge("ServiceA.method", "ServiceB.method", weight=10)
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_tight_coupling(threshold=5)
        
        assert len(violations) == 1
        
        violation = violations[0]
        assert violation.type == ViolationType.TIGHT_COUPLING
        assert violation.severity == "medium"
        assert violation.details["call_count"] == 10
    
    def test_detect_tight_coupling_threshold(self):
        """Test tight coupling respects threshold."""
        graph = nx.DiGraph()
        graph.add_edge("A", "B", weight=3)
        
        validator = ArchitectureValidator(graph)
        violations = validator.detect_tight_coupling(threshold=5)
        
        # Should not detect (3 < 5)
        assert len(violations) == 0
    
    def test_validate_all(self):
        """Test complete validation with multiple violation types."""
        graph = nx.DiGraph()
        
        # Layer skip
        graph.add_edge("UserController.get", "UserRepository.find")
        
        # Circular dependency
        graph.add_edge("ServiceA.m1", "ServiceB.m2")
        graph.add_edge("ServiceB.m2", "ServiceA.m1")
        
        # God class
        for i in range(20):
            graph.add_edge("GodService.method", f"Dep{i}.m")
        
        # Orphan
        graph.add_node("OrphanClass.method")
        
        validator = ArchitectureValidator(graph)
        violations = validator.validate()
        
        # Should detect multiple violations
        assert len(violations) >= 3
        
        # Violations should be sorted by severity
        severities = [v.severity for v in violations]
        severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
        assert all(
            severity_order[severities[i]] <= severity_order[severities[i + 1]]
            for i in range(len(severities) - 1)
        )
    
    def test_get_violations_by_type(self):
        """Test filtering violations by type."""
        graph = nx.DiGraph()
        graph.add_edge("Controller", "Repository")  # Layer skip
        graph.add_edge("A", "B")
        graph.add_edge("B", "A")  # Cycle
        
        validator = ArchitectureValidator(graph)
        validator.validate()
        
        layer_violations = validator.get_violations_by_type(ViolationType.LAYER_SKIP)
        assert all(v.type == ViolationType.LAYER_SKIP for v in layer_violations)
        
        cycle_violations = validator.get_violations_by_type(ViolationType.CIRCULAR_DEPENDENCY)
        assert all(v.type == ViolationType.CIRCULAR_DEPENDENCY for v in cycle_violations)
    
    def test_get_violations_by_severity(self):
        """Test filtering violations by severity."""
        graph = nx.DiGraph()
        # Create violations of different severities
        graph.add_edge("Repository.m", "Service.m")  # Critical (wrong direction)
        for i in range(20):
            graph.add_edge("God.m", f"D{i}.m")  # High/Critical (god class)
        
        validator = ArchitectureValidator(graph)
        validator.validate()
        
        critical = validator.get_violations_by_severity("critical")
        assert all(v.severity == "critical" for v in critical)
        assert len(critical) >= 1
    
    def test_get_summary(self):
        """Test violation summary generation."""
        graph = nx.DiGraph()
        # Multiple violations
        graph.add_edge("Controller", "Repository")
        graph.add_edge("Repository.m", "Service.m")
        graph.add_edge("A", "B")
        graph.add_edge("B", "A")
        
        validator = ArchitectureValidator(graph)
        validator.validate()
        summary = validator.get_summary()
        
        assert "total" in summary
        assert "by_type" in summary
        assert "by_severity" in summary
        assert "critical_count" in summary
        assert "has_critical" in summary
        
        assert summary["total"] > 0
        assert isinstance(summary["by_type"], dict)
        assert isinstance(summary["by_severity"], dict)
    
    def test_get_summary_no_violations(self):
        """Test summary with no violations."""
        graph = nx.DiGraph()
        # Valid architecture: Controller -> Service -> Repository
        graph.add_edge("UserController.get", "UserService.find")
        graph.add_edge("UserService.find", "UserRepository.findById")
        
        validator = ArchitectureValidator(graph)
        validator.validate()
        summary = validator.get_summary()
        
        assert summary["total"] == 0
        assert summary["by_type"] == {}
        assert summary["by_severity"] == {}
        assert summary["critical_count"] == 0
        assert summary["has_critical"] is False
    
    def test_violation_to_dict(self):
        """Test ArchitectureViolation to_dict conversion."""
        violation = ArchitectureViolation(
            type=ViolationType.LAYER_SKIP,
            severity="high",
            message="Test violation",
            affected_nodes=["A", "B"],
            details={"key": "value"}
        )
        
        result = violation.to_dict()
        
        assert result["type"] == "layer_skip"
        assert result["severity"] == "high"
        assert result["message"] == "Test violation"
        assert result["affected_nodes"] == ["A", "B"]
        assert result["details"] == {"key": "value"}
    
    def test_validate_architecture_function(self):
        """Test validate_architecture convenience function."""
        graph = nx.DiGraph()
        graph.add_edge("Controller", "Repository")
        
        result = validate_architecture(graph)
        
        assert "violations" in result
        assert "summary" in result
        assert isinstance(result["violations"], list)
        assert isinstance(result["summary"], dict)
        assert len(result["violations"]) > 0
    
    def test_empty_graph(self):
        """Test validation on empty graph."""
        validator = ArchitectureValidator()
        violations = validator.validate()
        
        assert violations == []
    
    def test_single_node(self):
        """Test validation with single node."""
        graph = nx.DiGraph()
        graph.add_node("SingleNode.method")
        
        validator = ArchitectureValidator(graph)
        violations = validator.validate()
        
        # Should detect orphan
        orphans = [v for v in violations if v.type == ViolationType.ORPHAN]
        assert len(orphans) == 1
    
    def test_valid_layered_architecture(self):
        """Test validation passes for valid layered architecture."""
        graph = nx.DiGraph()
        # Valid flow: Controller -> Service -> Repository
        graph.add_edge("UserController.getUser", "UserService.findById")
        graph.add_edge("UserService.findById", "UserRepository.findById")
        
        graph.add_edge("OrderController.create", "OrderService.create")
        graph.add_edge("OrderService.create", "OrderRepository.save")
        
        validator = ArchitectureValidator(graph)
        violations = validator.validate()
        
        # Should have no critical violations
        critical = [v for v in violations if v.severity == "critical"]
        assert len(critical) == 0
        
        # Should have no layer violations
        layer_violations = [
            v for v in violations
            if v.type in [ViolationType.LAYER_SKIP, ViolationType.WRONG_DIRECTION]
        ]
        assert len(layer_violations) == 0


@pytest.mark.skipif(HAS_NETWORKX, reason="Test only when NetworkX not installed")
def test_missing_networkx():
    """Test that missing NetworkX raises appropriate error."""
    with pytest.raises(ImportError):
        ArchitectureValidator()
