"""
Architectural Insight Generator.
Generates automatic observations, conclusions, and recommendations.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class Insight:
    """Represents an architectural insight."""
    type: str  # observation, risk, recommendation, strength
    category: str  # complexity, coupling, layering, modularity, etc.
    title: str
    description: str
    priority: str  # low, medium, high, critical
    confidence: float  # 0.0 to 1.0
    affected_entities: list[str]
    evidence: dict[str, Any]


class InsightGenerator:
    """Generates architectural insights from analysis data."""
    
    def __init__(self):
        self.insights: list[Insight] = []
    
    def generate_all(
        self,
        entities: list[dict[str, Any]],
        smells: list[Any],
        graph_metrics: dict[str, Any],
        score: Any
    ) -> list[Insight]:
        """
        Generate all insights from architecture analysis.
        
        Args:
            entities: List of entity dictionaries
            smells: List of detected smells
            graph_metrics: Graph analysis metrics
            score: ArchitectureScore
            
        Returns:
            List of generated insights
        """
        self.insights = []
        
        self._generate_complexity_insights(entities)
        self._generate_coupling_insights(entities, graph_metrics)
        self._generate_layering_insights(entities)
        self._generate_hotspot_insights(graph_metrics)
        self._generate_smell_insights(smells)
        self._generate_score_insights(score)
        self._generate_modularity_insights(entities, graph_metrics)
        self._generate_cycle_insights(graph_metrics)
        
        # Sort by priority and confidence
        priority_order = {"critical": 4, "high": 3, "medium": 2, "low": 1}
        self.insights.sort(
            key=lambda x: (priority_order.get(x.priority, 0), x.confidence),
            reverse=True
        )
        
        return self.insights
    
    def _generate_complexity_insights(self, entities: list[dict[str, Any]]) -> None:
        """Generate insights about code complexity."""
        if not entities:
            return
        
        # Find most complex entities
        complex_entities = sorted(
            entities,
            key=lambda e: e.get("complexity", {}).get("total_complexity", 0),
            reverse=True
        )[:5]
        
        top_entity = complex_entities[0] if complex_entities else None
        if not top_entity:
            return
        
        total_complexity = top_entity.get("complexity", {}).get("total_complexity", 0)
        
        if total_complexity > 100:
            self.insights.append(Insight(
                type="risk",
                category="complexity",
                title="Alta concentración de complejidad",
                description=f"{top_entity.get('name', '')} concentra una complejidad total de {total_complexity}. "
                           f"Esto dificulta el mantenimiento y aumenta el riesgo de bugs.",
                priority="high",
                confidence=0.9,
                affected_entities=[top_entity.get("name", "")],
                evidence={
                    "total_complexity": total_complexity,
                    "num_methods": len(top_entity.get("methods", [])),
                    "type": top_entity.get("type", "")
                }
            ))
        
        # Check average complexity across all entities
        total_avg = sum(
            e.get("complexity", {}).get("average_complexity", 0)
            for e in entities
        ) / len(entities)
        
        if total_avg > 10:
            self.insights.append(Insight(
                type="observation",
                category="complexity",
                title="Complejidad promedio elevada",
                description=f"La complejidad promedio del sistema es {total_avg:.1f}. "
                           f"Se recomienda mantenerla por debajo de 8.",
                priority="medium",
                confidence=0.85,
                affected_entities=[],
                evidence={"average_complexity": total_avg}
            ))
        elif total_avg < 5:
            self.insights.append(Insight(
                type="strength",
                category="complexity",
                title="Complejidad bien controlada",
                description=f"La complejidad promedio es {total_avg:.1f}, lo cual indica código simple y mantenible.",
                priority="low",
                confidence=0.9,
                affected_entities=[],
                evidence={"average_complexity": total_avg}
            ))
    
    def _generate_coupling_insights(
        self,
        entities: list[dict[str, Any]],
        graph_metrics: dict[str, Any]
    ) -> None:
        """Generate insights about coupling."""
        avg_degree = graph_metrics.get("average_degree", 0)
        
        if avg_degree > 7:
            self.insights.append(Insight(
                type="risk",
                category="coupling",
                title="Acoplamiento excesivo",
                description=f"El grado promedio de dependencias es {avg_degree:.1f}. "
                           f"Alto acoplamiento dificulta cambios y testing.",
                priority="high",
                confidence=0.88,
                affected_entities=[],
                evidence={"average_degree": avg_degree}
            ))
        elif avg_degree < 3:
            self.insights.append(Insight(
                type="strength",
                category="coupling",
                title="Bajo acoplamiento",
                description=f"El sistema mantiene bajo acoplamiento (grado promedio {avg_degree:.1f}). "
                           f"Esto facilita cambios y testing.",
                priority="low",
                confidence=0.9,
                affected_entities=[],
                evidence={"average_degree": avg_degree}
            ))
        
        # Check for highly coupled entities
        highly_coupled = [
            e for e in entities
            if len(e.get("dependencies", [])) > 10
        ]
        
        if highly_coupled:
            entity_names = [e.get("name", "") for e in highly_coupled[:3]]
            self.insights.append(Insight(
                type="risk",
                category="coupling",
                title="Componentes fuertemente acoplados",
                description=f"{len(highly_coupled)} componente(s) tienen más de 10 dependencias. "
                           f"Ejemplos: {', '.join(entity_names)}.",
                priority="medium",
                confidence=0.85,
                affected_entities=entity_names,
                evidence={"count": len(highly_coupled)}
            ))
    
    def _generate_layering_insights(self, entities: list[dict[str, Any]]) -> None:
        """Generate insights about layer architecture."""
        # Check layer distribution
        layer_counts = {}
        entity_types = {}  # name -> type mapping
        for entity in entities:
            layer = entity.get("type", "unknown")
            layer_counts[layer] = layer_counts.get(layer, 0) + 1
            entity_types[entity.get("name", "")] = layer
        
        total = len(entities)
        
        # Check if controllers dominate
        controller_ratio = layer_counts.get("controller", 0) / total if total > 0 else 0
        if controller_ratio > 0.5:
            self.insights.append(Insight(
                type="observation",
                category="layering",
                title="Alta proporción de controllers",
                description=f"{controller_ratio*100:.0f}% de componentes son controllers. "
                           f"Verificar que la lógica de negocio esté en services.",
                priority="medium",
                confidence=0.8,
                affected_entities=[],
                evidence={"controller_ratio": controller_ratio}
            ))
        
        # Check for missing layers
        expected = {"controller", "service", "repository"}
        actual = set(layer_counts.keys())
        missing = expected - actual
        
        if missing:
            self.insights.append(Insight(
                type="observation",
                category="layering",
                title="Capas faltantes",
                description=f"No se detectaron: {', '.join(missing)}. "
                           f"Verificar si es intencional o falta análisis.",
                priority="low",
                confidence=0.7,
                affected_entities=[],
                evidence={"missing_layers": list(missing)}
            ))
        elif len(actual & expected) == 3:
            self.insights.append(Insight(
                type="strength",
                category="layering",
                title="Arquitectura en capas completa",
                description="Se detectan las tres capas esperadas: Controller, Service, Repository.",
                priority="low",
                confidence=0.9,
                affected_entities=[],
                evidence={"layers": list(actual & expected)}
            ))
        
        # Detect layer violations using dependencies
        LAYER_ORDER = {"controller": 0, "service": 1, "repository": 2}
        violations = []
        
        for entity in entities:
            src_name = entity.get("name", "")
            src_type = entity.get("type", "")
            src_layer = LAYER_ORDER.get(src_type)
            if src_layer is None:
                continue
            
            for dep in entity.get("dependencies", []):
                dep_type = entity_types.get(dep, "")
                dep_layer = LAYER_ORDER.get(dep_type)
                if dep_layer is None:
                    continue
                
                # Controller → Repository (skipping service)
                if src_type == "controller" and dep_type == "repository":
                    violations.append({
                        "source": src_name,
                        "target": dep,
                        "violation": "layer_skip",
                        "description": f"{src_name} accede directamente a {dep} (saltando Service)"
                    })
                # Repository → Controller or Service → Controller (wrong direction)
                elif dep_layer < src_layer:
                    violations.append({
                        "source": src_name,
                        "target": dep,
                        "violation": "wrong_direction",
                        "description": f"{src_name} ({src_type}) depende de {dep} ({dep_type}) — dependencia invertida"
                    })
        
        if violations:
            self.insights.append(Insight(
                type="risk",
                category="layering",
                title=f"Violaciones de capas detectadas ({len(violations)})",
                description="Se detectaron dependencias que rompen la arquitectura en capas: " +
                           "; ".join(v["description"] for v in violations[:3]),
                priority="high",
                confidence=0.92,
                affected_entities=[v["source"] for v in violations],
                evidence={"violations": violations}
            ))
    
    def _generate_hotspot_insights(self, graph_metrics: dict[str, Any]) -> None:
        """Generate insights about architectural hotspots."""
        hotspots = graph_metrics.get("hotspots", [])
        
        if not hotspots:
            return
        
        top_hotspot = hotspots[0]
        
        self.insights.append(Insight(
            type="observation",
            category="architecture",
            title="Hotspot arquitectónico detectado",
            description=f"{top_hotspot.get('name', '')} es un punto central del sistema "
                       f"(centralidad: {top_hotspot.get('degree_centrality', 0):.2f}). "
                       f"Cambios aquí pueden tener alto impacto.",
            priority="medium",
            confidence=0.88,
            affected_entities=[top_hotspot.get("name", "")],
            evidence=top_hotspot
        ))
        
        if len(hotspots) > 5:
            self.insights.append(Insight(
                type="risk",
                category="architecture",
                title="Múltiples puntos críticos",
                description=f"Se detectaron {len(hotspots)} hotspots. "
                           f"Sistema tiene varios puntos de alta centralidad.",
                priority="medium",
                confidence=0.8,
                affected_entities=[h.get("name", "") for h in hotspots[:5]],
                evidence={"hotspot_count": len(hotspots)}
            ))
    
    def _generate_smell_insights(self, smells: list[Any]) -> None:
        """Generate insights from detected smells."""
        if not smells:
            self.insights.append(Insight(
                type="strength",
                category="quality",
                title="Sin smells arquitectónicos detectados",
                description="No se detectaron problemas arquitectónicos graves.",
                priority="low",
                confidence=0.95,
                affected_entities=[],
                evidence={}
            ))
            return
        
        # Group by type
        smell_types = {}
        for smell in smells:
            smell_type = getattr(smell, "type", "unknown")
            smell_types[smell_type] = smell_types.get(smell_type, 0) + 1
        
        # Most common smell
        most_common = max(smell_types.items(), key=lambda x: x[1])
        
        self.insights.append(Insight(
            type="risk",
            category="quality",
            title=f"Smell arquitectónico prevalente: {most_common[0]}",
            description=f"Se detectaron {most_common[1]} instancias de '{most_common[0]}'. "
                       f"Esto requiere atención.",
            priority="high",
            confidence=0.9,
            affected_entities=[],
            evidence={"smell_type": most_common[0], "count": most_common[1]}
        ))
    
    def _generate_score_insights(self, score: Any) -> None:
        """Generate insights from an architecture score.

        ``generate_all`` receives the ``ArchitectureScore`` dataclass, whose
        fields are ``overall_score`` and ``overall_grade``. Earlier versions
        read ``overall`` and ``grade``, so every score insight reported 0/F
        even when the real score was 39.8/F. Accept both the dataclass and the
        serialized dictionary shape.
        """
        if score is None:
            return

        def read_value(source: Any, *names: str, default: float | None = None) -> float | None:
            for name in names:
                value = source.get(name) if isinstance(source, dict) else getattr(source, name, None)
                if value is None:
                    continue
                if isinstance(value, dict):
                    value = value.get("score")
                if isinstance(value, (int, float)):
                    return float(value)
            return default

        def read_text(source: Any, *names: str, default: str = "") -> str:
            for name in names:
                value = source.get(name) if isinstance(source, dict) else getattr(source, name, None)
                if isinstance(value, str) and value:
                    return value
            return default

        overall = read_value(score, "overall_score", "overall", default=0.0) or 0.0
        grade = read_text(score, "overall_grade", "grade", default="N/A")
        health = read_text(score, "health_status")
        if not health:
            health = "Critical" if overall < 60 else "Needs improvement" if overall < 80 else "Healthy"

        if overall >= 80:
            self.insights.append(Insight(
                type="strength",
                category="overall",
                title=f"Arquitectura saludable (Score: {overall:.0f}/100, Grado: {grade})",
                description=f"El sistema tiene buena salud arquitectónica: {health}.",
                priority="low",
                confidence=0.95,
                affected_entities=[],
                evidence={"score": overall, "grade": grade}
            ))
        elif overall < 60:
            self.insights.append(Insight(
                type="risk",
                category="overall",
                title=f"Arquitectura necesita mejoras (Score: {overall:.0f}/100, Grado: {grade})",
                description=f"El estado arquitectónico es {health}. Requiere refactoring.",
                priority="critical",
                confidence=0.95,
                affected_entities=[],
                evidence={"score": overall, "grade": grade}
            ))

        # Read the dimensions that actually exist on ArchitectureScore. Do not
        # invent defaults for dimensions that were not measured.
        dimensions_source: Any = score
        if isinstance(score, dict) and isinstance(score.get("dimensions"), dict):
            dimensions_source = score["dimensions"]

        dimension_fields = [
            ("complexity", "Complejidad", ("complexity_score", "complexity")),
            ("coupling", "Acoplamiento", ("coupling_score", "coupling")),
            ("cohesion", "Cohesión", ("cohesion_score", "cohesion")),
            ("smells", "Code smells", ("smells_score", "smells")),
            ("architecture", "Arquitectura", ("architecture_score", "architecture")),
        ]
        dimensions: dict[str, tuple[str, float]] = {}
        for key, label, names in dimension_fields:
            value = read_value(dimensions_source, *names)
            if value is not None:
                dimensions[key] = (label, value)

        if dimensions:
            weakest_key, (weakest_label, weakest_value) = min(
                dimensions.items(), key=lambda item: item[1][1]
            )
            if weakest_value < 65:
                self.insights.append(Insight(
                    type="recommendation",
                    category=weakest_key,
                    title=f"{weakest_label} es el punto más débil",
                    description=(
                        f"Score de {weakest_label}: {weakest_value:.0f}/100. "
                        "Priorizar mejoras en esta área."
                    ),
                    priority="high",
                    confidence=0.9,
                    affected_entities=[],
                    evidence={"dimension": weakest_key, "score": weakest_value}
                ))
    
    def _generate_modularity_insights(
        self,
        entities: list[dict[str, Any]],
        graph_metrics: dict[str, Any]
    ) -> None:
        """Generate insights about modularity."""
        clusters = graph_metrics.get("clusters", [])
        isolated = graph_metrics.get("isolated_nodes", [])
        
        if len(clusters) > 0:
            self.insights.append(Insight(
                type="strength",
                category="modularity",
                title=f"Módulos bien definidos ({len(clusters)} cluster(s))",
                description="Se detectan grupos de componentes altamente relacionados, "
                           "lo cual indica buena cohesión modular.",
                priority="low",
                confidence=0.85,
                affected_entities=[],
                evidence={"cluster_count": len(clusters)}
            ))
        
        if len(isolated) > 0:
            isolation_ratio = len(isolated) / len(entities) if entities else 0
            if isolation_ratio > 0.2:
                self.insights.append(Insight(
                    type="observation",
                    category="modularity",
                    title="Componentes aislados detectados",
                    description=f"{len(isolated)} componente(s) no tienen dependencias. "
                               f"Verificar si están integrados correctamente.",
                    priority="low",
                    confidence=0.75,
                    affected_entities=isolated[:5],
                    evidence={"isolated_count": len(isolated)}
                ))
    
    def _generate_cycle_insights(self, graph_metrics: dict[str, Any]) -> None:
        """Generate insights about circular dependencies."""
        cycles = graph_metrics.get("cycles", [])
        num_cycles = len(cycles)
        
        if num_cycles == 0:
            self.insights.append(Insight(
                type="strength",
                category="dependencies",
                title="Sin dependencias circulares",
                description="No se detectaron ciclos en el grafo de dependencias.",
                priority="low",
                confidence=0.95,
                affected_entities=[],
                evidence={}
            ))
        elif num_cycles > 0:
            # Show first cycle as example
            example_cycle = cycles[0] if cycles else []
            
            priority = "critical" if num_cycles > 5 else "high"
            
            self.insights.append(Insight(
                type="risk",
                category="dependencies",
                title=f"{num_cycles} dependencia(s) circular(es) detectada(s)",
                description=f"Ciclos en dependencias dificultan testing y mantenimiento. "
                           f"Ejemplo: {' → '.join(example_cycle[:4])}.",
                priority=priority,
                confidence=0.95,
                affected_entities=example_cycle,
                evidence={"num_cycles": num_cycles, "cycles": cycles[:3]}
            ))
    
    def get_insights_by_priority(self, priority: str) -> list[Insight]:
        """Get insights filtered by priority."""
        return [i for i in self.insights if i.priority == priority]
    
    def get_insights_by_type(self, insight_type: str) -> list[Insight]:
        """Get insights filtered by type."""
        return [i for i in self.insights if i.type == insight_type]
    
    def get_top_insights(self, n: int = 10) -> list[Insight]:
        """Get top N insights by priority and confidence."""
        return self.insights[:n]
    
    def get_insight_summary(self) -> dict[str, Any]:
        """Get summary of insights."""
        by_type = {}
        by_priority = {}
        by_category = {}
        
        for insight in self.insights:
            by_type[insight.type] = by_type.get(insight.type, 0) + 1
            by_priority[insight.priority] = by_priority.get(insight.priority, 0) + 1
            by_category[insight.category] = by_category.get(insight.category, 0) + 1
        
        return {
            "total_insights": len(self.insights),
            "by_type": by_type,
            "by_priority": by_priority,
            "by_category": by_category,
            "critical_count": by_priority.get("critical", 0),
            "risk_count": by_type.get("risk", 0),
            "strength_count": by_type.get("strength", 0)
        }
