"""
Architecture Scoring Engine.
Calculates overall architecture health score based on multiple dimensions.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class ArchitectureScore:
    """Overall architecture score with subscores."""
    overall: float  # 0-100
    maintainability: float  # 0-100
    modularity: float  # 0-100
    complexity: float  # 0-100
    layering: float  # 0-100
    coupling: float  # 0-100
    
    @property
    def grade(self) -> str:
        """Return letter grade."""
        if self.overall >= 90:
            return "A"
        elif self.overall >= 80:
            return "B"
        elif self.overall >= 70:
            return "C"
        elif self.overall >= 60:
            return "D"
        else:
            return "F"
    
    @property
    def health_status(self) -> str:
        """Return health status."""
        if self.overall >= 85:
            return "Excelente"
        elif self.overall >= 70:
            return "Bueno"
        elif self.overall >= 55:
            return "Aceptable"
        elif self.overall >= 40:
            return "Necesita mejoras"
        else:
            return "Crítico"


class ArchitectureScoringEngine:
    """Calculates architecture quality scores."""
    
    def __init__(self):
        self.weights = {
            "maintainability": 0.25,
            "modularity": 0.20,
            "complexity": 0.20,
            "layering": 0.20,
            "coupling": 0.15
        }
    
    def calculate_score(
        self,
        entities: list[dict[str, Any]],
        smells: list[Any],
        graph_metrics: dict[str, Any]
    ) -> ArchitectureScore:
        """
        Calculate overall architecture score.
        
        Args:
            entities: List of entity dictionaries
            smells: List of detected smells
            graph_metrics: Graph analysis metrics
            
        Returns:
            ArchitectureScore with overall and subscores
        """
        maintainability = self._calculate_maintainability(entities, smells)
        modularity = self._calculate_modularity(entities, graph_metrics)
        complexity_score = self._calculate_complexity_score(entities)
        layering = self._calculate_layering_score(entities, smells)
        coupling = self._calculate_coupling_score(entities, graph_metrics)
        
        # Calculate weighted overall score
        overall = (
            maintainability * self.weights["maintainability"] +
            modularity * self.weights["modularity"] +
            complexity_score * self.weights["complexity"] +
            layering * self.weights["layering"] +
            coupling * self.weights["coupling"]
        )
        
        return ArchitectureScore(
            overall=round(overall, 1),
            maintainability=round(maintainability, 1),
            modularity=round(modularity, 1),
            complexity=round(complexity_score, 1),
            layering=round(layering, 1),
            coupling=round(coupling, 1)
        )
    
    def _calculate_maintainability(
        self,
        entities: list[dict[str, Any]],
        smells: list[Any]
    ) -> float:
        """
        Calculate maintainability score (0-100).
        Based on: complexity, smells, documentation coverage.
        """
        if not entities:
            return 100.0
        
        # Start with perfect score
        score = 100.0
        
        # Penalize for smells
        smell_penalties = {
            "critical": 10,
            "high": 5,
            "medium": 2,
            "low": 1
        }
        
        for smell in smells:
            severity = getattr(smell, "severity", "low")
            score -= smell_penalties.get(severity, 1)
        
        # Penalize for high average complexity
        total_complexity = sum(
            entity.get("complexity", {}).get("total_complexity", 0)
            for entity in entities
        )
        avg_complexity = total_complexity / len(entities)
        
        if avg_complexity > 50:
            score -= min((avg_complexity - 50) / 2, 20)
        
        # Penalize for god classes
        god_classes = sum(
            1 for entity in entities
            if len(entity.get("methods", [])) > 15
        )
        score -= god_classes * 3
        
        return max(score, 0.0)
    
    def _calculate_modularity(
        self,
        entities: list[dict[str, Any]],
        graph_metrics: dict[str, Any]
    ) -> float:
        """
        Calculate modularity score (0-100).
        Based on: clustering, cohesion, separation of concerns.
        """
        if not entities:
            return 100.0
        
        score = 100.0
        
        # Check for well-defined clusters
        clusters = graph_metrics.get("clusters", [])
        if len(clusters) > 0:
            score += 10  # Bonus for having clusters
        
        # Penalize for isolated nodes
        isolated = graph_metrics.get("isolated_nodes", [])
        isolation_ratio = len(isolated) / len(entities) if entities else 0
        score -= isolation_ratio * 20
        
        # Check layer distribution
        layer_counts = {}
        for entity in entities:
            layer = entity.get("type", "unknown")
            layer_counts[layer] = layer_counts.get(layer, 0) + 1
        
        # Good architecture should have balanced layers
        if len(layer_counts) >= 3:
            score += 10  # Bonus for having multiple layers
        
        # Penalize if one layer dominates
        if layer_counts:
            max_layer_ratio = max(layer_counts.values()) / len(entities)
            if max_layer_ratio > 0.7:
                score -= 15
        
        return max(min(score, 100.0), 0.0)
    
    def _calculate_complexity_score(self, entities: list[dict[str, Any]]) -> float:
        """
        Calculate complexity score (0-100).
        Lower complexity = higher score.
        """
        if not entities:
            return 100.0
        
        # Calculate average complexity
        total_complexity = sum(
            entity.get("complexity", {}).get("average_complexity", 0)
            for entity in entities
        )
        avg_complexity = total_complexity / len(entities)
        
        # Score inversely proportional to complexity
        # avg_complexity of 5 or less = 100
        # avg_complexity of 20 or more = 0
        if avg_complexity <= 5:
            score = 100.0
        elif avg_complexity >= 20:
            score = 0.0
        else:
            score = 100 - ((avg_complexity - 5) / 15 * 100)
        
        # Penalize for methods with very high complexity
        very_complex_methods = 0
        for entity in entities:
            methods = entity.get("methods", [])
            for method in methods:
                cc = method.get("complexity", {}).get("cyclomatic_complexity", 1)
                if cc > 20:
                    very_complex_methods += 1
        
        score -= very_complex_methods * 2
        
        return max(score, 0.0)
    
    def _calculate_layering_score(
        self,
        entities: list[dict[str, Any]],
        smells: list[Any]
    ) -> float:
        """
        Calculate layering score (0-100).
        Based on: proper layer separation, no violations.
        """
        if not entities:
            return 100.0
        
        score = 100.0
        
        # Count layer violations
        layer_violations = sum(
            1 for smell in smells
            if getattr(smell, "type", "") == "layer_violation"
        )
        
        # Heavy penalty for layer violations
        score -= layer_violations * 8
        
        # Check if we have the expected layers
        types = set(entity.get("type", "") for entity in entities)
        expected_layers = {"controller", "service", "repository"}
        
        if expected_layers.issubset(types):
            score += 10  # Bonus for having all expected layers
        else:
            missing = expected_layers - types
            score -= len(missing) * 5
        
        # Check for controllers talking to repositories (bad)
        controller_repo_violations = sum(
            1 for entity in entities
            if entity.get("type") == "controller"
            for dep in entity.get("dependencies", [])
            if any(e.get("name") == dep.split(".")[-1] and e.get("type") == "repository" for e in entities)
        )
        score -= controller_repo_violations * 10
        
        return max(score, 0.0)
    
    def _calculate_coupling_score(
        self,
        entities: list[dict[str, Any]],
        graph_metrics: dict[str, Any]
    ) -> float:
        """
        Calculate coupling score (0-100).
        Lower coupling = higher score.
        """
        if not entities:
            return 100.0
        
        score = 100.0
        
        # Penalize for high average degree (many dependencies)
        avg_degree = graph_metrics.get("average_degree", 0)
        if avg_degree > 5:
            score -= min((avg_degree - 5) * 5, 30)
        
        # Penalize for high density
        density = graph_metrics.get("density", 0)
        if density > 0.3:
            score -= (density - 0.3) * 50
        
        # Penalize entities with excessive dependencies
        for entity in entities:
            num_deps = len(entity.get("dependencies", []))
            if num_deps > 10:
                score -= (num_deps - 10) * 0.5
        
        # Penalize for circular dependencies
        num_cycles = graph_metrics.get("num_cycles", 0)
        score -= num_cycles * 5
        
        return max(score, 0.0)
    
    def get_improvement_suggestions(self, score: ArchitectureScore) -> list[str]:
        """
        Get improvement suggestions based on the score.
        
        Args:
            score: ArchitectureScore
            
        Returns:
            List of improvement suggestions
        """
        suggestions = []
        
        if score.maintainability < 70:
            suggestions.append(
                "Mejorar mantenibilidad: reducir smells, refactorizar métodos complejos."
            )
        
        if score.modularity < 70:
            suggestions.append(
                "Mejorar modularidad: agrupar componentes relacionados, reducir componentes aislados."
            )
        
        if score.complexity < 70:
            suggestions.append(
                "Reducir complejidad: dividir métodos grandes, simplificar lógica."
            )
        
        if score.layering < 70:
            suggestions.append(
                "Mejorar separación de capas: respetar arquitectura Controller → Service → Repository."
            )
        
        if score.coupling < 70:
            suggestions.append(
                "Reducir acoplamiento: usar interfaces, inyección de dependencias, eliminar dependencias circulares."
            )
        
        if not suggestions:
            suggestions.append("¡Excelente arquitectura! Mantener las buenas prácticas.")
        
        return suggestions
