"""
Tests for FlowAnalyzer module.
"""

import pytest
from apkg.analyzer.flow_analyzer import (
    FlowAnalyzer,
    ExecutionFlow,
    FlowStep,
    analyze_flows
)


@pytest.fixture
def simple_model():
    """Model con un flujo simple Controller → Service → Repository."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "UserController",
                    "file": "UserController.java",
                    "line": 10
                }
            ],
            "services": [
                {
                    "name": "UserService",
                    "file": "UserService.java",
                    "line": 10
                }
            ],
            "repositories": [
                {
                    "name": "UserRepository",
                    "file": "UserRepository.java",
                    "line": 10
                }
            ],
            "dtos": []
        },
        "endpoints": [
            {
                "route": "/users",
                "method": "GET",
                "controller": "UserController",
                "handler": "getUsers"
            }
        ],
        "call_graph": {
            "calls": [
                {
                    "caller": {"class": "UserController", "method": "getUsers"},
                    "callee": {"class": "UserService", "method": "findAll"}
                },
                {
                    "caller": {"class": "UserService", "method": "findAll"},
                    "callee": {"class": "UserRepository", "method": "findAll"}
                }
            ]
        }
    }


@pytest.fixture
def model_with_violations():
    """Model con violaciones de arquitectura."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "OrderController",
                    "file": "OrderController.java",
                    "line": 10
                }
            ],
            "services": [],
            "repositories": [
                {
                    "name": "OrderRepository",
                    "file": "OrderRepository.java",
                    "line": 10
                }
            ],
            "dtos": []
        },
        "endpoints": [
            {
                "route": "/orders",
                "method": "POST",
                "controller": "OrderController",
                "handler": "createOrder"
            }
        ],
        "call_graph": {
            "calls": [
                {
                    "caller": {"class": "OrderController", "method": "createOrder"},
                    "callee": {"class": "OrderRepository", "method": "save"}
                }
            ]
        }
    }


@pytest.fixture
def complex_model():
    """Model con flujo complejo multi-layer."""
    return {
        "entities": {
            "controllers": [
                {
                    "name": "PaymentController",
                    "file": "PaymentController.java",
                    "line": 10
                }
            ],
            "services": [
                {
                    "name": "PaymentService",
                    "file": "PaymentService.java",
                    "line": 10
                },
                {
                    "name": "NotificationService",
                    "file": "NotificationService.java",
                    "line": 10
                }
            ],
            "repositories": [
                {
                    "name": "PaymentRepository",
                    "file": "PaymentRepository.java",
                    "line": 10
                },
                {
                    "name": "TransactionRepository",
                    "file": "TransactionRepository.java",
                    "line": 10
                }
            ],
            "dtos": []
        },
        "endpoints": [
            {
                "route": "/payments",
                "method": "POST",
                "controller": "PaymentController",
                "handler": "processPayment"
            }
        ],
        "call_graph": {
            "calls": [
                {
                    "caller": {"class": "PaymentController", "method": "processPayment"},
                    "callee": {"class": "PaymentService", "method": "process"}
                },
                {
                    "caller": {"class": "PaymentService", "method": "process"},
                    "callee": {"class": "PaymentRepository", "method": "save"}
                },
                {
                    "caller": {"class": "PaymentService", "method": "process"},
                    "callee": {"class": "TransactionRepository", "method": "create"}
                },
                {
                    "caller": {"class": "PaymentService", "method": "process"},
                    "callee": {"class": "NotificationService", "method": "notify"}
                }
            ]
        }
    }


class TestFlowStep:
    """Tests for FlowStep dataclass."""
    
    def test_flow_step_creation(self):
        """Test creating a FlowStep."""
        step = FlowStep(
            entity="UserController",
            method="getUsers",
            layer="controller",
            order=0
        )
        
        assert step.entity == "UserController"
        assert step.method == "getUsers"
        assert step.layer == "controller"
        assert step.order == 0
    
    def test_flow_step_to_dict(self):
        """Test serializing FlowStep to dict."""
        step = FlowStep(
            entity="UserService",
            method="findAll",
            layer="service",
            order=1
        )
        
        data = step.to_dict()
        
        assert data["entity"] == "UserService"
        assert data["method"] == "findAll"
        assert data["layer"] == "service"
        assert data["order"] == 1


