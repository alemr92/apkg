"""
Tests for MethodComplexityAnalyzer - Análisis de complejidad ciclomática y cognitiva.
"""

import pytest
from tree_sitter import Parser

from apkg.complexity.method_complexity_analyzer import (
    MethodComplexityAnalyzer,
    ComplexityMetrics,
    analyze_method_complexity
)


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


def parse_method(method_source: str):
    """Parse Java method source and return method_declaration node."""
    # Wrap method in a class for valid Java
    class_source = f"public class TestClass {{\n{method_source}\n}}"
    
    parser = Parser()
    parser.language = _get_java_language()
    
    tree = parser.parse(class_source.encode("utf-8"))
    
    # Find method_declaration node
    def find_method_node(node):
        if node.type == "method_declaration":
            return node
        for child in node.children:
            result = find_method_node(child)
            if result:
                return result
        return None
    
    return find_method_node(tree.root_node)


class TestComplexityMetrics:
    """Tests for ComplexityMetrics dataclass."""
    
    def test_metrics_creation(self):
        """Test basic metrics creation."""
        metrics = ComplexityMetrics(
            cyclomatic_complexity=5,
            cognitive_complexity=3,
            decision_points=4,
            nesting_depth=2,
            risk_level="medium"
        )
        
        assert metrics.cyclomatic_complexity == 5
        assert metrics.cognitive_complexity == 3
        assert metrics.decision_points == 4
        assert metrics.nesting_depth == 2
        assert metrics.risk_level == "medium"
    
    def test_is_complex_property(self):
        """Test is_complex property."""
        # Not complex (CC <= 10)
        metrics_low = ComplexityMetrics(10, 5, 5, 2, "medium")
        assert not metrics_low.is_complex
        
        # Complex (CC > 10)
        metrics_high = ComplexityMetrics(11, 8, 8, 3, "high")
        assert metrics_high.is_complex
    
    def test_is_critical_property(self):
        """Test is_critical property."""
        # Not critical (CC <= 20)
        metrics_medium = ComplexityMetrics(20, 15, 10, 3, "high")
        assert not metrics_medium.is_critical
        
        # Critical (CC > 20)
        metrics_critical = ComplexityMetrics(21, 18, 15, 4, "critical")
        assert metrics_critical.is_critical


