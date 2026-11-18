"""
Recommendation Engine - Motor de recomendaciones contextuales.

Genera recomendaciones priorizadas y accionables basadas en el análisis
arquitectónico completo. Considera impacto, esfuerzo, y dependencias entre
recomendaciones.
"""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any
from enum import Enum


class Priority(Enum):
    """Niveles de prioridad."""
    CRITICAL = "critical"
    HIGH = "high"
    MEDIUM = "medium"
    LOW = "low"


class Effort(Enum):
    """Niveles de esfuerzo estimado."""
    VERY_LOW = "very_low"    # < 1 día
    LOW = "low"              # 1-3 días
    MEDIUM = "medium"        # 1-2 semanas
    HIGH = "high"            # 2-4 semanas
    VERY_HIGH = "very_high"  # > 1 mes


class Impact(Enum):
    """Niveles de impacto esperado."""
    VERY_LOW = "very_low"
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"
    VERY_HIGH = "very_high"


@dataclass
class ActionStep:
    """Paso de acción concreto."""
    
    step_number: int
    description: str
    expected_outcome: str
    resources: list[str] = field(default_factory=list)


@dataclass
class Recommendation:
    """Recomendación contextual completa."""
    
    id: str
    title: str
    description: str
    category: str
    priority: Priority
    effort: Effort
    impact: Impact
    
    # Detalles
    rationale: str  # Por qué es importante
    affected_entities: list[str]
    metrics_before: dict[str, Any]
    metrics_after_expected: dict[str, Any]
    
    # Acción
    action_steps: list[ActionStep]
    prerequisites: list[str] = field(default_factory=list)  # IDs de otras recomendaciones
    
    # Metadata
    tags: list[str] = field(default_factory=list)
    references: list[str] = field(default_factory=list)  # Links a docs, patrones, etc.
    
    def get_roi_score(self) -> float:
        """
        Calcula un score de ROI (Return on Investment).
        
        Mayor impacto + menor esfuerzo = mayor ROI
        """
        impact_scores = {
            Impact.VERY_LOW: 1,
            Impact.LOW: 2,
            Impact.MEDIUM: 3,
            Impact.HIGH: 4,
            Impact.VERY_HIGH: 5
        }
        
        effort_scores = {
            Effort.VERY_LOW: 5,
            Effort.LOW: 4,
            Effort.MEDIUM: 3,
            Effort.HIGH: 2,
            Effort.VERY_HIGH: 1
        }
        
        impact_value = impact_scores.get(self.impact, 3)
        effort_value = effort_scores.get(self.effort, 3)
        
        # ROI = impacto / esfuerzo (normalizado 0-1)
        return (impact_value * effort_value) / 25.0
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "id": self.id,
            "title": self.title,
            "description": self.description,
            "category": self.category,
            "priority": self.priority.value,
            "effort": self.effort.value,
            "impact": self.impact.value,
            "rationale": self.rationale,
            "affected_entities": self.affected_entities,
            "metrics_before": self.metrics_before,
            "metrics_after_expected": self.metrics_after_expected,
            "action_steps": [
                {
                    "step_number": step.step_number,
                    "description": step.description,
                    "expected_outcome": step.expected_outcome,
                    "resources": step.resources
                }
                for step in self.action_steps
            ],
            "prerequisites": self.prerequisites,
            "tags": self.tags,
            "references": self.references,
            "roi_score": round(self.get_roi_score(), 3)
        }


@dataclass
class RecommendationRoadmap:
    """Roadmap de mejoras recomendado."""
    
    quick_wins: list[Recommendation]  # Alto impacto, bajo esfuerzo
    strategic_improvements: list[Recommendation]  # Alto impacto, alto esfuerzo
    technical_debt: list[Recommendation]  # Mejoras de mantenibilidad
    long_term: list[Recommendation]  # Mejoras de largo plazo
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "quick_wins": [r.to_dict() for r in self.quick_wins],
            "strategic_improvements": [r.to_dict() for r in self.strategic_improvements],
            "technical_debt": [r.to_dict() for r in self.technical_debt],
            "long_term": [r.to_dict() for r in self.long_term]
        }


