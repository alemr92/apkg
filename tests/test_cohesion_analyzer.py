"""
Tests for CohesionAnalyzer - Cohesion metrics analysis.
"""

import pytest

from apkg.analyzer.cohesion_analyzer import (
    CohesionAnalyzer,
    CohesionMetrics,
    analyze_cohesion_from_parser_output
)


class TestCohesionMetrics:
    """Tests for CohesionMetrics dataclass."""
    
    def test_to_dict(self):
        """Test conversion to dictionary."""
        metrics = CohesionMetrics(
            class_name="UserService",
            lcom=5,
            lcom4=2,
            tcc=0.6,
            total_methods=5,
            total_attributes=3,
            methods_using_attributes={
                "method1": ["attr1", "attr2"],
                "method2": ["attr2", "attr3"]
            },
            attributes_usage_count={"attr1": 2, "attr2": 3, "attr3": 1}
        )
        
        result = metrics.to_dict()
        
        assert result["class_name"] == "UserService"
        assert result["lcom"] == 5
        assert result["lcom4"] == 2
        assert result["tcc"] == 0.6
        assert result["cohesion_level"] == "medium"
        assert "methods_per_attribute" in result
    
    def test_cohesion_level_high(self):
        """Test high cohesion level (LCOM4 = 1)."""
        metrics = CohesionMetrics(
            class_name="Test",
            lcom=0,
            lcom4=1,
            tcc=0.9,
            total_methods=3,
            total_attributes=2,
            methods_using_attributes={},
            attributes_usage_count={}
        )
        assert metrics._get_cohesion_level() == "high"
    
    def test_cohesion_level_low(self):
        """Test low cohesion level (LCOM4 = 3-4)."""
        metrics = CohesionMetrics(
            class_name="Test",
            lcom=10,
            lcom4=4,
            tcc=0.2,
            total_methods=10,
            total_attributes=8,
            methods_using_attributes={},
            attributes_usage_count={}
        )
        assert metrics._get_cohesion_level() == "low"
    
    def test_cohesion_level_very_low(self):
        """Test very low cohesion level (LCOM4 > 4)."""
        metrics = CohesionMetrics(
            class_name="Test",
            lcom=20,
            lcom4=6,
            tcc=0.1,
            total_methods=15,
            total_attributes=12,
            methods_using_attributes={},
            attributes_usage_count={}
        )
        assert metrics._get_cohesion_level() == "very_low"
    
    def test_average_methods_per_attribute(self):
        """Test average methods per attribute calculation."""
        metrics = CohesionMetrics(
            class_name="Test",
            lcom=0,
            lcom4=1,
            tcc=0.8,
            total_methods=4,
            total_attributes=2,
            methods_using_attributes={},
            attributes_usage_count={"attr1": 3, "attr2": 1}  # Total: 4, Avg: 2.0
        )
        assert metrics._average_methods_per_attribute() == 2.0


