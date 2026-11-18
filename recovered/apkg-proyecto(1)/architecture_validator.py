"""
Architecture Validator - Detección de violaciones arquitectónicas.

Este módulo valida reglas arquitectónicas comunes en aplicaciones Java/Spring:
- Layered Architecture (Controller -> Service -> Repository)
- Dependency Direction (dependencies should go inward)
- No skip layers (Controller no debe llamar a Repository directamente)
- Circular dependencies (cycles between layers)
- Single Responsibility (classes with too many dependencies)

Las violaciones detectadas ayudan a mantener una arquitectura limpia y mantenible.
"""

from __future__ import annotations

import re
from dataclasses import dataclass
from enum import Enum
from typing import Any

try:
    import networkx as nx
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False
    nx = None  # type: ignore


class ViolationType(Enum):
    """Tipos de violaciones arquitectónicas."""
    
    LAYER_SKIP = "layer_skip"  # Controller -> Repository directo
    WRONG_DIRECTION = "wrong_direction"  # Repository -> Service
    CIRCULAR_DEPENDENCY = "circular_dependency"  # A -> B -> A
    GOD_CLASS = "god_class"  # Clase con demasiadas dependencias
    ORPHAN = "orphan"  # Clase sin conexiones
    TIGHT_COUPLING = "tight_coupling"  # Alta dependencia entre componentes


