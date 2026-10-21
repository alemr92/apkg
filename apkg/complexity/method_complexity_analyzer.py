"""
Method Complexity Analyzer - Análisis de complejidad ciclomática y cognitiva.

Este módulo implementa el análisis de complejidad de métodos usando tree-sitter
para calcular métricas estándar de complejidad de código.

Métricas implementadas:
- Complejidad Ciclomática (McCabe): Cuenta caminos independientes a través del código
- Complejidad Cognitiva: Mide qué tan difícil es entender el código
- Profundidad de anidamiento: Nivel máximo de estructuras anidadas
- Puntos de decisión: Total de nodos de decisión en el código

Referencias:
- McCabe (1976): A Complexity Measure
- SonarSource Cognitive Complexity
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any

from tree_sitter import Node


@dataclass(frozen=True, slots=True)
class ComplexityMetrics:
    """Métricas de complejidad para un método."""
    
    cyclomatic_complexity: int
    """Complejidad ciclomática (McCabe) - número de caminos independientes."""
    
    cognitive_complexity: int
    """Complejidad cognitiva - dificultad de entender el código."""
    
    decision_points: int
    """Número total de puntos de decisión (if, for, while, etc.)."""
    
    nesting_depth: int
    """Profundidad máxima de anidamiento."""
    
    risk_level: str
    """Nivel de riesgo: 'low' | 'medium' | 'high' | 'critical'."""
    
    @property
    def is_complex(self) -> bool:
        """Retorna True si el método tiene complejidad alta (> 10)."""
        return self.cyclomatic_complexity > 10
    
    @property
    def is_critical(self) -> bool:
        """Retorna True si el método tiene complejidad crítica (> 20)."""
        return self.cyclomatic_complexity > 20


class MethodComplexityAnalyzer:
    """
    Analizador de complejidad de métodos usando tree-sitter AST.
    
    Implementa el cálculo de complejidad ciclomática según McCabe:
    - Complejidad = E - N + 2P
    - E = número de aristas en el grafo de flujo de control
    - N = número de nodos
    - P = número de componentes conectados (típicamente 1)
    
    Simplificación práctica:
    - Complejidad = 1 + número de puntos de decisión
    - Puntos de decisión = if, for, while, case, catch, &&, ||, ?:
    """
    
    # Nodos de tree-sitter que incrementan la complejidad ciclomática
    CYCLOMATIC_NODES = {
        # Estructuras de control
        "if_statement",
        "while_statement",
        "for_statement",
        "do_statement",
        "enhanced_for_statement",  # for-each en Java
        
        # Switch
        "switch_expression",
        "switch_block_statement_group",  # cada case
        
        # Manejo de excepciones
        "catch_clause",
        
        # Operadores lógicos (incrementan complejidad)
        "binary_expression",  # detectamos && y || después
        
        # Operador ternario
        "ternary_expression",
        
        # Return condicional
        "return_statement",  # solo si tiene expresión compleja
    }
    
    # Nodos que incrementan complejidad cognitiva adicional
    COGNITIVE_INCREMENT_NODES = {
        "if_statement",
        "while_statement",
        "for_statement",
        "do_statement",
        "enhanced_for_statement",
        "switch_expression",
        "catch_clause",
        "ternary_expression",
        "break_statement",  # dentro de loops
        "continue_statement",
    }
    
    # Operadores lógicos que incrementan complejidad
    LOGICAL_OPERATORS = {"&&", "||"}
    
    def __init__(self):
        """Inicializa el analizador de complejidad."""
        pass
    
    def analyze(self, method_node: Node, source_code: bytes) -> ComplexityMetrics:
        """
        Analiza la complejidad de un método.
        
        Args:
            method_node: Nodo tree-sitter del método (method_declaration)
            source_code: Código fuente como bytes
            
        Returns:
            ComplexityMetrics con todas las métricas calculadas
        """
        # Encontrar el body del método
        body_node = self._get_method_body(method_node)
        if not body_node:
            # Método sin body (abstracto o interfaz)
            return ComplexityMetrics(
                cyclomatic_complexity=1,
                cognitive_complexity=0,
                decision_points=0,
                nesting_depth=0,
                risk_level="low"
            )
        
        # Calcular métricas
        cyclomatic = self._calculate_cyclomatic_complexity(body_node, source_code)
        cognitive = self._calculate_cognitive_complexity(body_node, source_code)
        decision_points = self._count_decision_points(body_node, source_code)
        nesting_depth = self._calculate_nesting_depth(body_node)
        risk_level = self._determine_risk_level(cyclomatic, cognitive, nesting_depth)
        
        return ComplexityMetrics(
            cyclomatic_complexity=cyclomatic,
            cognitive_complexity=cognitive,
            decision_points=decision_points,
            nesting_depth=nesting_depth,
            risk_level=risk_level
        )
    
    def _get_method_body(self, method_node: Node) -> Node | None:
        """Extrae el nodo body del método."""
        for child in method_node.children:
            if child.type == "block":
                return child
        return None
    
    def _calculate_cyclomatic_complexity(self, body_node: Node, source_code: bytes) -> int:
        """
        Calcula la complejidad ciclomática (McCabe).
        
        Formula simplificada: CC = 1 + número de puntos de decisión
        
        Puntos de decisión:
        - if, for, while, do-while
        - case en switch
        - catch
        - && y || en expresiones
        - operador ternario ?:
        """
        complexity = 1  # Base complexity
        
        # Recorrer AST y contar nodos de decisión
        def visit(node: Node):
            nonlocal complexity
            
            # Estructuras de control básicas
            if node.type in {
                "if_statement",
                "while_statement",
                "for_statement",
                "do_statement",
                "enhanced_for_statement",
                "catch_clause",
                "ternary_expression",
            }:
                complexity += 1
            
            # Case en switch (cada case es un camino)
            elif node.type == "switch_block_statement_group":
                complexity += 1
            
            # Operadores lógicos && y ||
            elif node.type == "binary_expression":
                operator = self._get_operator(node, source_code)
                if operator in self.LOGICAL_OPERATORS:
                    complexity += 1
            
            # Continuar recorriendo
            for child in node.children:
                visit(child)
        
        visit(body_node)
        return complexity
    
    def _calculate_cognitive_complexity(self, body_node: Node, source_code: bytes) -> int:
        """
        Calcula la complejidad cognitiva.
        
        Similar a la ciclomática pero penaliza el anidamiento:
        - Cada nivel de anidamiento suma +1 por estructura
        - Break/continue en loops suman +1
        - Recursión suma +1
        
        Basado en: SonarSource Cognitive Complexity
        """
        cognitive = 0
        
        def visit(node: Node, nesting_level: int = 0):
            nonlocal cognitive
            
            # Incremento base por tipo de nodo
            increment = 0
            increases_nesting = False
            
            if node.type in {
                "if_statement",
                "while_statement",
                "for_statement",
                "do_statement",
                "enhanced_for_statement",
                "ternary_expression",
            }:
                increment = 1
                increases_nesting = True
            
            elif node.type == "catch_clause":
                increment = 1
                increases_nesting = True
            
            elif node.type == "switch_expression":
                increment = 1
                increases_nesting = True
            
            elif node.type in {"break_statement", "continue_statement"}:
                # Solo incrementa si está dentro de un loop
                if nesting_level > 0:
                    increment = 1
            
            # Operadores lógicos
            elif node.type == "binary_expression":
                operator = self._get_operator(node, source_code)
                if operator in self.LOGICAL_OPERATORS:
                    increment = 1
            
            # Aplicar penalización por anidamiento
            if increment > 0:
                cognitive += increment + nesting_level
            
            # Recorrer hijos con anidamiento incrementado si aplica
            next_nesting = nesting_level + 1 if increases_nesting else nesting_level
            for child in node.children:
                visit(child, next_nesting)
        
        visit(body_node, nesting_level=0)
        return cognitive
    
    def _count_decision_points(self, body_node: Node, source_code: bytes) -> int:
        """Cuenta el total de puntos de decisión en el método."""
        count = 0
        
        def visit(node: Node):
            nonlocal count
            
            if node.type in {
                "if_statement",
                "while_statement",
                "for_statement",
                "do_statement",
                "enhanced_for_statement",
                "catch_clause",
                "ternary_expression",
                "switch_block_statement_group",
            }:
                count += 1
            
            elif node.type == "binary_expression":
                operator = self._get_operator(node, source_code)
                if operator in self.LOGICAL_OPERATORS:
                    count += 1
            
            for child in node.children:
                visit(child)
        
        visit(body_node)
        return count
    
    def _calculate_nesting_depth(self, body_node: Node) -> int:
        """Calcula la profundidad máxima de anidamiento."""
        max_depth = 0
        
        def visit(node: Node, current_depth: int = 0):
            nonlocal max_depth
            
            # Nodos que aumentan el nivel de anidamiento
            increases_nesting = node.type in {
                "if_statement",
                "while_statement",
                "for_statement",
                "do_statement",
                "enhanced_for_statement",
                "switch_expression",
                "try_statement",
            }
            
            if increases_nesting:
                current_depth += 1
                max_depth = max(max_depth, current_depth)
            
            for child in node.children:
                visit(child, current_depth)
        
        visit(body_node)
        return max_depth
    
    def _get_operator(self, node: Node, source_code: bytes) -> str:
        """Extrae el operador de un nodo binary_expression."""
        for child in node.children:
            if child.type in {"&&", "||", "==", "!=", "<", ">", "<=", ">=", "+", "-", "*", "/"}:
                return child.type
            # A veces el operador está como texto en el source
            text = source_code[child.start_byte:child.end_byte].decode("utf-8", errors="ignore")
            if text in self.LOGICAL_OPERATORS:
                return text
        return ""
    
    def _determine_risk_level(
        self,
        cyclomatic: int,
        cognitive: int,
        nesting_depth: int
    ) -> str:
        """
        Determina el nivel de riesgo basado en las métricas.
        
        Umbrales basados en estándares de la industria:
        - SonarQube
        - PMD
        - Checkstyle
        
        Returns:
            'low' | 'medium' | 'high' | 'critical'
        """
        # Complejidad crítica
        if cyclomatic > 15 or cognitive > 20 or nesting_depth > 4:
            return "critical"
        
        # Complejidad alta
        if cyclomatic > 8 or cognitive > 10 or nesting_depth >= 3:
            return "high"
        
        # Complejidad media
        if cyclomatic >= 4 or cognitive >= 5 or nesting_depth >= 2:
            return "medium"
        
        # Complejidad baja
        return "low"


def analyze_method_complexity(method_node: Node, source_code: bytes) -> dict[str, Any]:
    """
    Función de conveniencia para analizar la complejidad de un método.
    
    Args:
        method_node: Nodo tree-sitter del método
        source_code: Código fuente como bytes
        
    Returns:
        Diccionario con métricas de complejidad
    """
    analyzer = MethodComplexityAnalyzer()
    metrics = analyzer.analyze(method_node, source_code)
    
    return {
        "complexity": metrics.cyclomatic_complexity,
        "cognitive_complexity": metrics.cognitive_complexity,
        "decision_points": metrics.decision_points,
        "nesting_depth": metrics.nesting_depth,
        "risk_level": metrics.risk_level,
        "is_complex": metrics.is_complex,
        "is_critical": metrics.is_critical,
    }