class TestExecutionFlow:
    """Tests for ExecutionFlow dataclass."""
    
    def test_execution_flow_creation(self):
        """Test creating an ExecutionFlow."""
        flow = ExecutionFlow(
            name="UserController.getUsers",
            entry_point="GET /users"
        )
        
        assert flow.name == "UserController.getUsers"
        assert flow.entry_point == "GET /users"
        assert len(flow.steps) == 0
        assert len(flow.violations) == 0
        assert flow.complexity == "Baja"
    
    def test_add_step(self):
        """Test adding steps to a flow."""
        flow = ExecutionFlow(
            name="UserController.getUsers",
            entry_point="GET /users"
        )
        
        flow.add_step("UserController", "getUsers", "controller")
        flow.add_step("UserService", "findAll", "service")
        flow.add_step("UserRepository", "findAll", "repository")
        
        assert len(flow.steps) == 3
        assert flow.steps[0].entity == "UserController"
        assert flow.steps[1].entity == "UserService"
        assert flow.steps[2].entity == "UserRepository"
        assert len(flow.layers_involved) == 3
    
    def test_detect_violations_clean_flow(self):
        """Test violation detection in a clean flow."""
        flow = ExecutionFlow(
            name="UserController.getUsers",
            entry_point="GET /users"
        )
        
        flow.add_step("UserController", "getUsers", "controller")
        flow.add_step("UserService", "findAll", "service")
        flow.add_step("UserRepository", "findAll", "repository")
        
        flow.detect_violations()
        
        assert len(flow.violations) == 0
    
    def test_detect_layer_skip_violation(self):
        """Test detection of controller → repository skip."""
        flow = ExecutionFlow(
            name="OrderController.createOrder",
            entry_point="POST /orders"
        )
        
        flow.add_step("OrderController", "createOrder", "controller")
        flow.add_step("OrderRepository", "save", "repository")
        
        flow.detect_violations()
        
        assert len(flow.violations) > 0
        assert any("directo" in v.lower() or "salta" in v.lower() for v in flow.violations)
    
    def test_detect_reverse_call_violation(self):
        """Test detection of reverse calls."""
        flow = ExecutionFlow(
            name="TestFlow",
            entry_point="Test"
        )
        
        flow.add_step("UserService", "findAll", "service")
        flow.add_step("UserController", "getUsers", "controller")
        
        flow.detect_violations()
        
        assert len(flow.violations) > 0
        assert any("inversa" in v.lower() for v in flow.violations)
    
    def test_calculate_complexity_low(self):
        """Test complexity calculation for simple flows."""
        flow = ExecutionFlow(
            name="Simple",
            entry_point="Test"
        )
        
        flow.add_step("Controller", "method", "controller")
        flow.add_step("Service", "method", "service")
        
        flow.calculate_complexity()
        
        assert flow.complexity == "Baja"
    
    def test_calculate_complexity_high(self):
        """Test complexity calculation for complex flows."""
        flow = ExecutionFlow(
            name="Complex",
            entry_point="Test"
        )
        
        # Añadir muchos pasos
        for i in range(15):
            flow.add_step(f"Class{i}", f"method{i}", "service")
        
        flow.calculate_complexity()
        
        assert flow.complexity == "Alta"
    
    def test_calculate_complexity_with_violations(self):
        """Test complexity calculation with violations."""
        flow = ExecutionFlow(
            name="FlowWithViolations",
            entry_point="Test"
        )
        
        flow.add_step("Controller", "method", "controller")
        flow.add_step("Repository", "method", "repository")
        
        flow.detect_violations()
        flow.calculate_complexity()
        
        assert flow.complexity in ["Media", "Alta"]
    
    def test_to_dict(self):
        """Test serializing ExecutionFlow to dict."""
        flow = ExecutionFlow(
            name="UserController.getUsers",
            entry_point="GET /users"
        )
        
        flow.add_step("UserController", "getUsers", "controller")
        flow.add_step("UserService", "findAll", "service")
        
        data = flow.to_dict()
        
        assert data["name"] == "UserController.getUsers"
        assert data["entry_point"] == "GET /users"
        assert len(data["steps"]) == 2
        assert "violations" in data
        assert "complexity" in data
        assert "layers_involved" in data