class RecommendationEngine:
    """
    Motor de generación de recomendaciones contextuales.
    
    Analiza el modelo APKG completo y genera recomendaciones priorizadas
    y accionables.
    """
    
    def __init__(self):
        """Inicializa el motor de recomendaciones."""
        self.recommendations: list[Recommendation] = []
        self.next_id = 1
    
    def generate_recommendations(self, model: dict[str, Any]) -> list[Recommendation]:
        """
        Genera todas las recomendaciones del modelo.
        
        Args:
            model: Modelo APKG con todos los análisis
            
        Returns:
            Lista de recomendaciones priorizadas
        """
        self.recommendations = []
        self.next_id = 1
        
        # Generar recomendaciones por categoría
        self._generate_complexity_recommendations(model)
        self._generate_coupling_recommendations(model)
        self._generate_cohesion_recommendations(model)
        self._generate_smell_recommendations(model)
        self._generate_architecture_recommendations(model)
        
        # Ordenar por ROI (impacto/esfuerzo)
        self.recommendations.sort(key=lambda r: r.get_roi_score(), reverse=True)
        
        return self.recommendations
    
    def generate_roadmap(self, model: dict[str, Any]) -> RecommendationRoadmap:
        """
        Genera un roadmap de mejoras organizado por tipo.
        
        Args:
            model: Modelo APKG
            
        Returns:
            Roadmap de recomendaciones
        """
        recommendations = self.generate_recommendations(model)
        
        quick_wins = []
        strategic_improvements = []
        technical_debt = []
        long_term = []
        
        for rec in recommendations:
            # Quick wins: bajo esfuerzo, alto impacto
            if rec.effort in [Effort.VERY_LOW, Effort.LOW] and \
               rec.impact in [Impact.HIGH, Impact.VERY_HIGH]:
                quick_wins.append(rec)
            
            # Strategic: alto impacto, cualquier esfuerzo
            elif rec.impact in [Impact.HIGH, Impact.VERY_HIGH]:
                strategic_improvements.append(rec)
            
            # Technical debt: smells y mantenibilidad
            elif rec.category in ["smells", "complexity", "cohesion"]:
                technical_debt.append(rec)
            
            # Long term: resto
            else:
                long_term.append(rec)
        
        return RecommendationRoadmap(
            quick_wins=quick_wins,
            strategic_improvements=strategic_improvements,
            technical_debt=technical_debt,
            long_term=long_term
        )
    
    def _generate_id(self) -> str:
        """Genera un ID único para una recomendación."""
        rec_id = f"REC-{self.next_id:03d}"
        self.next_id += 1
        return rec_id
    
    def _generate_complexity_recommendations(self, model: dict[str, Any]) -> None:
        """Genera recomendaciones sobre complejidad."""
        entities = model.get("entities", {})
        
        # Buscar métodos con alta complejidad
        high_complexity_methods = []
        
        for entity_type in ["controllers", "services", "repositories"]:
            for entity in entities.get(entity_type, []):
                entity_name = entity.get("name", "")
                for method in entity.get("methods", []):
                    complexity = method.get("complexity", {})
                    cyclomatic = complexity.get("cyclomatic_complexity", 0)
                    
                    if cyclomatic > 15:
                        high_complexity_methods.append({
                            "entity": entity_name,
                            "method": method.get("name", ""),
                            "complexity": cyclomatic
                        })
        
        if high_complexity_methods:
            # Agrupar por entidad
            entities_with_complex_methods = {}
            for item in high_complexity_methods:
                entity = item["entity"]
                if entity not in entities_with_complex_methods:
                    entities_with_complex_methods[entity] = []
                entities_with_complex_methods[entity].append(item)
            
            # Crear recomendación por entidad
            for entity_name, methods in entities_with_complex_methods.items():
                avg_complexity = sum(m["complexity"] for m in methods) / len(methods)
                
                self.recommendations.append(Recommendation(
                    id=self._generate_id(),
                    title=f"Reducir complejidad en {entity_name}",
                    description=f"{entity_name} contiene {len(methods)} método(s) con "
                                f"complejidad ciclomática muy alta (promedio: {avg_complexity:.1f}).",
                    category="complexity",
                    priority=Priority.HIGH if avg_complexity > 20 else Priority.MEDIUM,
                    effort=Effort.MEDIUM if len(methods) <= 3 else Effort.HIGH,
                    impact=Impact.HIGH,
                    rationale="La alta complejidad ciclomática dificulta la comprensión, "
                             "testing y mantenimiento del código. Métodos complejos son "
                             "más propensos a bugs.",
                    affected_entities=[entity_name],
                    metrics_before={"average_complexity": avg_complexity, "method_count": len(methods)},
                    metrics_after_expected={"average_complexity": 5.0, "method_count": len(methods)},
                    action_steps=[
                        ActionStep(
                            step_number=1,
                            description="Identificar bloques lógicos independientes en cada método",
                            expected_outcome="Mapa de responsabilidades dentro del método",
                            resources=["IDE refactoring tools"]
                        ),
                        ActionStep(
                            step_number=2,
                            description="Aplicar Extract Method para extraer lógica a métodos privados",
                            expected_outcome="Métodos más pequeños y enfocados",
                            resources=["Refactoring: Improving the Design of Existing Code"]
                        ),
                        ActionStep(
                            step_number=3,
                            description="Considerar patrones como Strategy o Template Method si hay condicionales complejos",
                            expected_outcome="Lógica más extensible y testeable",
                            resources=["Design Patterns: Elements of Reusable OO Software"]
                        ),
                        ActionStep(
                            step_number=4,
                            description="Añadir tests unitarios para cada método extraído",
                            expected_outcome="Cobertura de tests incrementada",
                            resources=["JUnit/TestNG"]
                        )
                    ],
                    tags=["refactoring", "complexity", "code-quality"],
                    references=[
                        "https://refactoring.guru/extract-method",
                        "https://martinfowler.com/bliki/CyclomaticComplexity.html"
                    ]
                ))
    
    def _generate_coupling_recommendations(self, model: dict[str, Any]) -> None:
        """Genera recomendaciones sobre acoplamiento."""
        coupling_analysis = model.get("call_graph", {}).get("coupling_analysis", {})
        summary = coupling_analysis.get("summary", {})
        
        highly_coupled = summary.get("highly_coupled_count", 0)
        avg_cbo = summary.get("average_cbo", 0)
        
        if highly_coupled > 0:
            self.recommendations.append(Recommendation(
                id=self._generate_id(),
                title="Reducir acoplamiento entre componentes",
                description=f"{highly_coupled} clase(s) están altamente acopladas (CBO > 10). "
                           f"El CBO promedio del sistema es {avg_cbo:.1f}.",
                category="coupling",
                priority=Priority.HIGH if highly_coupled > 5 else Priority.MEDIUM,
                effort=Effort.HIGH,
                impact=Impact.VERY_HIGH,
                rationale="Alto acoplamiento dificulta cambios, aumenta el impacto de bugs, "
                         "y complica el testing. Componentes acoplados deben cambiar juntos.",
                affected_entities=[],
                metrics_before={"highly_coupled_count": highly_coupled, "average_cbo": avg_cbo},
                metrics_after_expected={"highly_coupled_count": 0, "average_cbo": 6.0},
                action_steps=[
                    ActionStep(
                        step_number=1,
                        description="Identificar dependencias innecesarias usando análisis de call graph",
                        expected_outcome="Lista de dependencias candidatas a eliminar",
                        resources=["Dependency analysis tools"]
                    ),
                    ActionStep(
                        step_number=2,
                        description="Introducir interfaces para invertir dependencias",
                        expected_outcome="Dependencias apuntan a abstracciones, no a implementaciones",
                        resources=["SOLID principles - Dependency Inversion"]
                    ),
                    ActionStep(
                        step_number=3,
                        description="Aplicar Facade pattern para simplificar dependencias complejas",
                        expected_outcome="Menos puntos de acoplamiento",
                        resources=["Design Patterns"]
                    ),
                    ActionStep(
                        step_number=4,
                        description="Usar eventos/mensajes para desacoplar componentes",
                        expected_outcome="Comunicación asíncrona y desacoplada",
                        resources=["Event-driven architecture patterns"]
                    )
                ],
                tags=["coupling", "architecture", "design"],
                references=[
                    "https://en.wikipedia.org/wiki/Coupling_(computer_programming)",
                    "https://martinfowler.com/ieeeSoftware/coupling.pdf"
                ]
            ))
    
    def _generate_cohesion_recommendations(self, model: dict[str, Any]) -> None:
        """Genera recomendaciones sobre cohesión."""
        cohesion_analysis = model.get("cohesion_analysis", {})
        summary = cohesion_analysis.get("summary", {})
        
        low_cohesion_count = summary.get("low_cohesion_count", 0)
        avg_lcom4 = summary.get("average_lcom4", 1.0)
        
        if low_cohesion_count > 0:
            self.recommendations.append(Recommendation(
                id=self._generate_id(),
                title="Mejorar cohesión de clases",
                description=f"{low_cohesion_count} clase(s) tienen baja cohesión (LCOM4 ≥ 3). "
                           f"Esto indica múltiples responsabilidades en una misma clase.",
                category="cohesion",
                priority=Priority.MEDIUM,
                effort=Effort.MEDIUM,
                impact=Impact.MEDIUM,
                rationale="Baja cohesión indica que la clase tiene múltiples responsabilidades "
                         "no relacionadas, violando Single Responsibility Principle.",
                affected_entities=[],
                metrics_before={"low_cohesion_count": low_cohesion_count, "average_lcom4": avg_lcom4},
                metrics_after_expected={"low_cohesion_count": 0, "average_lcom4": 1.5},
                action_steps=[
                    ActionStep(
                        step_number=1,
                        description="Identificar grupos de métodos que trabajan con datos relacionados",
                        expected_outcome="Clusters de responsabilidades",
                        resources=["LCOM4 analysis"]
                    ),
                    ActionStep(
                        step_number=2,
                        description="Aplicar Extract Class para separar responsabilidades",
                        expected_outcome="Clases más cohesivas y enfocadas",
                        resources=["Refactoring techniques"]
                    ),
                    ActionStep(
                        step_number=3,
                        description="Verificar que cada clase tiene una única razón para cambiar",
                        expected_outcome="Conformidad con SRP",
                        resources=["SOLID principles"]
                    )
                ],
                tags=["cohesion", "refactoring", "solid"],
                references=[
                    "https://en.wikipedia.org/wiki/Cohesion_(computer_science)",
                    "https://www.aivosto.com/project/help/pm-oo-cohesion.html"
                ]
            ))
    
    def _generate_smell_recommendations(self, model: dict[str, Any]) -> None:
        """Genera recomendaciones basadas en smells detectados."""
        smell_analysis = model.get("smell_analysis", {})
        summary = smell_analysis.get("summary", {})
        by_type = smell_analysis.get("by_type", {})
        
        critical_count = summary.get("critical", 0)
        high_count = summary.get("high", 0)
        
        # God Classes
        god_classes = by_type.get("GOD_CLASS", [])
        if god_classes:
            for smell in god_classes[:3]:  # Top 3
                entity_name = smell.get("entity", "")
                
                self.recommendations.append(Recommendation(
                    id=self._generate_id(),
                    title=f"Refactorizar God Class: {entity_name}",
                    description=smell.get("description", ""),
                    category="smells",
                    priority=Priority.CRITICAL,
                    effort=Effort.VERY_HIGH,
                    impact=Impact.VERY_HIGH,
                    rationale="God Classes violan SRP, son difíciles de entender y mantener, "
                             "y centralizan demasiada lógica en un solo lugar.",
                    affected_entities=[entity_name],
                    metrics_before=smell.get("metrics", {}),
                    metrics_after_expected={
                        "lines_of_code": 200,
                        "method_count": 10,
                        "lcom4": 1.0
                    },
                    action_steps=[
                        ActionStep(
                            step_number=1,
                            description="Analizar responsabilidades y agrupar métodos relacionados",
                            expected_outcome="Mapa de responsabilidades de la clase",
                            resources=["Class responsibility analysis"]
                        ),
                        ActionStep(
                            step_number=2,
                            description="Extraer cada grupo de responsabilidades a una nueva clase",
                            expected_outcome="Múltiples clases cohesivas",
                            resources=["Extract Class refactoring"]
                        ),
                        ActionStep(
                            step_number=3,
                            description="Usar composición para coordinar las nuevas clases",
                            expected_outcome="Delegación clara de responsabilidades",
                            resources=["Composition over inheritance"]
                        ),
                        ActionStep(
                            step_number=4,
                            description="Actualizar tests y verificar que la funcionalidad se mantiene",
                            expected_outcome="Tests pasando sin cambios en comportamiento",
                            resources=["Regression testing"]
                        )
                    ],
                    tags=["code-smell", "god-class", "refactoring", "critical"],
                    references=[
                        "https://refactoring.guru/smells/large-class",
                        smell.get("recommendation", "")
                    ]
                ))
        
        # Fat Controllers
        fat_controllers = by_type.get("FAT_CONTROLLER", [])
        if fat_controllers:
            self.recommendations.append(Recommendation(
                id=self._generate_id(),
                title="Mover lógica de negocio de Controllers a Services",
                description=f"{len(fat_controllers)} controller(s) contienen lógica de negocio. "
                           "Los controllers deben ser delgados y delegar a services.",
                category="smells",
                priority=Priority.HIGH,
                effort=Effort.MEDIUM,
                impact=Impact.HIGH,
                rationale="Controllers con lógica de negocio dificultan el testing y reutilización. "
                         "La lógica de negocio debe estar en la capa de servicio.",
                affected_entities=[s.get("entity", "") for s in fat_controllers],
                metrics_before={"fat_controller_count": len(fat_controllers)},
                metrics_after_expected={"fat_controller_count": 0},
                action_steps=[
                    ActionStep(
                        step_number=1,
                        description="Identificar lógica de negocio en métodos del controller",
                        expected_outcome="Lista de métodos que requieren refactoring",
                        resources=["Code review"]
                    ),
                    ActionStep(
                        step_number=2,
                        description="Crear/extender service classes para la lógica extraída",
                        expected_outcome="Services con lógica de negocio",
                        resources=["Service layer pattern"]
                    ),
                    ActionStep(
                        step_number=3,
                        description="Actualizar controllers para delegar a services",
                        expected_outcome="Controllers delgados que solo coordinan",
                        resources=["Layered architecture"]
                    ),
                    ActionStep(
                        step_number=4,
                        description="Mover tests de lógica a service layer",
                        expected_outcome="Tests de negocio en services, tests de coordinación en controllers",
                        resources=["Testing best practices"]
                    )
                ],
                tags=["code-smell", "fat-controller", "layered-architecture"],
                references=[
                    "https://martinfowler.com/eaaCatalog/serviceLayer.html"
                ]
            ))
        
        # Cyclic Dependencies
        cyclic_deps = by_type.get("CYCLIC_DEPENDENCY", [])
        if cyclic_deps:
            self.recommendations.append(Recommendation(
                id=self._generate_id(),
                title="Eliminar dependencias circulares",
                description=f"{len(cyclic_deps)} ciclo(s) de dependencia detectado(s). "
                           "Las dependencias circulares complican el diseño y el build.",
                category="smells",
                priority=Priority.HIGH,
                effort=Effort.HIGH,
                impact=Impact.HIGH,
                rationale="Las dependencias circulares crean acoplamiento fuerte, dificultan "
                         "el testing unitario y pueden causar problemas en build/deployment.",
                affected_entities=[],
                metrics_before={"cycle_count": len(cyclic_deps)},
                metrics_after_expected={"cycle_count": 0},
                action_steps=[
                    ActionStep(
                        step_number=1,
                        description="Visualizar los ciclos usando el call graph",
                        expected_outcome="Diagrama de dependencias circulares",
                        resources=["Graph visualization tools"]
                    ),
                    ActionStep(
                        step_number=2,
                        description="Aplicar Dependency Inversion: extraer interfaz común",
                        expected_outcome="Dependencias apuntan a abstracciones",
                        resources=["Dependency Inversion Principle"]
                    ),
                    ActionStep(
                        step_number=3,
                        description="Considerar Mediator pattern si múltiples componentes interactúan",
                        expected_outcome="Componentes desacoplados que se comunican vía mediador",
                        resources=["Mediator pattern"]
                    ),
                    ActionStep(
                        step_number=4,
                        description="Reestructurar packages para reflejar dependencias unidireccionales",
                        expected_outcome="Arquitectura en capas clara",
                        resources=["Package principles"]
                    )
                ],
                tags=["code-smell", "cyclic-dependency", "architecture"],
                references=[
                    "https://en.wikipedia.org/wiki/Circular_dependency",
                    "https://stackoverflow.com/questions/1897537/how-do-you-break-a-dependency-cycle"
                ]
            ))
    
    def _generate_architecture_recommendations(self, model: dict[str, Any]) -> None:
        """Genera recomendaciones sobre arquitectura."""
        arch_validation = model.get("call_graph", {}).get("architecture_validation", {})
        summary = arch_validation.get("summary", {})
        
        total_violations = summary.get("total", 0)
        critical_violations = summary.get("critical_count", 0)
        
        if total_violations > 0:
            self.recommendations.append(Recommendation(
                id=self._generate_id(),
                title="Corregir violaciones de arquitectura en capas",
                description=f"{total_violations} violación(es) de arquitectura detectada(s), "
                           f"{critical_violations} son críticas.",
                category="architecture",
                priority=Priority.CRITICAL if critical_violations > 0 else Priority.HIGH,
                effort=Effort.MEDIUM if total_violations <= 5 else Effort.HIGH,
                impact=Impact.VERY_HIGH,
                rationale="Las violaciones arquitectónicas erosionan el diseño del sistema, "
                         "creando dependencias no deseadas y dificultando la evolución.",
                affected_entities=[],
                metrics_before={"violation_count": total_violations, "critical_count": critical_violations},
                metrics_after_expected={"violation_count": 0, "critical_count": 0},
                action_steps=[
                    ActionStep(
                        step_number=1,
                        description="Revisar cada violación y entender la dependencia incorrecta",
                        expected_outcome="Lista priorizada de violaciones a corregir",
                        resources=["Architecture validation report"]
                    ),
                    ActionStep(
                        step_number=2,
                        description="Para violations Controller→Repository: introducir Service intermedio",
                        expected_outcome="Controllers solo dependen de Services",
                        resources=["Layered architecture pattern"]
                    ),
                    ActionStep(
                        step_number=3,
                        description="Para layer skips: crear componentes en capa intermedia",
                        expected_outcome="Flujo Controller → Service → Repository respetado",
                        resources=["Clean architecture"]
                    ),
                    ActionStep(
                        step_number=4,
                        description="Configurar ArchUnit o similar para prevenir regresiones",
                        expected_outcome="Tests automatizados de arquitectura",
                        resources=["ArchUnit library"]
                    )
                ],
                tags=["architecture", "layered-architecture", "violations"],
                references=[
                    "https://archunit.org/",
                    "https://martinfowler.com/bliki/PresentationDomainDataLayering.html"
                ]
            ))


def generate_recommendations(model: dict[str, Any]) -> list[dict[str, Any]]:
    """
    Función de conveniencia para generar recomendaciones.
    
    Args:
        model: Modelo APKG
        
    Returns:
        Lista de recomendaciones como diccionarios
    """
    engine = RecommendationEngine()
    recommendations = engine.generate_recommendations(model)
    return [r.to_dict() for r in recommendations]


def generate_roadmap(model: dict[str, Any]) -> dict[str, Any]:
    """
    Función de conveniencia para generar roadmap.
    
    Args:
        model: Modelo APKG
        
    Returns:
        Roadmap de recomendaciones como diccionario
    """
    engine = RecommendationEngine()
    roadmap = engine.generate_roadmap(model)
    return roadmap.to_dict()
