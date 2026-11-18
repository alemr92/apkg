"""
Tests for SmellEngine and smell detection system.
"""

import pytest

from apkg.smells import Smell, SmellSeverity, SmellType
from apkg.smells.smell_engine import SmellEngine, detect_smells


class TestSmellEngine:
    """Tests for SmellEngine class."""
    
    def test_initialization(self):
        """Test engine initialization."""
        engine = SmellEngine()
        assert len(engine.detectors) > 0  # Should have default detectors
    
    def test_detect_all_empty_model(self):
        """Test detection on empty model."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": []
            }
        }
        
        result = engine.detect_all(model)
        
        assert "smells" in result
        assert "summary" in result
        assert "by_type" in result
        assert "by_severity" in result
        assert result["total_count"] >= 0
    
    def test_detect_all_with_god_class(self):
        """Test detection with god class."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [
                    {
                        "name": "HugeService",
                        "lines_of_code": 600,  # Over limit
                        "methods": [{"name": f"method{i}"} for i in range(25)],  # 25 methods
                        "file": "HugeService.java"
                    }
                ],
                "repositories": []
            }
        }
        
        result = engine.detect_all(model)
        
        assert result["total_count"] > 0
        # Should detect god class
        god_class_smells = [
            s for s in result["smells"]
            if s["type"] == "god_class"
        ]
        assert len(god_class_smells) > 0
    
    def test_detect_all_with_long_method(self):
        """Test detection with long method."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [
                    {
                        "name": "TestService",
                        "lines_of_code": 100,
                        "methods": [
                            {
                                "name": "processData",
                                "lines_of_code": 80,  # Very long
                                "complexity": {
                                    "cyclomatic_complexity": 15  # Complex
                                }
                            }
                        ],
                        "file": "TestService.java"
                    }
                ],
                "repositories": []
            }
        }
        
        result = engine.detect_all(model)
        
        # Should detect long method
        long_method_smells = [
            s for s in result["smells"]
            if s["type"] == "long_method"
        ]
        assert len(long_method_smells) > 0
    
    def test_detect_all_with_cyclic_dependency(self):
        """Test detection with cyclic dependency."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": []
            },
            "call_graph": {
                "cycles": [
                    ["ServiceA.method1", "ServiceB.method2", "ServiceA.method1"]
                ]
            }
        }
        
        result = engine.detect_all(model)
        
        # Should detect cyclic dependency
        cyclic_smells = [
            s for s in result["smells"]
            if s["type"] == "cyclic_dependency"
        ]
        assert len(cyclic_smells) > 0
    
    def test_detect_all_with_layer_violation(self):
        """Test detection with layer violation."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": []
            },
            "call_graph": {
                "architecture_validation": {
                    "violations": [
                        {
                            "type": "layer_skip",
                            "affected_nodes": ["UserController", "UserRepository"],
                            "details": {
                                "source_layer": "controller",
                                "target_layer": "repository",
                                "expected_intermediate": "service"
                            }
                        }
                    ]
                }
            }
        }
        
        result = engine.detect_all(model)
        
        # Should detect layer violation
        layer_smells = [
            s for s in result["smells"]
            if s["type"] == "layer_violation"
        ]
        assert len(layer_smells) > 0
    
    def test_summary_generation(self):
        """Test summary statistics."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [
                    {
                        "name": "Service1",
                        "lines_of_code": 600,
                        "methods": [{"name": f"m{i}"} for i in range(25)]
                    }
                ],
                "repositories": []
            },
            "call_graph": {
                "cycles": [
                    ["A", "B", "A"]
                ]
            }
        }
        
        result = engine.detect_all(model)
        summary = result["summary"]
        
        assert "critical" in summary
        assert "high" in summary
        assert "medium" in summary
        assert "low" in summary
        assert sum(summary.values()) == result["total_count"]
    
    def test_by_severity_grouping(self):
        """Test grouping by severity."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [
                    {
                        "name": "Service1",
                        "lines_of_code": 600,
                        "methods": [{"name": f"m{i}"} for i in range(25)]
                    }
                ],
                "repositories": []
            }
        }
        
        result = engine.detect_all(model)
        by_severity = result["by_severity"]
        
        assert "critical" in by_severity
        assert "high" in by_severity
        assert isinstance(by_severity["high"], list)
    
    def test_by_type_grouping(self):
        """Test grouping by type."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [
                    {
                        "name": "Service1",
                        "lines_of_code": 600,
                        "methods": [{"name": f"m{i}"} for i in range(25)]
                    }
                ],
                "repositories": []
            }
        }
        
        result = engine.detect_all(model)
        by_type = result["by_type"]
        
        assert isinstance(by_type, dict)
        if "god_class" in by_type:
            assert by_type["god_class"] > 0
    
    def test_critical_smells_extraction(self):
        """Test extraction of critical smells."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": []
            },
            "call_graph": {
                "cycles": [
                    ["A", "B", "A"]  # Critical: cyclic dependency
                ]
            }
        }
        
        result = engine.detect_all(model)
        critical = result["critical"]
        
        assert isinstance(critical, list)
        assert len(critical) <= 10  # Should limit to 10
    
    def test_get_recommendations(self):
        """Test recommendation generation."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [],
                "services": [
                    {
                        "name": "Service1",
                        "lines_of_code": 1200,  # Very large
                        "methods": [{"name": f"m{i}"} for i in range(50)]  # Many methods
                    }
                ],
                "repositories": []
            }
        }
        
        recommendations = engine.get_recommendations(model, max_recommendations=3)
        
        assert isinstance(recommendations, list)
        assert len(recommendations) <= 3
        
        if recommendations:
            rec = recommendations[0]
            assert "priority" in rec
            assert "entity" in rec
            assert "recommendation" in rec
            assert "severity" in rec
    
    def test_detect_smells_function(self):
        """Test convenience function."""
        model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": []
            }
        }
        
        result = detect_smells(model)
        
        assert "smells" in result
        assert "summary" in result
        assert "total_count" in result
    
    def test_multiple_smells_same_entity(self):
        """Test detecting multiple smells in same entity."""
        engine = SmellEngine()
        model = {
            "entities": {
                "controllers": [
                    {
                        "name": "ProblematicController",
                        "lines_of_code": 800,  # God class
                        "methods": [
                            {
                                "name": f"method{i}",
                                "lines_of_code": 60,  # Long method
                                "complexity": {
                                    "cyclomatic_complexity": 12  # Complex
                                }
                            }
                            for i in range(30)
                        ],
                        "file": "ProblematicController.java"
                    }
                ],
                "services": [],
                "repositories": []
            }
        }
        
        result = engine.detect_all(model)
        
        # Should detect both god class and multiple long methods
        assert result["total_count"] > 1
        
        smell_types = set(s["type"] for s in result["smells"])
        assert len(smell_types) > 1  # Multiple types detected