class TestFlowAnalyzer:
    """Tests for FlowAnalyzer class."""
    
    def test_initialization(self):
        """Test FlowAnalyzer initialization."""
        analyzer = FlowAnalyzer()
        
        assert len(analyzer.flows) == 0
        assert len(analyzer.violations_by_type) == 0
    
    def test_analyze_simple_flow(self, simple_model):
        """Test analyzing a simple clean flow."""
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(simple_model)
        
        assert len(flows) >= 1
        
        # Verificar el flujo principal
        main_flow = flows[0]
        assert main_flow.name == "UserController.getUsers"
        assert len(main_flow.steps) >= 3  # Controller → Service → Repository
        assert len(main_flow.violations) == 0
    
    def test_analyze_flow_with_violations(self, model_with_violations):
        """Test analyzing a flow with violations."""
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(model_with_violations)
        
        assert len(flows) >= 1
        
        # Verificar que se detectan violaciones
        main_flow = flows[0]
        assert len(main_flow.violations) > 0
        assert any("directo" in v.lower() or "salta" in v.lower() for v in main_flow.violations)
    
    def test_analyze_complex_flow(self, complex_model):
        """Test analyzing a complex multi-layer flow."""
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(complex_model)
        
        assert len(flows) >= 1
        
        # Verificar flujo complejo
        main_flow = flows[0]
        assert len(main_flow.steps) >= 3
        assert len(main_flow.layers_involved) >= 2
    
    def test_build_entity_index(self, simple_model):
        """Test building entity index."""
        analyzer = FlowAnalyzer()
        index = analyzer._build_entity_index(simple_model)
        
        assert "UserController" in index
        assert "UserService" in index
        assert "UserRepository" in index
        
        assert index["UserController"][1] == "controller"
        assert index["UserService"][1] == "service"
        assert index["UserRepository"][1] == "repository"
    
    def test_identify_entry_points(self, simple_model):
        """Test identifying entry points."""
        analyzer = FlowAnalyzer()
        entity_index = analyzer._build_entity_index(simple_model)
        entry_points = analyzer._identify_entry_points(simple_model, entity_index)
        
        assert len(entry_points) >= 1
        
        # Verificar entry point principal
        controller, method, description = entry_points[0]
        assert controller == "UserController"
        assert method == "getUsers"
        assert "/users" in description
    
    def test_infer_layer(self):
        """Test layer inference from class name."""
        analyzer = FlowAnalyzer()
        
        assert analyzer._infer_layer("UserController") == "controller"
        assert analyzer._infer_layer("PaymentService") == "service"
        assert analyzer._infer_layer("OrderRepository") == "repository"
        assert analyzer._infer_layer("UserDTO") == "dto"
        assert analyzer._infer_layer("SomeClass") == "unknown"
    
    def test_get_critical_flows(self, model_with_violations):
        """Test getting critical flows."""
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(model_with_violations)
        
        critical = analyzer.get_critical_flows(limit=5)
        
        # Los flujos con violaciones deben aparecer primero
        if len(critical) > 0:
            assert len(critical[0].violations) > 0 or critical[0].complexity == "Alta"
    
    def test_get_summary(self, simple_model):
        """Test getting analysis summary."""
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(simple_model)
        summary = analyzer.get_summary()
        
        assert "total_flows" in summary
        assert "flows_with_violations" in summary
        assert "total_violations" in summary
        assert "violation_rate" in summary
        assert "violations_by_type" in summary
        assert "complexity_distribution" in summary
        assert "critical_flows_count" in summary
        
        assert summary["total_flows"] == len(flows)
    
    def test_collect_violation_stats(self, model_with_violations):
        """Test collecting violation statistics."""
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(model_with_violations)
        
        # Verificar que las violaciones se clasifican
        assert len(analyzer.violations_by_type) > 0
        
        # Debe haber al menos una violación de layer_skip
        total_violations = sum(analyzer.violations_by_type.values())
        assert total_violations > 0


