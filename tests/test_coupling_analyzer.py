"""
Tests for CouplingAnalyzer - Coupling metrics analysis.
"""

import pytest

from apkg.analyzer.coupling_analyzer import (
    CouplingAnalyzer,
    CouplingMetrics,
    PackageCouplingMetrics,
    analyze_coupling_from_calls
)


class TestCouplingMetrics:
    """Tests for CouplingMetrics dataclass."""
    
    def test_to_dict(self):
        """Test conversion to dictionary."""
        metrics = CouplingMetrics(
            class_name="UserService",
            cbo=8,
            afferent_coupling=3,
            efferent_coupling=5,
            instability=0.625,
            incoming_dependencies=["ControllerA", "ControllerB", "ControllerC"],
            outgoing_dependencies=["RepoA", "RepoB", "RepoC", "RepoD", "UtilE"]
        )
        
        result = metrics.to_dict()
        
        assert result["class_name"] == "UserService"
        assert result["cbo"] == 8
        assert result["afferent_coupling"] == 3
        assert result["efferent_coupling"] == 5
        assert result["instability"] == 0.625
        assert result["coupling_level"] == "medium"
    
    def test_coupling_level_low(self):
        """Test low coupling level."""
        metrics = CouplingMetrics(
            class_name="Test",
            cbo=3,
            afferent_coupling=1,
            efferent_coupling=2,
            instability=0.67,
            incoming_dependencies=["A"],
            outgoing_dependencies=["B", "C"]
        )
        assert metrics._get_coupling_level() == "low"
    
    def test_coupling_level_high(self):
        """Test high coupling level."""
        metrics = CouplingMetrics(
            class_name="Test",
            cbo=12,
            afferent_coupling=5,
            efferent_coupling=7,
            instability=0.58,
            incoming_dependencies=[],
            outgoing_dependencies=[]
        )
        assert metrics._get_coupling_level() == "high"
    
    def test_coupling_level_very_high(self):
        """Test very high coupling level."""
        metrics = CouplingMetrics(
            class_name="Test",
            cbo=20,
            afferent_coupling=8,
            efferent_coupling=12,
            instability=0.6,
            incoming_dependencies=[],
            outgoing_dependencies=[]
        )
        assert metrics._get_coupling_level() == "very_high"


class TestPackageCouplingMetrics:
    """Tests for PackageCouplingMetrics dataclass."""
    
    def test_to_dict(self):
        """Test conversion to dictionary."""
        metrics = PackageCouplingMetrics(
            package_name="com.example.service",
            abstractness=0.3,
            instability=0.6,
            distance_from_main_sequence=0.1,
            total_classes=10,
            abstract_classes=3,
            concrete_classes=7,
            afferent_coupling=4,
            efferent_coupling=6
        )
        
        result = metrics.to_dict()
        
        assert result["package_name"] == "com.example.service"
        assert result["abstractness"] == 0.3
        assert result["instability"] == 0.6
        assert result["zone"] == "main_sequence"
    
    def test_zone_of_pain(self):
        """Test zone of pain detection (concrete and unstable)."""
        metrics = PackageCouplingMetrics(
            package_name="test",
            abstractness=0.1,  # Mostly concrete
            instability=0.9,   # Very unstable
            distance_from_main_sequence=0.0,
            total_classes=10,
            abstract_classes=1,
            concrete_classes=9,
            afferent_coupling=1,
            efferent_coupling=9
        )
        assert metrics._get_zone() == "zone_of_pain"
    
    def test_zone_of_uselessness(self):
        """Test zone of uselessness detection (abstract and stable)."""
        metrics = PackageCouplingMetrics(
            package_name="test",
            abstractness=0.9,  # Mostly abstract
            instability=0.1,   # Very stable
            distance_from_main_sequence=0.0,
            total_classes=10,
            abstract_classes=9,
            concrete_classes=1,
            afferent_coupling=9,
            efferent_coupling=1
        )
        assert metrics._get_zone() == "zone_of_uselessness"
    
    def test_main_sequence(self):
        """Test main sequence detection (balanced)."""
        metrics = PackageCouplingMetrics(
            package_name="test",
            abstractness=0.5,
            instability=0.5,
            distance_from_main_sequence=0.0,
            total_classes=10,
            abstract_classes=5,
            concrete_classes=5,
            afferent_coupling=5,
            efferent_coupling=5
        )
        assert metrics._get_zone() == "main_sequence"