class TestCohesionAnalyzer:
    """Tests for CohesionAnalyzer class."""
    
    def test_initialization(self):
        """Test analyzer initialization."""
        analyzer = CohesionAnalyzer()
        assert analyzer is not None
    
    def test_calculate_lcom_simple(self):
        """Test LCOM calculation for simple case."""
        analyzer = CohesionAnalyzer()
        
        # Two methods, each using different attributes (no sharing)
        methods_attrs = {
            "method1": {"attr1", "attr2"},
            "method2": {"attr3", "attr4"}
        }
        
        lcom = analyzer.calculate_lcom(methods_attrs)
        
        # P = 1 (pair that doesn't share)
        # Q = 0 (no pairs share)
        # LCOM = max(0, P - Q) = 1
        assert lcom == 1
    
    def test_calculate_lcom_high_cohesion(self):
        """Test LCOM for high cohesion (all methods share attributes)."""
        analyzer = CohesionAnalyzer()
        
        # All methods use the same attribute
        methods_attrs = {
            "method1": {"attr1"},
            "method2": {"attr1"},
            "method3": {"attr1"}
        }
        
        lcom = analyzer.calculate_lcom(methods_attrs)
        
        # All pairs share attr1
        # P = 0, Q = 3
        # LCOM = max(0, 0 - 3) = 0
        assert lcom == 0
    
    def test_calculate_lcom_low_cohesion(self):
        """Test LCOM for low cohesion."""
        analyzer = CohesionAnalyzer()
        
        # Four methods, two groups with no overlap
        methods_attrs = {
            "method1": {"attr1"},
            "method2": {"attr1"},
            "method3": {"attr2"},
            "method4": {"attr2"}
        }
        
        lcom = analyzer.calculate_lcom(methods_attrs)
        
        # Pairs: (1,2) share, (3,4) share, others don't
        # Q = 2, P = 4
        # LCOM = max(0, 4 - 2) = 2
        assert lcom == 2
    
    def test_calculate_lcom_single_method(self):
        """Test LCOM with single method."""
        analyzer = CohesionAnalyzer()
        
        methods_attrs = {"method1": {"attr1"}}
        
        lcom = analyzer.calculate_lcom(methods_attrs)
        
        # No pairs to compare
        assert lcom == 0
    
    def test_calculate_lcom4_single_component(self):
        """Test LCOM4 for high cohesion (single component)."""
        analyzer = CohesionAnalyzer()
        
        # All methods connected via shared attributes
        methods_attrs = {
            "method1": {"attr1", "attr2"},
            "method2": {"attr2", "attr3"},
            "method3": {"attr3", "attr1"}
        }
        
        lcom4 = analyzer.calculate_lcom4(methods_attrs)
        
        # All methods form one connected component
        assert lcom4 == 1
    
    def test_calculate_lcom4_multiple_components(self):
        """Test LCOM4 for low cohesion (multiple components)."""
        analyzer = CohesionAnalyzer()
        
        # Two disconnected groups
        methods_attrs = {
            "method1": {"attr1"},
            "method2": {"attr1"},
            "method3": {"attr2"},
            "method4": {"attr2"}
        }
        
        lcom4 = analyzer.calculate_lcom4(methods_attrs)
        
        # Two separate components
        assert lcom4 == 2
    
    def test_calculate_lcom4_with_method_calls(self):
        """Test LCOM4 considering method calls."""
        analyzer = CohesionAnalyzer()
        
        # Two groups by attributes, but connected by method call
        methods_attrs = {
            "method1": {"attr1"},
            "method2": {"attr1"},
            "method3": {"attr2"}
        }
        
        # method2 calls method3 (creates connection)
        method_calls = {
            "method2": {"method3"}
        }
        
        lcom4 = analyzer.calculate_lcom4(methods_attrs, method_calls)
        
        # Should be 1 component (connected via call)
        assert lcom4 == 1
    
    def test_calculate_lcom4_empty(self):
        """Test LCOM4 with no methods."""
        analyzer = CohesionAnalyzer()
        
        lcom4 = analyzer.calculate_lcom4({})
        
        assert lcom4 == 0
    
    def test_calculate_lcom4_single_method(self):
        """Test LCOM4 with single method."""
        analyzer = CohesionAnalyzer()
        
        lcom4 = analyzer.calculate_lcom4({"method1": {"attr1"}})
        
        assert lcom4 == 1
    
    def test_calculate_tcc_perfect(self):
        """Test TCC for perfect cohesion."""
        analyzer = CohesionAnalyzer()
        
        # All methods share all attributes
        methods_attrs = {
            "method1": {"attr1", "attr2"},
            "method2": {"attr1", "attr2"},
            "method3": {"attr1", "attr2"}
        }
        
        tcc = analyzer.calculate_tcc(methods_attrs)
        
        # All pairs are connected
        assert tcc == 1.0
    
    def test_calculate_tcc_no_cohesion(self):
        """Test TCC for no cohesion."""
        analyzer = CohesionAnalyzer()
        
        # No methods share attributes
        methods_attrs = {
            "method1": {"attr1"},
            "method2": {"attr2"},
            "method3": {"attr3"}
        }
        
        tcc = analyzer.calculate_tcc(methods_attrs)
        
        # No pairs are connected
        assert tcc == 0.0
    
    def test_calculate_tcc_partial(self):
        """Test TCC for partial cohesion."""
        analyzer = CohesionAnalyzer()
        
        # Some methods share, some don't
        methods_attrs = {
            "method1": {"attr1"},
            "method2": {"attr1"},
            "method3": {"attr2"}
        }
        
        tcc = analyzer.calculate_tcc(methods_attrs)
        
        # Only 1 pair out of 3 shares attributes
        # NP = 1, NP_max = 3
        assert tcc == pytest.approx(0.333, rel=0.01)
    
    def test_calculate_tcc_single_method(self):
        """Test TCC with single method."""
        analyzer = CohesionAnalyzer()
        
        tcc = analyzer.calculate_tcc({"method1": {"attr1"}})
        
        # Trivially cohesive
        assert tcc == 1.0
    
    def test_analyze_class_complete(self):
        """Test complete class analysis."""
        analyzer = CohesionAnalyzer()
        
        methods_attrs = {
            "method1": {"attr1", "attr2"},
            "method2": {"attr2", "attr3"},
            "method3": {"attr3"}
        }
        
        metrics = analyzer.analyze_class("TestClass", methods_attrs)
        
        assert metrics.class_name == "TestClass"
        assert metrics.total_methods == 3
        assert metrics.total_attributes == 3
        assert metrics.lcom >= 0
        assert metrics.lcom4 >= 1
        assert 0.0 <= metrics.tcc <= 1.0
    
    def test_analyze_class_with_method_calls(self):
        """Test analysis including method calls."""
        analyzer = CohesionAnalyzer()
        
        methods_attrs = {
            "method1": {"attr1"},
            "method2": {"attr2"}
        }
        
        method_calls = {
            "method1": {"method2"}
        }
        
        metrics = analyzer.analyze_class(
            "TestClass",
            methods_attrs,
            method_calls
        )
        
        # Should improve cohesion due to method call
        assert metrics.lcom4 == 1
    
    def test_analyze_class_attributes_usage(self):
        """Test that attribute usage is tracked correctly."""
        analyzer = CohesionAnalyzer()
        
        methods_attrs = {
            "method1": {"attr1", "attr2"},
            "method2": {"attr1"},
            "method3": {"attr1"}
        }
        
        metrics = analyzer.analyze_class("TestClass", methods_attrs)
        
        # attr1 used by 3 methods, attr2 by 1
        assert metrics.attributes_usage_count["attr1"] == 3
        assert metrics.attributes_usage_count["attr2"] == 1
    
    def test_get_low_cohesion_classes(self):
        """Test identification of low cohesion classes."""
        analyzer = CohesionAnalyzer()
        
        classes_data = {
            "HighCohesion": {
                "m1": {"a1"},
                "m2": {"a1"}
            },
            "LowCohesion1": {
                "m1": {"a1"},
                "m2": {"a2"},
                "m3": {"a3"},
                "m4": {"a4"}
            },
            "LowCohesion2": {
                "m1": {"a1"},
                "m2": {"a2"},
                "m3": {"a3"}
            }
        }
        
        low_cohesion = analyzer.get_low_cohesion_classes(classes_data, lcom4_threshold=3)
        
        # Should find LowCohesion1 and LowCohesion2
        assert len(low_cohesion) >= 1
        low_names = [m.class_name for m in low_cohesion]
        assert "HighCohesion" not in low_names
    
    def test_get_low_cohesion_classes_sorted(self):
        """Test that low cohesion classes are sorted by LCOM4."""
        analyzer = CohesionAnalyzer()
        
        classes_data = {
            "Class1": {f"m{i}": {f"a{i}"} for i in range(3)},  # LCOM4 = 3
            "Class2": {f"m{i}": {f"a{i}"} for i in range(5)}   # LCOM4 = 5
        }
        
        low_cohesion = analyzer.get_low_cohesion_classes(classes_data, lcom4_threshold=2)
        
        # Should be sorted by LCOM4 descending
        assert len(low_cohesion) == 2
        assert low_cohesion[0].lcom4 >= low_cohesion[1].lcom4
    
    def test_get_low_cohesion_classes_empty(self):
        """Test with no classes."""
        analyzer = CohesionAnalyzer()
        
        low_cohesion = analyzer.get_low_cohesion_classes({})
        
        assert low_cohesion == []