class TestSmellDataClass:
    """Tests for Smell dataclass."""
    
    def test_smell_creation(self):
        """Test creating a smell."""
        smell = Smell(
            type=SmellType.GOD_CLASS,
            entity="TestClass",
            description="Test smell",
            severity=SmellSeverity.HIGH,
            recommendation="Refactor"
        )
        
        assert smell.type == SmellType.GOD_CLASS
        assert smell.entity == "TestClass"
        assert smell.severity == SmellSeverity.HIGH
    
    def test_smell_to_dict(self):
        """Test smell serialization."""
        smell = Smell(
            type=SmellType.LONG_METHOD,
            entity="TestClass.method",
            description="Method too long",
            severity=SmellSeverity.MEDIUM,
            recommendation="Extract methods",
            file_path="Test.java",
            affected_lines=[10, 100],
            metrics={"lines": 90}
        )
        
        result = smell.to_dict()
        
        assert result["type"] == "long_method"
        assert result["entity"] == "TestClass.method"
        assert result["severity"] == "medium"
        assert result["file_path"] == "Test.java"
        assert result["affected_lines"] == [10, 100]
        assert result["metrics"]["lines"] == 90
    
    def test_smell_repr(self):
        """Test smell string representation."""
        smell = Smell(
            type=SmellType.FAT_CONTROLLER,
            entity="UserController",
            description="Controller with business logic",
            severity=SmellSeverity.CRITICAL,
            recommendation="Move to service"
        )
        
        repr_str = repr(smell)
        assert "CRITICAL" in repr_str
        assert "fat_controller" in repr_str
        assert "UserController" in repr_str
