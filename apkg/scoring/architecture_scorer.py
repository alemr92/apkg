"""
Architecture Scorer - Sistema de puntuación de calidad arquitectónica.

Este módulo calcula un score global de calidad (0-100) basándose en múltiples
dimensiones del análisis de código:

- Complejidad (cyclomatic, cognitive)
- Acoplamiento (CBO, instability)
- Cohesión (LCOM4, TCC)
- Code Smells (cantidad y severidad)
- Violaciones arquitectónicas

El score ayuda a rastrear la evolución de la calidad del código a lo largo del tiempo.
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class DimensionScore:
    """Score de una dimensión específica de calidad."""
    
    name: str
    score: float  # 0.0 - 100.0
    weight: float  # Peso en el score total
    grade: str  # A, B, C, D, F
    issues: list[str]  # Problemas detectados
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "name": self.name,
            "score": round(self.score, 2),
            "weight": self.weight,
            "grade": self.grade,
            "issues": self.issues
        }


@dataclass
class ArchitectureScore:
    """Score global de arquitectura."""
    
    overall_score: float  # 0.0 - 100.0
    overall_grade: str  # A, B, C, D, F
    
    # Scores por dimensión
    complexity_score: DimensionScore
    coupling_score: DimensionScore
    cohesion_score: DimensionScore
    smells_score: DimensionScore
    architecture_score: DimensionScore
    
    # Estadísticas
    total_entities: int
    total_methods: int
    total_lines: int
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "overall_score": round(self.overall_score, 2),
            "overall_grade": self.overall_grade,
            "dimensions": {
                "complexity": self.complexity_score.to_dict(),
                "coupling": self.coupling_score.to_dict(),
                "cohesion": self.cohesion_score.to_dict(),
                "smells": self.smells_score.to_dict(),
                "architecture": self.architecture_score.to_dict()
            },
            "statistics": {
                "total_entities": self.total_entities,
                "total_methods": self.total_methods,
                "total_lines": self.total_lines
            }
        }


class ArchitectureScorer:
    """
    Calculador de score de calidad arquitectónica.
    
    Combina métricas de diferentes dimensiones en un score unificado
    que representa la calidad general del código.
    """
    
    # Pesos por dimensión (deben sumar 1.0)
    WEIGHTS = {
        "complexity": 0.25,    # 25% - Complejidad del código
        "coupling": 0.20,      # 20% - Acoplamiento entre clases
        "cohesion": 0.15,      # 15% - Cohesión interna
        "smells": 0.25,        # 25% - Code smells detectados
        "architecture": 0.15   # 15% - Violaciones arquitectónicas
    }
    
    def __init__(self, weights: dict[str, float] | None = None):
        """
        Inicializa el scorer.
        
        Args:
            weights: Pesos personalizados (opcional)
        """
        self.weights = weights or self.WEIGHTS
    
    def calculate_score(self, model: dict[str, Any]) -> ArchitectureScore:
        """
        Calcula el score global de arquitectura.
        
        Args:
            model: Modelo APKG con todos los análisis
            
        Returns:
            Score de arquitectura
        """
        # Calcular scores por dimensión
        complexity_score = self._score_complexity(model)
        coupling_score = self._score_coupling(model)
        cohesion_score = self._score_cohesion(model)
        smells_score = self._score_smells(model)
        architecture_score = self._score_architecture(model)
        
        # Calcular score global ponderado
        overall = (
            complexity_score.score * complexity_score.weight +
            coupling_score.score * coupling_score.weight +
            cohesion_score.score * cohesion_score.weight +
            smells_score.score * smells_score.weight +
            architecture_score.score * architecture_score.weight
        )
        
        # Obtener estadísticas
        stats = self._get_statistics(model)
        
        return ArchitectureScore(
            overall_score=overall,
            overall_grade=self._calculate_grade(overall),
            complexity_score=complexity_score,
            coupling_score=coupling_score,
            cohesion_score=cohesion_score,
            smells_score=smells_score,
            architecture_score=architecture_score,
            total_entities=stats["entities"],
            total_methods=stats["methods"],
            total_lines=stats["lines"]
        )
    
    def _score_complexity(self, model: dict[str, Any]) -> DimensionScore:
        """
        Calcula score de complejidad.
        
        Penaliza métodos con alta complejidad ciclomática y cognitiva.
        """
        issues = []
        
        # Contar métodos por nivel de complejidad
        low_complexity = 0
        medium_complexity = 0
        high_complexity = 0
        critical_complexity = 0
        total_methods = 0
        
        entities = model.get("entities", {})
        for entity_type in ["controllers", "services", "repositories"]:
            for entity in entities.get(entity_type, []):
                methods = entity.get("methods", [])
                total_methods += len(methods)
                
                for method in methods:
                    complexity = method.get("complexity", {})
                    cyclomatic = complexity.get("cyclomatic_complexity", 0)
                    
                    if cyclomatic <= 5:
                        low_complexity += 1
                    elif cyclomatic <= 10:
                        medium_complexity += 1
                    elif cyclomatic <= 20:
                        high_complexity += 1
                    else:
                        critical_complexity += 1
        
        if total_methods == 0:
            return DimensionScore(
                name="Complexity",
                score=100.0,
                weight=self.weights["complexity"],
                grade="A",
                issues=[]
            )
        
        # Calcular score: penalizar complejidad alta y crítica
        score = 100.0
        score -= (medium_complexity / total_methods) * 15  # -15 pts por médium
        score -= (high_complexity / total_methods) * 40    # -40 pts por high
        score -= (critical_complexity / total_methods) * 70  # -70 pts por critical
        score = max(0.0, score)
        
        # Generar issues
        if critical_complexity > 0:
            issues.append(f"{critical_complexity} métodos con complejidad crítica (>20)")
        if high_complexity > 0:
            issues.append(f"{high_complexity} métodos con complejidad alta (11-20)")
        
        return DimensionScore(
            name="Complexity",
            score=score,
            weight=self.weights["complexity"],
            grade=self._calculate_grade(score),
            issues=issues
        )
    
    def _score_coupling(self, model: dict[str, Any]) -> DimensionScore:
        """
        Calcula score de acoplamiento.
        
        Penaliza clases con alto coupling y alta instabilidad.
        """
        issues = []
        
        coupling_analysis = model.get("call_graph", {}).get("coupling_analysis", {})
        summary = coupling_analysis.get("summary", {})
        
        total_classes = summary.get("total_classes", 0)
        avg_cbo = summary.get("average_cbo", 0)
        highly_coupled_count = summary.get("highly_coupled_count", 0)
        unstable_count = summary.get("unstable_count", 0)

        # Fallback a métricas de entidades si no existen en call_graph
        if total_classes == 0:
            entity_coupling = []
            for cat in ["controllers", "services", "repositories"]:
                for e in model.get("entities", {}).get(cat, []):
                    cm = e.get("coupling_metrics")
                    if cm:
                        entity_coupling.append(cm)
            if entity_coupling:
                total_classes = len(entity_coupling)
                avg_cbo = sum(c.get("fan_out", 0) + c.get("fan_in", 0) for c in entity_coupling) / total_classes
                unstable_count = sum(1 for c in entity_coupling if c.get("instability", 0) > 0.7 or c.get("stability_level") == "unstable")
                highly_coupled_count = sum(1 for c in entity_coupling if (c.get("fan_out", 0) + c.get("fan_in", 0)) > 5)

        if total_classes == 0:
            return DimensionScore(
                name="Coupling",
                score=100.0,
                weight=self.weights["coupling"],
                grade="A",
                issues=[]
            )
        
        # Calcular score
        score = 100.0
        
        # Penalizar CBO promedio alto
        if avg_cbo > 10:
            score -= 30
        elif avg_cbo > 7:
            score -= 20
        elif avg_cbo > 5:
            score -= 10
        
        # Penalizar clases altamente acopladas
        highly_coupled_ratio = highly_coupled_count / total_classes
        score -= highly_coupled_ratio * 40
        
        # Penalizar clases inestables
        unstable_ratio = unstable_count / total_classes
        score -= unstable_ratio * 30
        
        score = max(0.0, score)
        
        # Generar issues
        if highly_coupled_count > 0:
            issues.append(f"{highly_coupled_count} clases altamente acopladas (CBO>10)")
        if unstable_count > 0:
            issues.append(f"{unstable_count} clases inestables (I>0.8)")
        if avg_cbo > 7:
            issues.append(f"CBO promedio alto: {avg_cbo:.1f}")
        
        return DimensionScore(
            name="Coupling",
            score=score,
            weight=self.weights["coupling"],
            grade=self._calculate_grade(score),
            issues=issues
        )
    
    def _score_cohesion(self, model: dict[str, Any]) -> DimensionScore:
        """
        Calcula score de cohesión.
        
        Penaliza clases con baja cohesión (LCOM4 alto).
        """
        issues = []
        
        cohesion_analysis = model.get("cohesion_analysis", {})
        summary = cohesion_analysis.get("summary", {})
        
        total_classes = summary.get("total_classes_analyzed", 0)
        if total_classes == 0:
            return DimensionScore(
                name="Cohesion",
                score=100.0,
                weight=self.weights["cohesion"],
                grade="A",
                issues=[]
            )
        
        avg_lcom4 = summary.get("average_lcom4", 1.0)
        avg_tcc = summary.get("average_tcc", 1.0)
        low_cohesion_count = summary.get("low_cohesion_count", 0)
        
        # Calcular score
        score = 100.0
        
        # Penalizar LCOM4 promedio alto
        if avg_lcom4 > 3:
            score -= 40
        elif avg_lcom4 > 2:
            score -= 25
        elif avg_lcom4 > 1.5:
            score -= 10
        
        # Penalizar TCC promedio bajo
        if avg_tcc < 0.4:
            score -= 30
        elif avg_tcc < 0.6:
            score -= 15
        
        # Penalizar clases con baja cohesión
        low_cohesion_ratio = low_cohesion_count / total_classes
        score -= low_cohesion_ratio * 30
        
        score = max(0.0, score)
        
        # Generar issues
        if low_cohesion_count > 0:
            issues.append(f"{low_cohesion_count} clases con baja cohesión (LCOM4≥3)")
        if avg_lcom4 > 2:
            issues.append(f"LCOM4 promedio alto: {avg_lcom4:.1f}")
        if avg_tcc < 0.6:
            issues.append(f"TCC promedio bajo: {avg_tcc:.2f}")
        
        return DimensionScore(
            name="Cohesion",
            score=score,
            weight=self.weights["cohesion"],
            grade=self._calculate_grade(score),
            issues=issues
        )
    
    def _score_smells(self, model: dict[str, Any]) -> DimensionScore:
        """
        Calcula score de code smells.
        
        Penaliza fuertemente smells críticos y altos.
        """
        issues = []
        
        smell_analysis = model.get("smell_analysis", {})
        summary = smell_analysis.get("summary", {})
        
        critical = summary.get("critical", 0)
        high = summary.get("high", 0)
        medium = summary.get("medium", 0)
        low = summary.get("low", 0)
        
        total_smells = critical + high + medium + low
        
        if total_smells == 0:
            return DimensionScore(
                name="Code Smells",
                score=100.0,
                weight=self.weights["smells"],
                grade="A",
                issues=[]
            )
        
        # Calcular score
        score = 100.0
        
        # Penalización por severidad (acumulativa)
        score -= critical * 15  # -15 pts por cada smell crítico
        score -= high * 8       # -8 pts por cada smell alto
        score -= medium * 3     # -3 pts por cada smell medio
        score -= low * 1        # -1 pt por cada smell bajo
        
        score = max(0.0, score)
        
        # Generar issues
        if critical > 0:
            issues.append(f"{critical} smells críticos")
        if high > 0:
            issues.append(f"{high} smells altos")
        if medium > 0:
            issues.append(f"{medium} smells medios")
        
        return DimensionScore(
            name="Code Smells",
            score=score,
            weight=self.weights["smells"],
            grade=self._calculate_grade(score),
            issues=issues
        )
    
    def _score_architecture(self, model: dict[str, Any]) -> DimensionScore:
        """
        Calcula score de arquitectura.
        
        Penaliza violaciones arquitectónicas.
        """
        issues = []
        
        arch_validation = model.get("call_graph", {}).get("architecture_validation", {})
        summary = arch_validation.get("summary", {})
        
        total_violations = summary.get("total", 0)
        critical_violations = summary.get("critical_count", 0)
        by_severity = dict(summary.get("by_severity", {}))

        # Comprobar violaciones a nivel de entidades
        entities = model.get("entities", {})
        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])
        repo_names = {r.get("name") for r in repositories if r.get("name")}

        extra_violations = 0
        if len(controllers) > 0 and len(repositories) > 0 and len(services) == 0:
            extra_violations += 1
            issues.append("Capa de servicios ausente entre controladores y repositorios")

        for c in controllers:
            c_deps = set(c.get("dependencies", []))
            direct_repo_deps = c_deps.intersection(repo_names)
            if direct_repo_deps:
                extra_violations += len(direct_repo_deps)
                issues.append(f"{c.get('name')} accede directamente a repositorios: {', '.join(direct_repo_deps)}")

        if extra_violations > 0:
            by_severity["high"] = by_severity.get("high", 0) + extra_violations
            total_violations += extra_violations

        if total_violations == 0:
            return DimensionScore(
                name="Architecture",
                score=100.0,
                weight=self.weights["architecture"],
                grade="A",
                issues=[]
            )
        
        # Calcular score
        score = 100.0
        
        # Penalización por severidad
        score -= by_severity.get("critical", 0) * 20  # -20 pts por cada crítica
        score -= by_severity.get("high", 0) * 10     # -10 pts por cada alta
        score -= by_severity.get("medium", 0) * 5    # -5 pts por cada media
        
        score = max(0.0, score)
        
        # Generar issues
        if critical_violations > 0:
            issues.append(f"{critical_violations} violaciones arquitectónicas críticas")
        if by_severity.get("high", 0) > 0:
            issues.append(f"{by_severity['high']} violaciones altas")
        
        return DimensionScore(
            name="Architecture",
            score=score,
            weight=self.weights["architecture"],
            grade=self._calculate_grade(score),
            issues=issues
        )
    
    def _get_statistics(self, model: dict[str, Any]) -> dict[str, int]:
        """Obtiene estadísticas básicas del proyecto."""
        entities = model.get("entities", {})
        
        total_entities = 0
        total_methods = 0
        total_lines = 0
        
        for entity_type in ["controllers", "services", "repositories", "dtos", "events"]:
            entity_list = entities.get(entity_type, [])
            total_entities += len(entity_list)
            
            for entity in entity_list:
                methods = entity.get("methods", [])
                total_methods += len(methods)
                total_lines += entity.get("lines_of_code", 0)
        
        return {
            "entities": total_entities,
            "methods": total_methods,
            "lines": total_lines
        }
    
    def _calculate_grade(self, score: float) -> str:
        """
        Convierte score numérico a letra.
        
        A: 90-100
        B: 80-89
        C: 70-79
        D: 60-69
        F: 0-59
        """
        if score >= 90:
            return "A"
        elif score >= 80:
            return "B"
        elif score >= 70:
            return "C"
        elif score >= 60:
            return "D"
        else:
            return "F"


def calculate_architecture_score(model: dict[str, Any]) -> dict[str, Any]:
    """
    Función de conveniencia para calcular el score.
    
    Args:
        model: Modelo APKG
        
    Returns:
        Score de arquitectura como diccionario
    """
    scorer = ArchitectureScorer()
    score = scorer.calculate_score(model)
    return score.to_dict()
