"""
Tests for Call Graph Extractor and Builder - Análisis de llamadas entre métodos.
"""

import pytest
from tree_sitter import Parser

from apkg.analyzer.call_graph_extractor import (
    CallGraphExtractor,
    MethodCall,
    extract_call_graph
)

try:
    from apkg.analyzer.call_graph_builder import (
        CallGraphBuilder,
        build_call_graph,
        analyze_call_graph
    )
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False


def _get_java_language():
    """Get Java language for tree-sitter parser."""
    from tree_sitter import Language
    
    try:
        from tree_sitter_languages import get_language
        lang = get_language("java")
        if isinstance(lang, Language):
            return lang
    except Exception:
        pass
    
    import tree_sitter_java
    lang = tree_sitter_java.language()
    return lang if isinstance(lang, Language) else Language(lang)


def parse_class(class_source: str):
    """Parse Java class source and return class_declaration node."""
    parser = Parser()
    parser.language = _get_java_language()
    
    tree = parser.parse(class_source.encode("utf-8"))
    
    # Find class_declaration node
    def find_class_node(node):
        if node.type == "class_declaration":
            return node
        for child in node.children:
            result = find_class_node(child)
            if result:
                return result
        return None
    
    return find_class_node(tree.root_node)


class TestMethodCall:
    """Tests for MethodCall dataclass."""
    
    def test_method_call_creation(self):
        """Test basic MethodCall creation."""
        call = MethodCall(
            caller_class="UserController",
            caller_method="createUser",
            callee="UserService.save",
            call_type="dependency",
            line=45,
            qualifier="userService"
        )
        
        assert call.caller_class == "UserController"
        assert call.caller_method == "createUser"
        assert call.callee == "UserService.save"
        assert call.call_type == "dependency"
        assert call.line == 45
        assert call.qualifier == "userService"
    
    def test_is_internal_property(self):
        """Test is_internal property."""
        internal_call = MethodCall("Class", "method", "Class.other", "internal", 10)
        assert internal_call.is_internal
        
        dependency_call = MethodCall("Class", "method", "Service.method", "dependency", 10)
        assert not dependency_call.is_internal
    
    def test_is_dependency_injection_property(self):
        """Test is_dependency_injection property."""
        di_call = MethodCall("Controller", "method", "Service.method", "dependency", 10)
        assert di_call.is_dependency_injection
        
        static_call = MethodCall("Class", "method", "Utils.helper", "static", 10)
        assert not static_call.is_dependency_injection
    
    def test_full_call_signature(self):
        """Test full_call_signature property."""
        call = MethodCall("UserController", "createUser", "UserService.save", "dependency", 45)
        assert call.full_call_signature == "UserController.createUser -> UserService.save"