class TestMethodComplexityAnalyzer:
    """Tests for MethodComplexityAnalyzer."""
    
    def test_simple_method_minimal_complexity(self):
        """Test simple method with no decision points."""
        source = """
        public void simpleMethod() {
            System.out.println("Hello");
            int x = 5;
            return;
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 1  # Base complexity
        assert metrics.decision_points == 0
        assert metrics.nesting_depth == 0
        assert metrics.risk_level == "low"
    
    def test_method_with_if_statement(self):
        """Test method with single if statement."""
        source = """
        public void methodWithIf(int x) {
            if (x > 0) {
                System.out.println("Positive");
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 2  # 1 + 1 if
        assert metrics.decision_points == 1
        assert metrics.nesting_depth == 1
        assert metrics.risk_level == "low"
    
    def test_method_with_if_else(self):
        """Test method with if-else."""
        source = """
        public int methodWithIfElse(int x) {
            if (x > 0) {
                return 1;
            } else {
                return -1;
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 2  # 1 + 1 if
        assert metrics.decision_points == 1
        assert metrics.nesting_depth == 1
    
    def test_method_with_for_loop(self):
        """Test method with for loop."""
        source = """
        public void methodWithFor() {
            for (int i = 0; i < 10; i++) {
                System.out.println(i);
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 2  # 1 + 1 for
        assert metrics.decision_points == 1
        assert metrics.nesting_depth == 1
    
    def test_method_with_while_loop(self):
        """Test method with while loop."""
        source = """
        public void methodWithWhile(int x) {
            while (x > 0) {
                x--;
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 2  # 1 + 1 while
        assert metrics.decision_points == 1
        assert metrics.nesting_depth == 1
    
    def test_method_with_switch(self):
        """Test method with switch statement."""
        source = """
        public String methodWithSwitch(int x) {
            switch (x) {
                case 1:
                    return "One";
                case 2:
                    return "Two";
                case 3:
                    return "Three";
                default:
                    return "Other";
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        # 1 + 1 switch + 3 cases = 5
        assert metrics.cyclomatic_complexity >= 4
        assert metrics.decision_points >= 3
    
    def test_method_with_try_catch(self):
        """Test method with try-catch."""
        source = """
        public void methodWithTryCatch() {
            try {
                riskyOperation();
            } catch (Exception e) {
                handleError(e);
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 2  # 1 + 1 catch
        assert metrics.decision_points == 1
    
    def test_method_with_logical_operators(self):
        """Test method with && and || operators."""
        source = """
        public boolean methodWithLogicalOps(int x, int y, int z) {
            if (x > 0 && y > 0 || z > 0) {
                return true;
            }
            return false;
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        # 1 + 1 if + 2 logical operators = 4
        assert metrics.cyclomatic_complexity >= 3
        assert metrics.decision_points >= 2
    
    def test_method_with_ternary_operator(self):
        """Test method with ternary operator."""
        source = """
        public int methodWithTernary(int x) {
            return x > 0 ? 1 : -1;
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 2  # 1 + 1 ternary
        assert metrics.decision_points == 1
    
    def test_nested_if_statements(self):
        """Test nested if statements for cognitive complexity."""
        source = """
        public void nestedIfs(int x, int y) {
            if (x > 0) {
                if (y > 0) {
                    if (x > y) {
                        System.out.println("x is greater");
                    }
                }
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 4  # 1 + 3 ifs
        assert metrics.cognitive_complexity > metrics.cyclomatic_complexity  # Penalizado por anidamiento
        assert metrics.nesting_depth == 3
        assert metrics.risk_level in ("high", "critical")
    
    def test_complex_real_world_method(self):
        """Test realistic complex method."""
        source = """
        public void processOrder(Order order) {
            if (order == null) {
                throw new IllegalArgumentException("Order cannot be null");
            }
            
            if (order.getItems().isEmpty()) {
                return;
            }
            
            for (OrderItem item : order.getItems()) {
                if (item.getQuantity() <= 0) {
                    continue;
                }
                
                try {
                    if (item.getPrice() > 0 && item.getQuantity() > 0) {
                        double total = item.getPrice() * item.getQuantity();
                        
                        if (total > 1000) {
                            applyDiscount(item);
                        }
                        
                        processItem(item);
                    }
                } catch (Exception e) {
                    logError(e);
                }
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        # Multiple decision points
        assert metrics.cyclomatic_complexity >= 8
        assert metrics.cognitive_complexity >= 10
        assert metrics.nesting_depth >= 3
        assert metrics.risk_level in ("high", "critical")
    
    def test_abstract_method_no_body(self):
        """Test abstract method with no body."""
        source = """
        public abstract void abstractMethod();
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity == 1
        assert metrics.cognitive_complexity == 0
        assert metrics.decision_points == 0
        assert metrics.nesting_depth == 0
        assert metrics.risk_level == "low"
    
    def test_risk_level_low(self):
        """Test risk level classification - low."""
        source = """
        public int add(int a, int b) {
            return a + b;
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.risk_level == "low"
    
    def test_risk_level_medium(self):
        """Test risk level classification - medium."""
        source = """
        public int calculate(int x) {
            if (x > 10) {
                return x * 2;
            } else if (x > 5) {
                return x + 10;
            } else if (x > 0) {
                return x;
            }
            return 0;
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.risk_level in ("medium", "high")
    
    def test_risk_level_high(self):
        """Test risk level classification - high."""
        source = """
        public void processData(List<Data> dataList) {
            for (Data data : dataList) {
                if (data.isValid()) {
                    if (data.getType() == Type.A) {
                        processTypeA(data);
                    } else if (data.getType() == Type.B) {
                        processTypeB(data);
                    } else {
                        processDefault(data);
                    }
                } else {
                    if (data.canRetry()) {
                        retry(data);
                    } else {
                        discard(data);
                    }
                }
            }
        }
        """
        
        method_node = parse_method(source)
        analyzer = MethodComplexityAnalyzer()
        metrics = analyzer.analyze(method_node, source.encode("utf-8"))
        
        assert metrics.cyclomatic_complexity >= 5
        assert metrics.cognitive_complexity > 10
        assert metrics.risk_level in ("high", "critical")


class TestAnalyzeMethodComplexityConvenience:
    """Tests for convenience function analyze_method_complexity."""
    
    def test_convenience_function(self):
        """Test convenience function returns dict."""
        source = """
        public void simpleMethod() {
            if (true) {
                System.out.println("test");
            }
        }
        """
        
        method_node = parse_method(source)
        result = analyze_method_complexity(method_node, source.encode("utf-8"))
        
        assert isinstance(result, dict)
        assert "complexity" in result
        assert "cognitive_complexity" in result
        assert "decision_points" in result
        assert "nesting_depth" in result
        assert "risk_level" in result
        assert "is_complex" in result
        assert "is_critical" in result
    
    def test_convenience_function_complex_method(self):
        """Test convenience function with complex method."""
        source = """
        public void complexMethod(int x) {
            for (int i = 0; i < x; i++) {
                if (i % 2 == 0) {
                    if (i > 10) {
                        System.out.println("Even and greater than 10");
                    }
                }
            }
        }
        """
        
        method_node = parse_method(source)
        result = analyze_method_complexity(method_node, source.encode("utf-8"))
        
        assert result["complexity"] >= 4
        assert result["is_complex"] == False  # Still under 10
        assert result["nesting_depth"] >= 2


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
