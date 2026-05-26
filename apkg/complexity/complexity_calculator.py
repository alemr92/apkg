"""
Complexity calculator for methods and classes.
Calculates cyclomatic complexity, cognitive complexity, and other metrics.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class ComplexityMetrics:
    """Complexity metrics for a code unit."""
    cyclomatic_complexity: int
    cognitive_complexity: int
    nesting_depth: int
    num_branches: int
    num_loops: int
    
    @property
    def complexity_level(self) -> str:
        """Return complexity level: low, medium, high, very_high."""
        if self.cyclomatic_complexity <= 5:
            return "low"
        elif self.cyclomatic_complexity <= 10:
            return "medium"
        elif self.cyclomatic_complexity <= 20:
            return "high"
        else:
            return "very_high"
    
    @property
    def risk_score(self) -> float:
        """Return risk score from 0 to 1."""
        # Weighted combination of complexity factors
        cc_score = min(self.cyclomatic_complexity / 30, 1.0) * 0.5
        cog_score = min(self.cognitive_complexity / 30, 1.0) * 0.3
        depth_score = min(self.nesting_depth / 5, 1.0) * 0.2
        return min(cc_score + cog_score + depth_score, 1.0)


def _count_control_structures(source_text: str) -> dict[str, int]:
    """Count control structures in Java source code."""
    counts = {
        "if": source_text.count(" if ") + source_text.count(" if("),
        "else": source_text.count(" else "),
        "for": source_text.count(" for ") + source_text.count(" for("),
        "while": source_text.count(" while ") + source_text.count(" while("),
        "switch": source_text.count(" switch ") + source_text.count(" switch("),
        "case": source_text.count(" case "),
        "catch": source_text.count(" catch ") + source_text.count(" catch("),
        "return": source_text.count(" return "),
        "break": source_text.count(" break"),
        "continue": source_text.count(" continue"),
    }
    return counts


def _calculate_nesting_depth(source_text: str) -> int:
    """Calculate maximum nesting depth."""
    max_depth = 0
    current_depth = 0
    for char in source_text:
        if char == "{":
            current_depth += 1
            max_depth = max(max_depth, current_depth)
        elif char == "}":
            current_depth = max(0, current_depth - 1)
    return max_depth


def calculate_cyclomatic_complexity(source_text: str) -> int:
    """
    Calculate cyclomatic complexity using McCabe's formula.
    CC = E - N + 2P where E=edges, N=nodes, P=connected components.
    
    Simplified: CC = 1 + number of decision points.
    Decision points: if, for, while, case, catch, &&, ||, ?
    """
    if not source_text or not source_text.strip():
        return 1
    
    counts = _count_control_structures(source_text)
    
    # Count decision points
    decision_points = (
        counts["if"] +
        counts["for"] + 
        counts["while"] +
        counts["case"] +
        counts["catch"] +
        source_text.count(" && ") +
        source_text.count(" || ") +
        source_text.count(" ? ")
    )
    
    # McCabe's formula: 1 + decision points
    return 1 + decision_points


def calculate_cognitive_complexity(source_text: str) -> int:
    """
    Calculate cognitive complexity (simplified version).
    Penalizes nested structures more heavily than cyclomatic complexity.
    """
    if not source_text or not source_text.strip():
        return 0
    
    counts = _count_control_structures(source_text)
    nesting = _calculate_nesting_depth(source_text)
    
    # Cognitive complexity increases with nesting
    base_complexity = (
        counts["if"] +
        counts["for"] +
        counts["while"] +
        counts["switch"] +
        counts["catch"]
    )
    
    # Apply nesting penalty
    return base_complexity + (nesting * 2)


def analyze_method_complexity(method_source: str) -> ComplexityMetrics:
    """
    Analyze complexity of a method's source code.
    
    Args:
        method_source: The source code of the method
        
    Returns:
        ComplexityMetrics with various complexity measurements
    """
    if not method_source or not method_source.strip():
        return ComplexityMetrics(
            cyclomatic_complexity=1,
            cognitive_complexity=0,
            nesting_depth=0,
            num_branches=0,
            num_loops=0
        )
    
    counts = _count_control_structures(method_source)
    
    cyclomatic = calculate_cyclomatic_complexity(method_source)
    cognitive = calculate_cognitive_complexity(method_source)
    nesting = _calculate_nesting_depth(method_source)
    
    num_branches = counts["if"] + counts["else"] + counts["switch"] + counts["case"]
    num_loops = counts["for"] + counts["while"]
    
    return ComplexityMetrics(
        cyclomatic_complexity=cyclomatic,
        cognitive_complexity=cognitive,
        nesting_depth=nesting,
        num_branches=num_branches,
        num_loops=num_loops
    )


def analyze_class_complexity(methods: list[dict[str, Any]]) -> dict[str, Any]:
    """
    Analyze complexity at class level by aggregating method complexities.
    
    Args:
        methods: List of method dictionaries with 'complexity' metrics
        
    Returns:
        Dictionary with aggregate complexity metrics
    """
    if not methods:
        return {
            "total_complexity": 0,
            "average_complexity": 0,
            "max_complexity": 0,
            "complex_methods_count": 0,
            "complexity_distribution": {
                "low": 0,
                "medium": 0, 
                "high": 0,
                "very_high": 0
            }
        }
    
    complexities = []
    distribution = {"low": 0, "medium": 0, "high": 0, "very_high": 0}
    
    for method in methods:
        if "complexity" in method:
            cc = method["complexity"].get("cyclomatic_complexity", 1)
            complexities.append(cc)
            
            # Classify
            if cc <= 5:
                distribution["low"] += 1
            elif cc <= 10:
                distribution["medium"] += 1
            elif cc <= 20:
                distribution["high"] += 1
            else:
                distribution["very_high"] += 1
    
    if not complexities:
        complexities = [1]
    
    return {
        "total_complexity": sum(complexities),
        "average_complexity": sum(complexities) / len(complexities),
        "max_complexity": max(complexities),
        "complex_methods_count": distribution["high"] + distribution["very_high"],
        "complexity_distribution": distribution
    }