class TestCouplingAnalyzer:
    """Tests for CouplingAnalyzer class."""
    
    def test_initialization(self):
        """Test analyzer initialization."""
        analyzer = CouplingAnalyzer()
        assert analyzer.class_dependencies == {}
        assert analyzer.package_dependencies == {}
        assert analyzer.abstract_classes == set()
    
    def test_add_dependency(self):
        """Test adding dependencies."""
        analyzer = CouplingAnalyzer()
        analyzer.add_dependency("ClassA", "ClassB")
        
        assert "ClassA" in analyzer.class_dependencies
        assert "ClassB" in analyzer.class_dependencies["ClassA"]
    
    def test_add_dependency_ignores_self(self):
        """Test that self-dependencies are ignored."""
        analyzer = CouplingAnalyzer()
        analyzer.add_dependency("ClassA", "ClassA")
        
        # Should not add self-dependency
        assert "ClassA" not in analyzer.class_dependencies or \
               len(analyzer.class_dependencies.get("ClassA", set())) == 0
    
    def test_add_package_dependency(self):
        """Test adding package-level dependencies."""
        analyzer = CouplingAnalyzer()
        analyzer.add_dependency(
            "ClassA", "ClassB",
            "com.example.pkg1", "com.example.pkg2"
        )
        
        assert "com.example.pkg1" in analyzer.package_dependencies
        assert "com.example.pkg2" in analyzer.package_dependencies["com.example.pkg1"]
    
    def test_mark_as_abstract(self):
        """Test marking class as abstract."""
        analyzer = CouplingAnalyzer()
        analyzer.mark_as_abstract("AbstractClass")
        
        assert "AbstractClass" in analyzer.abstract_classes
    
    def test_calculate_class_coupling_simple(self):
        """Test coupling calculation for simple case."""
        analyzer = CouplingAnalyzer()
        
        # ClassA depends on ClassB and ClassC
        analyzer.add_dependency("ClassA", "ClassB")
        analyzer.add_dependency("ClassA", "ClassC")
        
        metrics = analyzer.calculate_class_coupling("ClassA")
        
        assert metrics.class_name == "ClassA"
        assert metrics.efferent_coupling == 2  # ClassA -> B, C
        assert metrics.afferent_coupling == 0  # No one depends on ClassA
        assert metrics.cbo == 2
        assert metrics.instability == 1.0  # Only outgoing dependencies
    
    def test_calculate_class_coupling_bidirectional(self):
        """Test coupling with incoming and outgoing dependencies."""
        analyzer = CouplingAnalyzer()
        
        # ClassB depends on ClassA
        analyzer.add_dependency("ClassB", "ClassA")
        analyzer.add_dependency("ClassC", "ClassA")
        
        # ClassA depends on ClassD
        analyzer.add_dependency("ClassA", "ClassD")
        
        metrics = analyzer.calculate_class_coupling("ClassA")
        
        assert metrics.efferent_coupling == 1  # ClassA -> D
        assert metrics.afferent_coupling == 2  # B, C -> ClassA
        assert metrics.cbo == 3  # B, C, D
        assert metrics.instability == pytest.approx(0.333, rel=0.01)
    
    def test_calculate_class_coupling_stable(self):
        """Test coupling for stable class (many incoming, few outgoing)."""
        analyzer = CouplingAnalyzer()
        
        # Many classes depend on Repository
        analyzer.add_dependency("ServiceA", "Repository")
        analyzer.add_dependency("ServiceB", "Repository")
        analyzer.add_dependency("ServiceC", "Repository")
        
        # Repository has no outgoing dependencies
        metrics = analyzer.calculate_class_coupling("Repository")
        
        assert metrics.afferent_coupling == 3
        assert metrics.efferent_coupling == 0
        assert metrics.instability == 0.0  # Completely stable
    
    def test_calculate_package_coupling(self):
        """Test package-level coupling calculation."""
        analyzer = CouplingAnalyzer()
        
        # Package dependencies
        analyzer.add_dependency(
            "A1", "B1",
            "pkg.a", "pkg.b"
        )
        analyzer.add_dependency(
            "A2", "B2",
            "pkg.a", "pkg.b"
        )
        
        # Mark some classes as abstract
        analyzer.mark_as_abstract("A1")
        
        classes_in_pkg_a = ["A1", "A2"]
        
        metrics = analyzer.calculate_package_coupling("pkg.a", classes_in_pkg_a)
        
        assert metrics.package_name == "pkg.a"
        assert metrics.total_classes == 2
        assert metrics.abstract_classes == 1
        assert metrics.concrete_classes == 1
        assert metrics.abstractness == 0.5
        assert metrics.efferent_coupling == 1  # pkg.a -> pkg.b
    
    def test_calculate_package_coupling_empty(self):
        """Test package coupling with no classes."""
        analyzer = CouplingAnalyzer()
        
        metrics = analyzer.calculate_package_coupling("empty.pkg", [])
        
        assert metrics.total_classes == 0
        assert metrics.abstractness == 0.0
        assert metrics.instability == 0.0
    
    def test_get_highly_coupled_classes(self):
        """Test identification of highly coupled classes."""
        analyzer = CouplingAnalyzer()
        
        # Create a highly coupled class
        for i in range(15):
            analyzer.add_dependency("GodClass", f"Dependency{i}")
        
        # Create a normally coupled class
        analyzer.add_dependency("NormalClass", "DepA")
        analyzer.add_dependency("NormalClass", "DepB")
        
        highly_coupled = analyzer.get_highly_coupled_classes(threshold=10)
        
        assert len(highly_coupled) == 1
        assert highly_coupled[0].class_name == "GodClass"
        assert highly_coupled[0].cbo >= 15
    
    def test_get_highly_coupled_classes_threshold(self):
        """Test that threshold is respected."""
        analyzer = CouplingAnalyzer()
        
        analyzer.add_dependency("ClassA", "DepA")
        analyzer.add_dependency("ClassA", "DepB")
        
        # Should not appear (CBO = 2 < threshold)
        highly_coupled = analyzer.get_highly_coupled_classes(threshold=10)
        assert len(highly_coupled) == 0
    
    def test_get_unstable_classes(self):
        """Test identification of unstable classes."""
        analyzer = CouplingAnalyzer()
        
        # Unstable: many outgoing, few incoming
        for i in range(10):
            analyzer.add_dependency("UnstableClass", f"Dep{i}")
        
        # Stable: many incoming, no outgoing
        analyzer.add_dependency("ServiceA", "StableClass")
        analyzer.add_dependency("ServiceB", "StableClass")
        
        unstable = analyzer.get_unstable_classes(threshold=0.8)
        
        assert len(unstable) >= 1
        unstable_names = [u.class_name for u in unstable]
        assert "UnstableClass" in unstable_names
        assert "StableClass" not in unstable_names
    
    def test_analyze_all_classes(self):
        """Test analysis of all classes."""
        analyzer = CouplingAnalyzer()
        
        analyzer.add_dependency("A", "B")
        analyzer.add_dependency("B", "C")
        analyzer.add_dependency("C", "D")
        
        all_metrics = analyzer.analyze_all_classes()
        
        # Should analyze all 4 classes
        assert len(all_metrics) == 4
        
        # Should be sorted by CBO descending
        cbos = [m.cbo for m in all_metrics]
        assert cbos == sorted(cbos, reverse=True)
    
    def test_get_coupling_summary(self):
        """Test coupling summary generation."""
        analyzer = CouplingAnalyzer()
        
        # Add some dependencies
        analyzer.add_dependency("A", "B")
        analyzer.add_dependency("A", "C")
        analyzer.add_dependency("B", "C")
        
        # Add highly coupled class
        for i in range(12):
            analyzer.add_dependency("God", f"D{i}")
        
        summary = analyzer.get_coupling_summary()
        
        assert "total_classes" in summary
        assert "average_cbo" in summary
        assert "max_cbo" in summary
        assert "highly_coupled_count" in summary
        assert summary["total_classes"] > 0
        assert summary["max_cbo"] == 12
        assert summary["highly_coupled_count"] == 1
    
    def test_get_coupling_summary_empty(self):
        """Test summary with no classes."""
        analyzer = CouplingAnalyzer()
        
        summary = analyzer.get_coupling_summary()
        
        assert summary["total_classes"] == 0
        assert summary["average_cbo"] == 0.0