class TestCohesionAnalysisFromParserOutput:
    """Tests for analyze_cohesion_from_parser_output function."""
    
    def test_analyze_from_parser_output_simple(self):
        """Test cohesion analysis from parser output."""
        parser_output = {
            "classes": [
                {
                    "name": "UserService",
                    "methods": [
                        {"name": "findById"},
                        {"name": "create"}
                    ],
                    "attributes": [
                        {"name": "userRepository"},
                        {"name": "validator"}
                    ]
                },
                {
                    "name": "OrderService",
                    "methods": [
                        {"name": "processOrder"}
                    ],
                    "attributes": [
                        {"name": "orderRepo"}
                    ]
                }
            ]
        }
        
        result = analyze_cohesion_from_parser_output(parser_output)
        
        assert "summary" in result
        assert "all_classes" in result
        assert "low_cohesion" in result
        assert result["summary"]["total_classes_analyzed"] == 2
    
    def test_analyze_from_parser_output_no_methods(self):
        """Test with classes that have no methods."""
        parser_output = {
            "classes": [
                {
                    "name": "EmptyClass",
                    "methods": [],
                    "attributes": [{"name": "attr1"}]
                }
            ]
        }
        
        result = analyze_cohesion_from_parser_output(parser_output)
        
        # Should skip classes without methods
        assert result["summary"]["total_classes_analyzed"] == 0
    
    def test_analyze_from_parser_output_empty(self):
        """Test with empty parser output."""
        result = analyze_cohesion_from_parser_output({"classes": []})
        
        assert result["summary"]["total_classes_analyzed"] == 0
        assert result["summary"]["average_lcom4"] == 0.0
    
    def test_analyze_from_parser_output_summary(self):
        """Test that summary statistics are calculated."""
        parser_output = {
            "classes": [
                {
                    "name": "Class1",
                    "methods": [{"name": "m1"}, {"name": "m2"}],
                    "attributes": [{"name": "a1"}]
                },
                {
                    "name": "Class2",
                    "methods": [{"name": "m1"}],
                    "attributes": [{"name": "a1"}]
                }
            ]
        }
        
        result = analyze_cohesion_from_parser_output(parser_output)
        
        summary = result["summary"]
        assert "average_lcom4" in summary
        assert "average_tcc" in summary
        assert "low_cohesion_count" in summary
        assert summary["average_lcom4"] >= 0.0
        assert 0.0 <= summary["average_tcc"] <= 1.0


class TestExtractMethodAttributeUsage:
    """Tests for extract_method_attribute_usage function."""
    
    def test_placeholder(self):
        """
        Placeholder test for AST-based attribute extraction.
        
        This would require tree-sitter setup and is tested indirectly
        through parser integration tests.
        """
        # This function requires tree-sitter AST nodes
        # Full testing would be done in integration tests
        pass