class TestAnalyzeFlowsFunction:
    """Tests for analyze_flows convenience function."""
    
    def test_analyze_flows_function(self, simple_model):
        """Test analyze_flows convenience function."""
        flows, summary = analyze_flows(simple_model)
        
        assert isinstance(flows, list)
        assert isinstance(summary, dict)
        assert len(flows) >= 1
        assert "total_flows" in summary
    
    def test_analyze_flows_empty_model(self):
        """Test analyzing a model without call graph."""
        model = {
            "entities": {
                "controllers": [],
                "services": [],
                "repositories": [],
                "dtos": []
            }
        }
        
        flows, summary = analyze_flows(model)
        
        assert len(flows) == 0
        assert summary["total_flows"] == 0


class TestComplexScenarios:
    """Tests for complex real-world scenarios."""
    
    def test_circular_dependency_handling(self):
        """Test that circular dependencies don't cause infinite loops."""
        model = {
            "entities": {
                "controllers": [{"name": "Controller", "file": "c.java", "line": 1}],
                "services": [
                    {"name": "ServiceA", "file": "sa.java", "line": 1},
                    {"name": "ServiceB", "file": "sb.java", "line": 1}
                ],
                "repositories": [],
                "dtos": []
            },
            "endpoints": [
                {
                    "route": "/test",
                    "method": "GET",
                    "controller": "Controller",
                    "handler": "test"
                }
            ],
            "call_graph": {
                "calls": [
                    {
                        "caller": {"class": "Controller", "method": "test"},
                        "callee": {"class": "ServiceA", "method": "methodA"}
                    },
                    {
                        "caller": {"class": "ServiceA", "method": "methodA"},
                        "callee": {"class": "ServiceB", "method": "methodB"}
                    },
                    {
                        "caller": {"class": "ServiceB", "method": "methodB"},
                        "callee": {"class": "ServiceA", "method": "methodA"}  # Circular
                    }
                ]
            }
        }
        
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(model)
        
        # Debe completarse sin error
        assert len(flows) >= 1
        
        # El flujo no debe ser infinito
        assert len(flows[0].steps) < 100
    
    def test_multiple_entry_points(self):
        """Test analyzing multiple entry points."""
        model = {
            "entities": {
                "controllers": [{"name": "UserController", "file": "uc.java", "line": 1}],
                "services": [{"name": "UserService", "file": "us.java", "line": 1}],
                "repositories": [{"name": "UserRepository", "file": "ur.java", "line": 1}],
                "dtos": []
            },
            "endpoints": [
                {
                    "route": "/users",
                    "method": "GET",
                    "controller": "UserController",
                    "handler": "getUsers"
                },
                {
                    "route": "/users",
                    "method": "POST",
                    "controller": "UserController",
                    "handler": "createUser"
                },
                {
                    "route": "/users/{id}",
                    "method": "DELETE",
                    "controller": "UserController",
                    "handler": "deleteUser"
                }
            ],
            "call_graph": {
                "calls": [
                    {
                        "caller": {"class": "UserController", "method": "getUsers"},
                        "callee": {"class": "UserService", "method": "findAll"}
                    },
                    {
                        "caller": {"class": "UserController", "method": "createUser"},
                        "callee": {"class": "UserService", "method": "save"}
                    },
                    {
                        "caller": {"class": "UserController", "method": "deleteUser"},
                        "callee": {"class": "UserService", "method": "delete"}
                    },
                    {
                        "caller": {"class": "UserService", "method": "findAll"},
                        "callee": {"class": "UserRepository", "method": "findAll"}
                    },
                    {
                        "caller": {"class": "UserService", "method": "save"},
                        "callee": {"class": "UserRepository", "method": "save"}
                    },
                    {
                        "caller": {"class": "UserService", "method": "delete"},
                        "callee": {"class": "UserRepository", "method": "delete"}
                    }
                ]
            }
        }
        
        analyzer = FlowAnalyzer()
        flows = analyzer.analyze_flows(model)
        
        # Debe detectar los 3 flujos
        assert len(flows) == 3
        
        # Todos deben ser flujos limpios (sin violaciones)
        for flow in flows:
            assert len(flow.violations) == 0