class TestCouplingAnalysisFromCalls:
    """Tests for analyze_coupling_from_calls function."""
    
    def test_analyze_from_calls_simple(self):
        """Test coupling analysis from call data."""
        call_data = [
            {
                "caller_class": "UserController",
                "callee": "UserService.findById"
            },
            {
                "caller_class": "UserController",
                "callee": "UserService.create"
            },
            {
                "caller_class": "UserService",
                "callee": "UserRepository.save"
            }
        ]
        
        result = analyze_coupling_from_calls(call_data)
        
        assert "summary" in result
        assert "all_classes" in result
        assert "highly_coupled" in result
        assert result["summary"]["total_classes"] == 3
    
    def test_analyze_from_calls_empty(self):
        """Test with empty call data."""
        result = analyze_coupling_from_calls([])
        
        assert result["summary"]["total_classes"] == 0
        assert len(result["all_classes"]) == 0
    
    def test_analyze_from_calls_malformed(self):
        """Test with malformed call data."""
        call_data = [
            {"caller_class": "A"},  # Missing callee
            {"callee": "B"},  # Missing caller
            {}  # Empty
        ]
        
        result = analyze_coupling_from_calls(call_data)
        
        # Should handle gracefully
        assert "summary" in result
        assert result["summary"]["total_classes"] == 0