class TestCallGraphExtractor:
    """Tests for CallGraphExtractor."""
    
    def test_extract_simple_internal_call(self):
        """Test extraction of simple internal method call."""
        source = """
        public class UserService {
            public void createUser() {
                validateUser();
            }
            
            private void validateUser() {
                // validation logic
            }
        }
        """
        
        class_node = parse_class(source)
        extractor = CallGraphExtractor()
        calls = extractor.extract_calls_from_class(
            class_node,
            source.encode("utf-8"),
            "UserService"
        )
        
        assert len(calls) >= 1
        # Should detect validateUser() call
        validate_calls = [c for c in calls if "validateUser" in c.callee]
        assert len(validate_calls) >= 1
        assert validate_calls[0].call_type == "internal"
    
    def test_extract_this_qualified_call(self):
        """Test extraction of this.method() calls."""
        source = """
        public class UserService {
            public void createUser() {
                this.validateUser();
            }
            
            private void validateUser() {
                // validation
            }
        }
        """
        
        class_node = parse_class(source)
        extractor = CallGraphExtractor()
        calls = extractor.extract_calls_from_class(
            class_node,
            source.encode("utf-8"),
            "UserService"
        )
        
        validate_calls = [c for c in calls if "validateUser" in c.callee]
        assert len(validate_calls) >= 1
        assert validate_calls[0].call_type == "internal"
        assert validate_calls[0].qualifier == "this"
    
    def test_extract_dependency_injection_call(self):
        """Test extraction of calls to injected dependencies."""
        source = """
        public class UserController {
            @Autowired
            private UserService userService;
            
            public void createUser() {
                userService.save();
            }
        }
        """
        
        class_node = parse_class(source)
        extractor = CallGraphExtractor()
        calls = extractor.extract_calls_from_class(
            class_node,
            source.encode("utf-8"),
            "UserController"
        )
        
        save_calls = [c for c in calls if "save" in c.callee]
        assert len(save_calls) >= 1
        assert save_calls[0].call_type == "dependency"
        assert save_calls[0].qualifier == "userService"
    
    def test_extract_static_call(self):
        """Test extraction of static method calls."""
        source = """
        public class UserService {
            public void processUser() {
                String result = StringUtils.capitalize("test");
            }
        }
        """
        
        class_node = parse_class(source)
        extractor = CallGraphExtractor()
        calls = extractor.extract_calls_from_class(
            class_node,
            source.encode("utf-8"),
            "UserService"
        )
        
        static_calls = [c for c in calls if c.call_type == "static"]
        assert len(static_calls) >= 1
    
    def test_extract_super_call(self):
        """Test extraction of super.method() calls."""
        source = """
        public class UserController extends BaseController {
            public void handleRequest() {
                super.validate();
            }
        }
        """
        
        class_node = parse_class(source)
        extractor = CallGraphExtractor()
        calls = extractor.extract_calls_from_class(
            class_node,
            source.encode("utf-8"),
            "UserController"
        )
        
        super_calls = [c for c in calls if c.call_type == "super"]
        assert len(super_calls) >= 1
        assert super_calls[0].qualifier == "super"
    
    def test_extract_multiple_calls_same_method(self):
        """Test extraction of multiple calls from the same method."""
        source = """
        public class OrderService {
            @Autowired
            private PaymentService paymentService;
            
            @Autowired
            private EmailService emailService;
            
            public void processOrder() {
                validateOrder();
                paymentService.charge();
                emailService.sendConfirmation();
            }
            
            private void validateOrder() {}
        }
        """
        
        class_node = parse_class(source)
        extractor = CallGraphExtractor()
        calls = extractor.extract_calls_from_class(
            class_node,
            source.encode("utf-8"),
            "OrderService"
        )
        
        # Should have at least 3 calls from processOrder
        process_order_calls = [c for c in calls if c.caller_method == "processOrder"]
        assert len(process_order_calls) >= 3
        
        # Check different call types
        call_types = {c.call_type for c in process_order_calls}
        assert "internal" in call_types  # validateOrder
        assert "dependency" in call_types  # paymentService, emailService
    
    def test_extract_call_graph_convenience_function(self):
        """Test convenience function extract_call_graph."""
        source = """
        public class TestService {
            public void method1() {
                method2();
            }
            
            public void method2() {}
        }
        """
        
        class_node = parse_class(source)
        result = extract_call_graph(
            class_node,
            source.encode("utf-8"),
            "TestService"
        )
        
        assert isinstance(result, dict)
        assert "class_name" in result
        assert "total_calls" in result
        assert "calls_by_type" in result
        assert "calls" in result
        
        assert result["class_name"] == "TestService"
        assert result["total_calls"] >= 1