@dataclass
class ArchitectureViolation:
    """Representa una violación arquitectónica detectada."""
    
    type: ViolationType
    severity: str  # 'critical' | 'high' | 'medium' | 'low'
    message: str
    affected_nodes: list[str]
    details: dict[str, Any]
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte la violación a diccionario."""
        return {
            "type": self.type.value,
            "severity": self.severity,
            "message": self.message,
            "affected_nodes": self.affected_nodes,
            "details": self.details
        }


class ArchitectureValidator:
    """
    Validador de reglas arquitectónicas en grafos de dependencias.
    
    Detecta violaciones comunes de arquitectura limpia y patrones de diseño.
    """
    
    # Definición de capas estándar (orden de dependencia)
    LAYER_ORDER = {
        "controller": 1,
        "restcontroller": 1,
        "resource": 1,
        "endpoint": 1,
        "service": 2,
        "serviceimpl": 2,
        "component": 2,
        "repository": 3,
        "dao": 3,
        "model": 4,
        "entity": 4,
        "domain": 4,
        "dto": 4,
        "config": 5,
        "util": 5,
        "helper": 5
    }
    
    def __init__(self, graph: Any = None):
        """
        Inicializa el validador arquitectónico.
        
        Args:
            graph: Grafo NetworkX (DiGraph) de dependencias
        """
        if not HAS_NETWORKX:
            raise ImportError(
                "NetworkX is required for architecture validation. "
                "Install with: pip install networkx>=3.0"
            )
        
        self.graph = graph if graph is not None else nx.DiGraph()
        self.violations: list[ArchitectureViolation] = []
    
    def _get_layer(self, node: str) -> str | None:
        """
        Determina la capa arquitectónica de un nodo.
        
        Args:
            node: Nombre del nodo (ej: "UserController.getUser")
            
        Returns:
            Nombre de la capa o None si no se puede determinar
        """
        node_lower = node.lower()
        parts = re.split(r'[.\s]+', node_lower)
        
        # First pass: look for exact matches in each part (prefer longest)
        for part in parts:
            best = None
            for layer in self.LAYER_ORDER:
                if layer == part:
                    if best is None or len(layer) > len(best):
                        best = layer
            if best:
                return best
        
        # Second pass: look for substring matches in each part (prefer longest)
        for part in parts:
            best = None
            for layer in sorted(self.LAYER_ORDER, key=len, reverse=True):
                if layer in part:
                    if best is None or len(layer) > len(best):
                        best = layer
            if best:
                return best
        
        return None
    
    def _get_layer_level(self, layer: str | None) -> int:
        """
        Obtiene el nivel numérico de una capa (menor = más externa).
        
        Args:
            layer: Nombre de la capa
            
        Returns:
            Nivel numérico (1=Controller, 2=Service, 3=Repository, etc.)
        """
        if layer is None:
            return 999  # Unknown layer
        
        return self.LAYER_ORDER.get(layer, 999)
    
    def detect_layer_violations(self) -> list[ArchitectureViolation]:
        """
        Detecta violaciones de capas (layer skipping y wrong direction).
        
        Reglas:
        - Controller debe llamar a Service (no a Repository directamente)
        - Service debe llamar a Repository
        - No debe haber dependencias hacia afuera (Repository -> Service)
        
        Returns:
            Lista de violaciones detectadas
        """
        violations = []
        
        for source, target in self.graph.edges():
            source_layer = self._get_layer(source)
            target_layer = self._get_layer(target)
            
            if source_layer is None or target_layer is None:
                continue
            
            source_level = self._get_layer_level(source_layer)
            target_level = self._get_layer_level(target_layer)
            
            # Violación 1: Layer Skip (saltar capas)
            # Ej: Controller -> Repository (saltando Service)
            if source_level < target_level and (target_level - source_level) > 1:
                violations.append(ArchitectureViolation(
                    type=ViolationType.LAYER_SKIP,
                    severity="high",
                    message=f"{source_layer.capitalize()} should not directly call {target_layer.capitalize()}",
                    affected_nodes=[source, target],
                    details={
                        "source": source,
                        "target": target,
                        "source_layer": source_layer,
                        "target_layer": target_layer,
                        "expected_intermediate": "service"
                    }
                ))
            
            # Violación 2: Wrong Direction (dependencia invertida)
            # Ej: Repository -> Service (debería ser Service -> Repository)
            if source_level > target_level:
                violations.append(ArchitectureViolation(
                    type=ViolationType.WRONG_DIRECTION,
                    severity="critical",
                    message=f"{source_layer.capitalize()} should not depend on {target_layer.capitalize()}",
                    affected_nodes=[source, target],
                    details={
                        "source": source,
                        "target": target,
                        "source_layer": source_layer,
                        "target_layer": target_layer,
                        "reason": "Dependencies should flow inward (from outer to inner layers)"
                    }
                ))
        
        return violations
    
    def detect_circular_dependencies(self) -> list[ArchitectureViolation]:
        """
        Detecta dependencias circulares (ciclos en el grafo).
        
        Returns:
            Lista de violaciones de dependencias circulares
        """
        violations = []
        
        try:
            # Encontrar todos los ciclos simples
            cycles = list(nx.simple_cycles(self.graph))
            
            for cycle in cycles:
                if len(cycle) <= 1:  # Ignorar self-loops
                    continue
                
                # Determinar severidad según tamaño del ciclo
                if len(cycle) == 2:
                    severity = "high"
                elif len(cycle) <= 4:
                    severity = "medium"
                else:
                    severity = "low"
                
                violations.append(ArchitectureViolation(
                    type=ViolationType.CIRCULAR_DEPENDENCY,
                    severity=severity,
                    message=f"Circular dependency detected with {len(cycle)} components",
                    affected_nodes=cycle,
                    details={
                        "cycle": cycle,
                        "length": len(cycle),
                        "path": " -> ".join(cycle + [cycle[0]])
                    }
                ))
        except Exception:
            pass
        
        return violations
    
    def detect_god_classes(self, max_dependencies: int = 15) -> list[ArchitectureViolation]:
        """
        Detecta clases "God" (con demasiadas dependencias).
        
        Una clase con muchas dependencias viola el principio de Single Responsibility.
        
        Args:
            max_dependencies: Umbral para considerar una clase como "God"
            
        Returns:
            Lista de violaciones de God Class
        """
        violations = []
        
        for node in self.graph.nodes():
            out_degree = self.graph.out_degree(node)
            
            if out_degree > max_dependencies:
                severity = "critical" if out_degree > 25 else "high" if out_degree > 20 else "medium"
                
                # Obtener dependencias
                dependencies = list(self.graph.successors(node))
                
                violations.append(ArchitectureViolation(
                    type=ViolationType.GOD_CLASS,
                    severity=severity,
                    message=f"{node} has too many dependencies ({out_degree})",
                    affected_nodes=[node],
                    details={
                        "node": node,
                        "dependency_count": out_degree,
                        "max_allowed": max_dependencies,
                        "dependencies": dependencies[:10]  # Top 10
                    }
                ))
        
        return violations
    
    def detect_orphans(self) -> list[ArchitectureViolation]:
        """
        Detecta nodos "huérfanos" (sin conexiones).
        
        Returns:
            Lista de violaciones de nodos aislados
        """
        violations = []
        
        for node in self.graph.nodes():
            in_degree = self.graph.in_degree(node)
            out_degree = self.graph.out_degree(node)
            
            if in_degree == 0 and out_degree == 0:
                violations.append(ArchitectureViolation(
                    type=ViolationType.ORPHAN,
                    severity="low",
                    message=f"{node} is isolated (no connections)",
                    affected_nodes=[node],
                    details={
                        "node": node,
                        "reason": "No incoming or outgoing dependencies"
                    }
                ))
        
        return violations
    
    def detect_tight_coupling(self, threshold: int = 5) -> list[ArchitectureViolation]:
        """
        Detecta acoplamiento excesivo entre pares de componentes.
        
        Args:
            threshold: Número de llamadas para considerar tight coupling
            
        Returns:
            Lista de violaciones de tight coupling
        """
        violations = []
        
        # Verificar si las aristas tienen atributo 'weight' (frecuencia de llamadas)
        for source, target, data in self.graph.edges(data=True):
            weight = data.get("weight", 1)
            
            if weight >= threshold:
                violations.append(ArchitectureViolation(
                    type=ViolationType.TIGHT_COUPLING,
                    severity="medium",
                    message=f"Tight coupling between {source} and {target}",
                    affected_nodes=[source, target],
                    details={
                        "source": source,
                        "target": target,
                        "call_count": weight,
                        "threshold": threshold
                    }
                ))
        
        return violations
    
    def validate(self) -> list[ArchitectureViolation]:
        """
        Ejecuta todas las validaciones arquitectónicas.
        
        Returns:
            Lista de todas las violaciones detectadas
        """
        all_violations = []
        
        # Ejecutar todas las validaciones
        all_violations.extend(self.detect_layer_violations())
        all_violations.extend(self.detect_circular_dependencies())
        all_violations.extend(self.detect_god_classes())
        all_violations.extend(self.detect_orphans())
        all_violations.extend(self.detect_tight_coupling())
        
        # Ordenar por severidad
        severity_order = {"critical": 0, "high": 1, "medium": 2, "low": 3}
        all_violations.sort(key=lambda v: severity_order.get(v.severity, 999))
        
        self.violations = all_violations
        return all_violations
    
    def get_violations_by_type(self, violation_type: ViolationType) -> list[ArchitectureViolation]:
        """
        Obtiene violaciones de un tipo específico.
        
        Args:
            violation_type: Tipo de violación a filtrar
            
        Returns:
            Lista de violaciones del tipo especificado
        """
        return [v for v in self.violations if v.type == violation_type]
    
    def get_violations_by_severity(self, severity: str) -> list[ArchitectureViolation]:
        """
        Obtiene violaciones de una severidad específica.
        
        Args:
            severity: Severidad a filtrar ('critical', 'high', 'medium', 'low')
            
        Returns:
            Lista de violaciones de la severidad especificada
        """
        return [v for v in self.violations if v.severity == severity]
    
    def get_summary(self) -> dict[str, Any]:
        """
        Genera un resumen de las violaciones detectadas.
        
        Returns:
            Diccionario con estadísticas de violaciones
        """
        if not self.violations:
            return {
                "total": 0,
                "by_type": {},
                "by_severity": {},
                "critical_count": 0,
                "has_critical": False
            }
        
        by_type: dict[str, int] = {}
        by_severity: dict[str, int] = {}
        
        for violation in self.violations:
            # Contar por tipo
            vtype = violation.type.value
            by_type[vtype] = by_type.get(vtype, 0) + 1
            
            # Contar por severidad
            sev = violation.severity
            by_severity[sev] = by_severity.get(sev, 0) + 1
        
        return {
            "total": len(self.violations),
            "by_type": by_type,
            "by_severity": by_severity,
            "critical_count": by_severity.get("critical", 0),
            "has_critical": by_severity.get("critical", 0) > 0
        }


def validate_architecture(graph: Any) -> dict[str, Any]:
    """
    Función de conveniencia para validación arquitectónica completa.
    
    Args:
        graph: Grafo NetworkX de dependencias
        
    Returns:
        Diccionario con violaciones y resumen
    """
    if not HAS_NETWORKX:
        return {
            "error": "NetworkX not installed",
            "violations": [],
            "summary": {}
        }
    
    validator = ArchitectureValidator(graph)
    violations = validator.validate()
    
    return {
        "violations": [v.to_dict() for v in violations],
        "summary": validator.get_summary()
    }
