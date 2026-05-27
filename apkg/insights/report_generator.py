"""
Report Generator - Generador de reportes de análisis arquitectónico.

Este módulo consolida todos los análisis realizados (complejidad, coupling,
cohesión, smells, scoring, insights) en un reporte estructurado y accionable.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any
from datetime import datetime

# Import opcional del RecommendationEngine
try:
    from apkg.insights.recommendation_engine import RecommendationEngine
    HAS_RECOMMENDATION_ENGINE = True
except ImportError:
    HAS_RECOMMENDATION_ENGINE = False


@dataclass
class ExecutiveSummary:
    """Resumen ejecutivo del análisis."""
    
    project_name: str
    analysis_date: str
    overall_score: float
    overall_grade: str
    health_status: str
    total_entities: int
    total_methods: int
    total_lines: int
    critical_issues_count: int
    high_issues_count: int
    key_findings: list[str]
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "project_name": self.project_name,
            "analysis_date": self.analysis_date,
            "overall_score": round(self.overall_score, 2),
            "overall_grade": self.overall_grade,
            "health_status": self.health_status,
            "total_entities": self.total_entities,
            "total_methods": self.total_methods,
            "total_lines": self.total_lines,
            "critical_issues_count": self.critical_issues_count,
            "high_issues_count": self.high_issues_count,
            "key_findings": self.key_findings
        }


@dataclass
class DimensionReport:
    """Reporte de una dimensión específica."""
    
    name: str
    score: float
    grade: str
    status: str  # excellent, good, acceptable, needs_improvement, critical
    issues: list[str]
    recommendations: list[str]
    metrics: dict[str, Any]
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "name": self.name,
            "score": round(self.score, 2),
            "grade": self.grade,
            "status": self.status,
            "issues": self.issues,
            "recommendations": self.recommendations,
            "metrics": self.metrics
        }


@dataclass
class CriticalIssue:
    """Problema crítico detectado."""
    
    severity: str
    category: str
    title: str
    description: str
    affected_entities: list[str]
    recommendation: str
    impact: str  # high, medium, low
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "severity": self.severity,
            "category": self.category,
            "title": self.title,
            "description": self.description,
            "affected_entities": self.affected_entities,
            "recommendation": self.recommendation,
            "impact": self.impact
        }


@dataclass
class AnalysisReport:
    """Reporte completo de análisis arquitectónico."""
    
    executive_summary: ExecutiveSummary
    dimension_reports: dict[str, DimensionReport]
    critical_issues: list[CriticalIssue]
    insights: list[dict[str, Any]]
    recommendations: list[dict[str, Any]]
    metrics_summary: dict[str, Any]
    metadata: dict[str, Any] = field(default_factory=dict)
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "executive_summary": self.executive_summary.to_dict(),
            "dimension_reports": {
                name: report.to_dict() 
                for name, report in self.dimension_reports.items()
            },
            "critical_issues": [issue.to_dict() for issue in self.critical_issues],
            "insights": self.insights,
            "recommendations": self.recommendations,
            "metrics_summary": self.metrics_summary,
            "metadata": self.metadata
        }


class ReportGenerator:
    """
    Generador de reportes de análisis arquitectónico.
    
    Consolida todos los análisis en un reporte estructurado y accionable.
    """
    
    def __init__(self, project_name: str = "Unknown Project"):
        """
        Inicializa el generador de reportes.
        
        Args:
            project_name: Nombre del proyecto analizado
        """
        self.project_name = project_name
    
    def generate_report(self, model: dict[str, Any]) -> AnalysisReport:
        """
        Genera un reporte completo a partir del modelo APKG.
        
        Args:
            model: Modelo APKG con todos los análisis
            
        Returns:
            Reporte de análisis completo
        """
        # Generar secciones del reporte
        exec_summary = self._generate_executive_summary(model)
        dimension_reports = self._generate_dimension_reports(model)
        critical_issues = self._extract_critical_issues(model)
        insights = self._extract_insights(model)
        recommendations = self._generate_recommendations(model)
        metrics_summary = self._generate_metrics_summary(model)
        metadata = self._generate_metadata(model)
        
        return AnalysisReport(
            executive_summary=exec_summary,
            dimension_reports=dimension_reports,
            critical_issues=critical_issues,
            insights=insights,
            recommendations=recommendations,
            metrics_summary=metrics_summary,
            metadata=metadata
        )
    
    def _generate_executive_summary(self, model: dict[str, Any]) -> ExecutiveSummary:
        """Genera el resumen ejecutivo."""
        arch_score = model.get("architecture_score", {})
        smell_analysis = model.get("smell_analysis", {})
        
        overall_score = arch_score.get("overall_score", 0)
        overall_grade = arch_score.get("overall_grade", "F")
        
        # Determinar health status
        if overall_score >= 90:
            health_status = "Excelente"
        elif overall_score >= 75:
            health_status = "Bueno"
        elif overall_score >= 60:
            health_status = "Aceptable"
        elif overall_score >= 40:
            health_status = "Necesita Mejoras"
        else:
            health_status = "Crítico"
        
        # Contar issues
        smell_summary = smell_analysis.get("summary", {})
        critical_count = smell_summary.get("critical", 0)
        high_count = smell_summary.get("high", 0)
        
        # Obtener estadísticas
        stats = arch_score.get("statistics", {})
        total_entities = stats.get("total_entities", 0)
        total_methods = stats.get("total_methods", 0)
        total_lines = stats.get("total_lines", 0)
        
        # Generar key findings
        key_findings = self._generate_key_findings(model)
        
        return ExecutiveSummary(
            project_name=self.project_name,
            analysis_date=datetime.now().strftime("%Y-%m-%d %H:%M:%S"),
            overall_score=overall_score,
            overall_grade=overall_grade,
            health_status=health_status,
            total_entities=total_entities,
            total_methods=total_methods,
            total_lines=total_lines,
            critical_issues_count=critical_count,
            high_issues_count=high_count,
            key_findings=key_findings
        )
    
    def _generate_key_findings(self, model: dict[str, Any]) -> list[str]:
        """Genera los hallazgos clave del análisis."""
        findings = []
        
        arch_score = model.get("architecture_score", {})
        dimensions = arch_score.get("dimensions", {})
        
        # Revisar cada dimensión
        for dim_name, dim_data in dimensions.items():
            score = dim_data.get("score", 100)
            issues = dim_data.get("issues", [])
            
            if score < 60 and issues:
                # Tomar el primer issue como finding clave
                findings.append(f"{dim_name.capitalize()}: {issues[0]}")
        
        # Limitar a 5 findings más importantes
        return findings[:5]
    
    def _generate_dimension_reports(
        self, 
        model: dict[str, Any]
    ) -> dict[str, DimensionReport]:
        """Genera reportes por dimensión."""
        dimension_reports = {}
        
        arch_score = model.get("architecture_score", {})
        dimensions = arch_score.get("dimensions", {})
        
        for dim_name, dim_data in dimensions.items():
            score = dim_data.get("score", 100)
            grade = dim_data.get("grade", "A")
            issues = dim_data.get("issues", [])
            
            # Determinar status
            if score >= 90:
                status = "excellent"
            elif score >= 75:
                status = "good"
            elif score >= 60:
                status = "acceptable"
            elif score >= 40:
                status = "needs_improvement"
            else:
                status = "critical"
            
            # Generar recomendaciones específicas
            recommendations = self._generate_dimension_recommendations(
                dim_name, score, issues
            )
            
            # Extraer métricas relevantes
            metrics = self._extract_dimension_metrics(model, dim_name)
            
            dimension_reports[dim_name] = DimensionReport(
                name=dim_name,
                score=score,
                grade=grade,
                status=status,
                issues=issues,
                recommendations=recommendations,
                metrics=metrics
            )
        
        return dimension_reports
    
    def _generate_dimension_recommendations(
        self,
        dimension: str,
        score: float,
        issues: list[str]
    ) -> list[str]:
        """Genera recomendaciones específicas por dimensión."""
        recommendations = []
        
        if dimension == "complexity":
            if score < 70:
                recommendations.append(
                    "Refactorizar métodos con alta complejidad ciclomática (>10)"
                )
                recommendations.append(
                    "Aplicar Extract Method para simplificar lógica compleja"
                )
                recommendations.append(
                    "Considerar patrones como Strategy o Command para reducir complejidad"
                )
        
        elif dimension == "coupling":
            if score < 70:
                recommendations.append(
                    "Introducir interfaces para reducir dependencias directas"
                )
                recommendations.append(
                    "Aplicar Dependency Inversion Principle"
                )
                recommendations.append(
                    "Eliminar dependencias circulares detectadas"
                )
        
        elif dimension == "cohesion":
            if score < 70:
                recommendations.append(
                    "Agrupar métodos relacionados en clases más cohesivas"
                )
                recommendations.append(
                    "Aplicar Extract Class para separar responsabilidades"
                )
                recommendations.append(
                    "Revisar clases con LCOM4 > 2"
                )
        
        elif dimension == "smells":
            if score < 70:
                recommendations.append(
                    "Priorizar corrección de smells críticos (God Class, Fat Controller)"
                )
                recommendations.append(
                    "Dividir clases grandes en componentes más pequeños"
                )
                recommendations.append(
                    "Mover lógica de negocio de Controllers a Services"
                )
        
        elif dimension == "architecture":
            if score < 70:
                recommendations.append(
                    "Corregir violaciones de arquitectura en capas"
                )
                recommendations.append(
                    "Asegurar que Controllers solo llamen a Services"
                )
                recommendations.append(
                    "Implementar patrón Repository correctamente"
                )
        
        return recommendations
    
    def _extract_dimension_metrics(
        self,
        model: dict[str, Any],
        dimension: str
    ) -> dict[str, Any]:
        """Extrae métricas relevantes para una dimensión."""
        metrics = {}
        
        if dimension == "complexity":
            # Extraer métricas de complejidad
            entities = model.get("entities", {})
            total_complexity = 0
            method_count = 0
            
            for entity_type in ["controllers", "services", "repositories"]:
                for entity in entities.get(entity_type, []):
                    for method in entity.get("methods", []):
                        complexity = method.get("complexity", {})
                        total_complexity += complexity.get("cyclomatic_complexity", 0)
                        method_count += 1
            
            metrics["average_complexity"] = (
                total_complexity / method_count if method_count > 0 else 0
            )
            metrics["total_methods"] = method_count
        
        elif dimension == "coupling":
            coupling_analysis = model.get("call_graph", {}).get("coupling_analysis", {})
            summary = coupling_analysis.get("summary", {})
            metrics["average_cbo"] = summary.get("average_cbo", 0)
            metrics["highly_coupled_count"] = summary.get("highly_coupled_count", 0)
            metrics["unstable_count"] = summary.get("unstable_count", 0)
        
        elif dimension == "cohesion":
            cohesion_analysis = model.get("cohesion_analysis", {})
            summary = cohesion_analysis.get("summary", {})
            metrics["average_lcom4"] = summary.get("average_lcom4", 1.0)
            metrics["average_tcc"] = summary.get("average_tcc", 1.0)
            metrics["low_cohesion_count"] = summary.get("low_cohesion_count", 0)
        
        elif dimension == "smells":
            smell_analysis = model.get("smell_analysis", {})
            summary = smell_analysis.get("summary", {})
            metrics["critical_smells"] = summary.get("critical", 0)
            metrics["high_smells"] = summary.get("high", 0)
            metrics["medium_smells"] = summary.get("medium", 0)
            metrics["low_smells"] = summary.get("low", 0)
            metrics["total_smells"] = smell_analysis.get("total_count", 0)
        
        elif dimension == "architecture":
            arch_validation = model.get("call_graph", {}).get(
                "architecture_validation", {}
            )
            summary = arch_validation.get("summary", {})
            metrics["total_violations"] = summary.get("total", 0)
            metrics["critical_violations"] = summary.get("critical_count", 0)
            by_severity = summary.get("by_severity", {})
            metrics["violations_by_severity"] = by_severity
        
        return metrics
    
    def _extract_critical_issues(self, model: dict[str, Any]) -> list[CriticalIssue]:
        """Extrae los problemas críticos del análisis."""
        critical_issues = []
        
        smell_analysis = model.get("smell_analysis", {})
        critical_smells = smell_analysis.get("critical", [])
        
        # Convertir smells críticos a CriticalIssue
        for smell in critical_smells[:10]:  # Top 10
            issue = CriticalIssue(
                severity="CRITICAL",
                category=smell.get("type", "unknown"),
                title=smell.get("description", ""),
                description=smell.get("description", ""),
                affected_entities=[smell.get("entity", "")],
                recommendation=smell.get("recommendation", ""),
                impact="high"
            )
            critical_issues.append(issue)
        
        # Agregar violaciones arquitectónicas críticas
        arch_validation = model.get("call_graph", {}).get(
            "architecture_validation", {}
        )
        violations = arch_validation.get("violations", [])
        
        for violation in violations:
            if violation.get("severity") == "critical":
                issue = CriticalIssue(
                    severity="CRITICAL",
                    category="architecture",
                    title=f"Violación arquitectónica: {violation.get('type', '')}",
                    description=violation.get("description", ""),
                    affected_entities=[
                        violation.get("from", ""),
                        violation.get("to", "")
                    ],
                    recommendation="Corregir la arquitectura en capas",
                    impact="high"
                )
                critical_issues.append(issue)
        
        # Limitar a 15 issues más críticos
        return critical_issues[:15]
    
    def _extract_insights(self, model: dict[str, Any]) -> list[dict[str, Any]]:
        """Extrae insights del modelo."""
        insights_data = model.get("insights", [])
        
        # Convertir a diccionarios si son objetos
        insights = []
        for insight in insights_data:
            if hasattr(insight, "to_dict"):
                insights.append(insight.to_dict())
            elif isinstance(insight, dict):
                insights.append(insight)
            else:
                # Convertir dataclass a dict manualmente
                insights.append({
                    "type": getattr(insight, "type", ""),
                    "category": getattr(insight, "category", ""),
                    "title": getattr(insight, "title", ""),
                    "description": getattr(insight, "description", ""),
                    "priority": getattr(insight, "priority", ""),
                    "confidence": getattr(insight, "confidence", 0),
                    "affected_entities": getattr(insight, "affected_entities", []),
                    "evidence": getattr(insight, "evidence", {})
                })
        
        return insights
    
    def _generate_recommendations(self, model: dict[str, Any]) -> list[dict[str, Any]]:
        """Genera recomendaciones priorizadas."""
        # Usar RecommendationEngine si está disponible
        if HAS_RECOMMENDATION_ENGINE:
            try:
                engine = RecommendationEngine()
                recommendations = engine.generate_recommendations(model)
                return [rec.to_dict() for rec in recommendations]
            except Exception:
                # Si falla, usar método básico
                pass
        
        # Método básico de generación de recomendaciones
        recommendations = []
        
        arch_score = model.get("architecture_score", {})
        dimensions = arch_score.get("dimensions", {})
        
        # Priorizar dimensiones con scores más bajos
        sorted_dimensions = sorted(
            dimensions.items(),
            key=lambda x: x[1].get("score", 100)
        )
        
        priority_order = ["critical", "high", "medium", "low"]
        priority_index = 0
        
        for dim_name, dim_data in sorted_dimensions:
            score = dim_data.get("score", 100)
            
            if score < 90:  # Solo dimensiones con problemas
                dim_recommendations = self._generate_dimension_recommendations(
                    dim_name, score, dim_data.get("issues", [])
                )
                
                # Determinar prioridad basada en score
                if score < 40:
                    priority = "critical"
                elif score < 60:
                    priority = "high"
                elif score < 75:
                    priority = "medium"
                else:
                    priority = "low"
                
                for rec_text in dim_recommendations:
                    recommendations.append({
                        "priority": priority,
                        "category": dim_name,
                        "recommendation": rec_text,
                        "estimated_effort": self._estimate_effort(dim_name, rec_text),
                        "expected_impact": self._estimate_impact(score)
                    })
        
        # Ordenar por prioridad
        priority_map = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        recommendations.sort(
            key=lambda x: priority_map.get(x["priority"], 0),
            reverse=True
        )
        
        return recommendations
    
    def _estimate_effort(self, dimension: str, recommendation: str) -> str:
        """Estima el esfuerzo de una recomendación."""
        # Heurística simple basada en palabras clave
        if "Extract" in recommendation or "Refactorizar" in recommendation:
            return "medium"
        elif "Introducir interfaces" in recommendation:
            return "high"
        elif "Revisar" in recommendation:
            return "low"
        else:
            return "medium"
    
    def _estimate_impact(self, score: float) -> str:
        """Estima el impacto de mejorar una dimensión."""
        if score < 40:
            return "very_high"
        elif score < 60:
            return "high"
        elif score < 75:
            return "medium"
        else:
            return "low"
    
    def _generate_metrics_summary(self, model: dict[str, Any]) -> dict[str, Any]:
        """Genera resumen de métricas clave."""
        entities = model.get("entities", {})
        
        total_controllers = len(entities.get("controllers", []))
        total_services = len(entities.get("services", []))
        total_repositories = len(entities.get("repositories", []))
        total_dtos = len(entities.get("dtos", []))
        
        smell_analysis = model.get("smell_analysis", {})
        arch_score = model.get("architecture_score", {})
        
        return {
            "entity_counts": {
                "controllers": total_controllers,
                "services": total_services,
                "repositories": total_repositories,
                "dtos": total_dtos,
                "total": total_controllers + total_services + total_repositories + total_dtos
            },
            "quality_metrics": {
                "overall_score": arch_score.get("overall_score", 0),
                "overall_grade": arch_score.get("overall_grade", "F"),
                "total_smells": smell_analysis.get("total_count", 0),
                "critical_smells": smell_analysis.get("summary", {}).get("critical", 0)
            },
            "architecture_metrics": self._extract_architecture_metrics(model)
        }
    
    def _extract_architecture_metrics(self, model: dict[str, Any]) -> dict[str, Any]:
        """Extrae métricas arquitectónicas clave."""
        call_graph = model.get("call_graph", {})
        graph_analysis = call_graph.get("graph_analysis", {})
        
        return {
            "total_nodes": graph_analysis.get("num_nodes", 0),
            "total_edges": graph_analysis.get("num_edges", 0),
            "density": graph_analysis.get("density", 0),
            "average_degree": graph_analysis.get("average_degree", 0),
            "num_cycles": graph_analysis.get("num_cycles", 0),
            "num_clusters": len(graph_analysis.get("clusters", []))
        }
    
    def _generate_metadata(self, model: dict[str, Any]) -> dict[str, Any]:
        """Genera metadata del reporte."""
        return {
            "report_version": "1.0",
            "generator": "APKG Report Generator",
            "generated_at": datetime.now().isoformat(),
            "model_version": model.get("version", "unknown")
        }


def generate_analysis_report(
    model: dict[str, Any],
    project_name: str = "Unknown Project"
) -> dict[str, Any]:
    """
    Función de conveniencia para generar un reporte.
    
    Args:
        model: Modelo APKG
        project_name: Nombre del proyecto
        
    Returns:
        Reporte de análisis como diccionario
    """
    generator = ReportGenerator(project_name=project_name)
    report = generator.generate_report(model)
    return report.to_dict()
