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
        "cohesion": 0.10,      # 10% - Cohesión interna (LCOM4)
        "smells": 0.25,        # 25% - Code smells detectados
        "architecture": 0.20   # 20% - Capas y violaciones arquitectónicas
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
        
        Usa coupling_metrics de entities (fan_in, fan_out, instability).
        Penaliza clases con alto fan_out y alta instabilidad.
        """
        issues = []
        
        # Collect coupling metrics from entities
        entities = model.get("entities", {})
        all_entities = []
        for entity_type in ["controllers", "services", "repositories", "dtos"]:
            all_entities.extend(entities.get(entity_type, []))
        
        total_classes = len(all_entities)
        if total_classes == 0:
            return DimensionScore(
                name="Coupling",
                score=100.0,
                weight=self.weights["coupling"],
                grade="A",
                issues=[]
            )
        
        # Calculate from entity coupling_metrics
        total_fan_out = 0
        highly_coupled_count = 0
        unstable_count = 0
        entities_with_metrics = 0
        
        for entity in all_entities:
            coupling = entity.get("coupling_metrics", {})
            if not coupling:
                continue
            entities_with_metrics += 1
            fan_out = coupling.get("fan_out", 0)
            instability = coupling.get("instability", 0)
            total_fan_out += fan_out
            if fan_out > 5:
                highly_coupled_count += 1
            if instability > 0.8:
                unstable_count += 1
        
        if entities_with_metrics == 0:
            # Backward compatibility for models that only expose call-graph
            # coupling analysis (legacy outputs and external model producers).
            legacy = model.get("call_graph", {}).get("coupling_analysis", {}).get("summary", {})
            if legacy.get("total_classes", 0):
                total = int(legacy.get("total_classes", 0) or 0)
                avg_cbo = float(legacy.get("average_cbo", 0) or 0)
                highly_coupled = int(legacy.get("highly_coupled_count", 0) or 0)
                unstable = int(legacy.get("unstable_count", 0) or 0)
                score = 100.0
                if avg_cbo > 10:
                    score -= 30
                elif avg_cbo > 7:
                    score -= 20
                elif avg_cbo > 5:
                    score -= 10
                score -= (highly_coupled / total) * 40
                score -= (unstable / total) * 30
                if highly_coupled > 0:
                    issues.append(f"{highly_coupled} clases altamente acopladas (CBO>10)")
                if unstable > 0:
                    issues.append(f"{unstable} clases inestables (I>0.8)")
                if avg_cbo > 7:
                    issues.append(f"CBO promedio alto: {avg_cbo:.1f}")
                score = max(0.0, score)
                return DimensionScore(
                    name="Coupling",
                    score=score,
                    weight=self.weights["coupling"],
                    grade=self._calculate_grade(score),
                    issues=issues,
                )

            # Fallback: use dependency count from entities
            for entity in all_entities:
                deps = entity.get("dependencies", [])
                if len(deps) > 5:
                    highly_coupled_count += 1
                total_fan_out += len(deps)
            entities_with_metrics = total_classes
        
        avg_fan_out = total_fan_out / entities_with_metrics if entities_with_metrics else 0
        
        # Calcular score
        score = 100.0
        
        # Penalizar fan_out promedio alto
        if avg_fan_out > 6:
            score -= 25
        elif avg_fan_out > 4:
            score -= 15
        elif avg_fan_out > 3:
            score -= 8
        
        # Penalizar clases altamente acopladas
        highly_coupled_ratio = highly_coupled_count / total_classes
        score -= highly_coupled_ratio * 35
        
        # Penalizar clases inestables
        unstable_ratio = unstable_count / total_classes
        score -= unstable_ratio * 25
        
        score = max(0.0, score)
        
        # Generar issues
        if highly_coupled_count > 0:
            issues.append(f"{highly_coupled_count} clases altamente acopladas (fan_out>5)")
        if unstable_count > 0:
            issues.append(f"{unstable_count} clases inestables (I>0.8)")
        if avg_fan_out > 4:
            issues.append(f"Fan-out promedio alto: {avg_fan_out:.1f}")
        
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
        
        Usa cohesion_metrics de entities (LCOM4).
        Penaliza clases con baja cohesión (LCOM4 alto).
        """
        issues = []
        
        # Collect cohesion metrics from entities
        entities = model.get("entities", {})
        all_entities = []
        for entity_type in ["controllers", "services", "repositories", "dtos"]:
            all_entities.extend(entities.get(entity_type, []))
        
        total_classes = len(all_entities)
        if total_classes == 0:
            return DimensionScore(
                name="Cohesion",
                score=100.0,
                weight=self.weights["cohesion"],
                grade="A",
                issues=[]
            )
        
        total_lcom4 = 0
        low_cohesion_count = 0
        entities_with_metrics = 0
        
        for entity in all_entities:
            cohesion = entity.get("cohesion_metrics", {})
            if not cohesion:
                continue
            entities_with_metrics += 1
            lcom4 = cohesion.get("lcom4", 1)
            total_lcom4 += lcom4
            if lcom4 >= 6:
                low_cohesion_count += 1
        
        if entities_with_metrics == 0:
            # No cohesion data available — assume decent cohesion (neutral score)
            return DimensionScore(
                name="Cohesion",
                score=75.0,
                weight=self.weights["cohesion"],
                grade="C",
                issues=["Sin métricas de cohesión disponibles"]
            )
        
        avg_lcom4 = total_lcom4 / entities_with_metrics
        
        # Calcular score
        score = 100.0
        
        # Penalizar LCOM4 promedio alto (threshold relaxed: services typically have LCOM4 3-5)
        if avg_lcom4 > 8:
            score -= 35
        elif avg_lcom4 > 5:
            score -= 15
        elif avg_lcom4 > 3:
            score -= 5
        
        # Penalizar clases con baja cohesión (LCOM4 >= 6)
        low_cohesion_ratio = low_cohesion_count / total_classes
        score -= low_cohesion_ratio * 25
        
        score = max(0.0, score)
        
        # Generar issues
        if low_cohesion_count > 0:
            issues.append(f"{low_cohesion_count} clases con baja cohesión (LCOM4≥4)")
        if avg_lcom4 > 3:
            issues.append(f"LCOM4 promedio alto: {avg_lcom4:.1f}")
        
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
        Calcula score de arquitectura / layering.
        
        Evalúa la correcta separación en capas y coherencia de dependencias.
        Uses entity data to detect if layers are complete and proper.
        """
        issues = []

        # Backward compatibility: models produced with call-graph validation
        # still carry explicit severity counts. Honour them before applying the
        # entity-based layer heuristics.
        legacy = model.get("call_graph", {}).get("architecture_validation", {}).get("summary", {})
        legacy_total = int(legacy.get("total", 0) or 0)
        if legacy_total > 0:
            by_severity = dict(legacy.get("by_severity", {}))
            score = 100.0
            score -= by_severity.get("critical", 0) * 20
            score -= by_severity.get("high", 0) * 10
            score -= by_severity.get("medium", 0) * 5
            if by_severity.get("critical", 0) > 0:
                issues.append(f"{by_severity['critical']} violaciones arquitectónicas críticas")
            if by_severity.get("high", 0) > 0:
                issues.append(f"{by_severity['high']} violaciones altas")
            score = max(0.0, score)
            return DimensionScore(
                name="Architecture",
                score=score,
                weight=self.weights["architecture"],
                grade=self._calculate_grade(score),
                issues=issues,
            )

        entities = model.get("entities", {})
        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])
        
        total_entities = len(controllers) + len(services) + len(repositories)
        if total_entities == 0:
            return DimensionScore(
                name="Architecture",
                score=100.0,
                weight=self.weights["architecture"],
                grade="A",
                issues=[]
            )
        
        score = 100.0
        
        # Check layer completeness (need all 3 layers for proper architecture)
        layers_present = sum([
            1 if controllers else 0,
            1 if services else 0,
            1 if repositories else 0,
        ])
        
        if layers_present < 3:
            missing = []
            if not controllers:
                missing.append("Controller")
            if not services:
                missing.append("Service")
            if not repositories:
                missing.append("Repository")
            score -= (3 - layers_present) * 15
            issues.append(f"Capas faltantes: {', '.join(missing)}")
        
        # Check for layer violations: controllers depending directly on repositories
        layer_violations = 0
        for ctrl in controllers:
            deps = ctrl.get("dependencies", [])
            repo_names = {r.get("name", "") for r in repositories}
            for dep in deps:
                if dep in repo_names:
                    layer_violations += 1
        
        if layer_violations > 0:
            score -= min(30, layer_violations * 10)
            issues.append(f"{layer_violations} violaciones de capa (Controller→Repository directo)")
        
        # Check service-to-controller (wrong direction)
        wrong_direction = 0
        ctrl_names = {c.get("name", "") for c in controllers}
        for svc in services:
            deps = svc.get("dependencies", [])
            for dep in deps:
                if dep in ctrl_names:
                    wrong_direction += 1
        
        if wrong_direction > 0:
            score -= min(20, wrong_direction * 10)
            issues.append(f"{wrong_direction} dependencias en dirección incorrecta (Service→Controller)")
        
        # Reward proper layering: controllers → services → repositories
        proper_flows = 0
        svc_names = {s.get("name", "") for s in services}
        for ctrl in controllers:
            deps = ctrl.get("dependencies", [])
            if any(d in svc_names for d in deps):
                proper_flows += 1
        for svc in services:
            deps = svc.get("dependencies", [])
            repo_names_set = {r.get("name", "") for r in repositories}
            if any(d in repo_names_set for d in deps):
                proper_flows += 1
        
        if proper_flows > 0 and layers_present == 3:
            # Bonus for proper flow
            score = min(100.0, score + 10)
        
        score = max(0.0, score)
        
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