@pytest.mark.skipif(not HAS_NETWORKX, reason="NetworkX not installed")
class TestCallGraphBuilder:
    """Tests for CallGraphBuilder (requires NetworkX)."""
    
    def test_builder_initialization(self):
        """Test CallGraphBuilder initialization."""
        builder = CallGraphBuilder()
        assert builder.graph is not None
        assert builder.graph.number_of_nodes() == 0
        assert builder.graph.number_of_edges() == 0
    
    def test_add_single_call(self):
        """Test adding a single call to the graph."""
        builder = CallGraphBuilder()
        call = MethodCall(
            "UserController",
            "createUser",
            "UserService.save",
            "dependency",
            45
        )
        
        builder.add_call(call)
        
        assert builder.graph.number_of_nodes() == 2
        assert builder.graph.number_of_edges() == 1
        assert builder.graph.has_node("UserController.createUser")
        assert builder.graph.has_node("UserService.save")
        assert builder.graph.has_edge("UserController.createUser", "UserService.save")
    
    def test_add_multiple_calls(self):
        """Test adding multiple calls."""
        builder = CallGraphBuilder()
        calls = [
            MethodCall("ClassA", "methodA", "ClassB.methodB", "dependency", 10),
            MethodCall("ClassB", "methodB", "ClassC.methodC", "dependency", 20),
            MethodCall("ClassA", "methodA", "ClassC.methodC", "dependency", 15),
        ]
        
        builder.add_calls(calls)
        
        assert builder.graph.number_of_nodes() == 3
        assert builder.graph.number_of_edges() == 3
    
    def test_call_frequency_tracking(self):
        """Test that multiple calls to the same method increment frequency."""
        builder = CallGraphBuilder()
        call1 = MethodCall("ClassA", "methodA", "ClassB.methodB", "internal", 10)
        call2 = MethodCall("ClassA", "methodA", "ClassB.methodB", "internal", 20)
        
        builder.add_call(call1)
        builder.add_call(call2)
        
        # Should have one edge with frequency=2
        assert builder.graph.number_of_edges() == 1
        edge_data = builder.graph["ClassA.methodA"]["ClassB.methodB"]
        assert edge_data["frequency"] == 2
    
    def test_get_metrics(self):
        """Test graph metrics calculation."""
        builder = CallGraphBuilder()
        calls = [
            MethodCall("A", "m1", "B.m2", "dependency", 10),
            MethodCall("B", "m2", "C.m3", "dependency", 20),
            MethodCall("C", "m3", "D.m4", "dependency", 30),
        ]
        builder.add_calls(calls)
        
        metrics = builder.get_metrics()
        
        assert metrics["total_nodes"] == 4
        assert metrics["total_edges"] == 3
        assert metrics["total_calls"] == 3
        assert "density" in metrics
        assert "average_degree" in metrics
        assert "hub_methods" in metrics
        assert "sink_methods" in metrics
    
    def test_find_cycles(self):
        """Test cycle detection in call graph."""
        builder = CallGraphBuilder()
        # Create a cycle: A -> B -> C -> A
        calls = [
            MethodCall("A", "m1", "B.m2", "dependency", 10),
            MethodCall("B", "m2", "C.m3", "dependency", 20),
            MethodCall("C", "m3", "A.m1", "dependency", 30),
        ]
        builder.add_calls(calls)
        
        cycles = builder.find_cycles()
        
        assert len(cycles) > 0
        # The cycle should contain all three methods
        assert any(len(cycle) == 3 for cycle in cycles)
    
    def test_get_method_centrality(self):
        """Test centrality calculation for a method."""
        builder = CallGraphBuilder()
        calls = [
            MethodCall("A", "m1", "B.m2", "dependency", 10),
            MethodCall("C", "m3", "B.m2", "dependency", 20),
            MethodCall("B", "m2", "D.m4", "dependency", 30),
        ]
        builder.add_calls(calls)
        
        centrality = builder.get_method_centrality("B.m2")
        
        assert centrality["in_degree"] == 2  # Called by A and C
        assert centrality["out_degree"] == 1  # Calls D
        assert "degree_centrality" in centrality
        assert "betweenness_centrality" in centrality
    
    def test_get_call_paths(self):
        """Test finding paths between methods."""
        builder = CallGraphBuilder()
        calls = [
            MethodCall("A", "m1", "B.m2", "dependency", 10),
            MethodCall("B", "m2", "C.m3", "dependency", 20),
        ]
        builder.add_calls(calls)
        
        paths = builder.get_call_paths("A.m1", "C.m3")
        
        assert len(paths) >= 1
        assert paths[0] == ["A.m1", "B.m2", "C.m3"]
    
    def test_export_to_dict(self):
        """Test exporting graph to dictionary."""
        builder = CallGraphBuilder()
        call = MethodCall("A", "m1", "B.m2", "dependency", 10)
        builder.add_call(call)
        
        graph_dict = builder.export_to_dict()
        
        assert "nodes" in graph_dict
        assert "edges" in graph_dict
        assert "metrics" in graph_dict
        assert len(graph_dict["nodes"]) == 2
        assert len(graph_dict["edges"]) == 1
    
    def test_get_strongly_connected_components(self):
        """Test finding strongly connected components."""
        builder = CallGraphBuilder()
        # Create two strongly connected components
        calls = [
            # Component 1: A <-> B
            MethodCall("A", "m1", "B.m2", "dependency", 10),
            MethodCall("B", "m2", "A.m1", "dependency", 20),
            # Component 2: C <-> D
            MethodCall("C", "m3", "D.m4", "dependency", 30),
            MethodCall("D", "m4", "C.m3", "dependency", 40),
        ]
        builder.add_calls(calls)
        
        components = builder.get_strongly_connected_components()
        
        assert len(components) >= 2
        # Each component should have 2 methods
        assert all(len(comp) == 2 for comp in components)
    
    def test_build_call_graph_convenience(self):
        """Test convenience function build_call_graph."""
        calls = [
            MethodCall("A", "m1", "B.m2", "dependency", 10),
            MethodCall("B", "m2", "C.m3", "dependency", 20),
        ]
        
        builder = build_call_graph(calls)
        
        assert isinstance(builder, CallGraphBuilder)
        assert builder.graph.number_of_nodes() == 3
        assert builder.graph.number_of_edges() == 2
    
    def test_analyze_call_graph_convenience(self):
        """Test convenience function analyze_call_graph."""
        calls = [
            MethodCall("A", "m1", "B.m2", "dependency", 10),
            MethodCall("B", "m2", "A.m1", "dependency", 20),  # Create cycle
        ]
        
        result = analyze_call_graph(calls)
        
        assert isinstance(result, dict)
        assert "total_calls" in result
        assert "metrics" in result
        assert "cycles" in result
        assert "graph_data" in result
        
        # Should detect the cycle
        assert len(result["cycles"]) > 0


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
