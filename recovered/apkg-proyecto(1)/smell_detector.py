"""
Architectural smell detector.
Detects code and architecture smells: God classes, Fat controllers, layer violations, etc.
"""
from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass(frozen=True, slots=True)
class Smell:
    """Represents an architectural smell."""
    type: str  # god_class, fat_controller, cyclic_dependency, etc.
    severity: str  # low, medium, high, critical
    entity: str  # Affected entity name
    description: str
    recommendation: str
    confidence: float  # 0.0 to 1.0
    evidence: dict[str, Any]  # Supporting evidence


class SmellDetector:
    """Detects architectural and code smells."""
    
    # Thresholds for smell detection
    GOD_CLASS_METHOD_THRESHOLD = 15
    GOD_CLASS_COMPLEXITY_THRESHOLD = 100
    FAT_CONTROLLER_METHOD_THRESHOLD = 10
    FAT_SERVICE_METHOD_THRESHOLD = 12
    HIGH_COMPLEXITY_THRESHOLD = 20
    EXCESSIVE_DEPENDENCIES_THRESHOLD = 10
    
    def __init__(self):
        self.smells: list[Smell] = []
    
    def detect_all(self, entities: list[dict[str, Any]]) -> list[Smell]:
        """
        Detect all smells in the architecture.
        
        Args:
            entities: List of entity dictionaries
            
        Returns:
            List of detected smells
        """
        self.smells = []
        
        for entity in entities:
            self._detect_god_class(entity)
            self._detect_fat_controller(entity)
            self._detect_fat_service(entity)
            self._detect_high_complexity(entity)
            self._detect_excessive_dependencies(entity)
            self._detect_layer_violations(entity, entities)
        
        return self.smells
    
    def _detect_god_class(self, entity: dict[str, Any]) -> None:
        """Detect God Class: too many methods and responsibilities."""
        entity_type = entity.get("type", "")
        methods = entity.get("methods", [])
        num_methods = len(methods)
        
        if num_methods < self.GOD_CLASS_METHOD_THRESHOLD:
            return
        
        # Check complexity too
        complexity = entity.get("complexity", {})
        total_complexity = complexity.get("total_complexity", 0)
        
        if total_complexity < self.GOD_CLASS_COMPLEXITY_THRESHOLD:
            return
        
        # Calculate confidence based on how far over threshold
        method_ratio = num_methods / self.GOD_CLASS_METHOD_THRESHOLD
        complexity_ratio = total_complexity / self.GOD_CLASS_COMPLEXITY_THRESHOLD
        confidence = min((method_ratio + complexity_ratio) / 4, 1.0)
        
        severity = "high" if confidence > 0.8 else "medium"
        
        self.smells.append(Smell(
            type="god_class",
            severity=severity,
            entity=entity.get("name", ""),
            description=f"Clase con {num_methods} métodos y complejidad total de {total_complexity}. "
                       f"Probablemente tiene demasiadas responsabilidades.",
            recommendation="Considerar dividir en múltiples clases con responsabilidades específicas. "
                          "Aplicar Single Responsibility Principle.",
            confidence=confidence,
            evidence={
                "num_methods": num_methods,
                "total_complexity": total_complexity,
                "type": entity_type
            }
        ))
    
    def _detect_fat_controller(self, entity: dict[str, Any]) -> None:
        """Detect Fat Controller: controller with too much logic."""
        entity_type = entity.get("type", "")
        if entity_type != "controller":
            return
        
        methods = entity.get("methods", [])
        num_methods = len(methods)
        
        if num_methods < self.FAT_CONTROLLER_METHOD_THRESHOLD:
            return
        
        # Check if methods are complex (indicates business logic in controller)
        complex_methods = [
            m for m in methods
            if m.get("complexity", {}).get("cyclomatic_complexity", 1) > 5
        ]
        
        if not complex_methods:
            return
        
        confidence = min(len(complex_methods) / self.FAT_CONTROLLER_METHOD_THRESHOLD, 1.0)
        severity = "high" if confidence > 0.7 else "medium"
        
        self.smells.append(Smell(
            type="fat_controller",
            severity=severity,
            entity=entity.get("name", ""),
            description=f"Controller con {num_methods} métodos, {len(complex_methods)} de ellos complejos. "
                       f"Los controllers deberían delegar lógica de negocio a services.",
            recommendation="Mover lógica de negocio a services. Controllers solo deben manejar HTTP y routing.",
            confidence=confidence,
            evidence={
                "num_methods": num_methods,
                "complex_methods": len(complex_methods),
                "complex_method_names": [m.get("name", "") for m in complex_methods[:5]]
            }
        ))
    
    def _detect_fat_service(self, entity: dict[str, Any]) -> None:
        """Detect Fat Service: service with too many responsibilities."""
        entity_type = entity.get("type", "")
        if entity_type != "service":
            return
        
        methods = entity.get("methods", [])
        num_methods = len(methods)
        
        if num_methods < self.FAT_SERVICE_METHOD_THRESHOLD:
            return
        
        confidence = min(num_methods / (self.FAT_SERVICE_METHOD_THRESHOLD * 2), 1.0)
        severity = "medium" if confidence > 0.7 else "low"
        
        self.smells.append(Smell(
            type="fat_service",
            severity=severity,
            entity=entity.get("name", ""),
            description=f"Service con {num_methods} métodos. Podría tener múltiples responsabilidades.",
            recommendation="Considerar dividir en múltiples services especializados.",
            confidence=confidence,
            evidence={
                "num_methods": num_methods
            }
        ))
    
    def _detect_high_complexity(self, entity: dict[str, Any]) -> None:
        """Detect methods with very high cyclomatic complexity."""
        methods = entity.get("methods", [])
        
        for method in methods:
            complexity = method.get("complexity", {})
            cc = complexity.get("cyclomatic_complexity", 1)
            
            if cc < self.HIGH_COMPLEXITY_THRESHOLD:
                continue
            
            confidence = min(cc / 40, 1.0)
            
            if cc > 30:
                severity = "critical"
            elif cc > 20:
                severity = "high"
            else:
                severity = "medium"
            
            self.smells.append(Smell(
                type="high_complexity",
                severity=severity,
                entity=f"{entity.get('name', '')}.{method.get('name', '')}",
                description=f"Método con complejidad ciclomática de {cc}. Difícil de entender y mantener.",
                recommendation="Refactorizar en métodos más pequeños. Extraer lógica a métodos helper.",
                confidence=confidence,
                evidence={
                    "cyclomatic_complexity": cc,
                    "cognitive_complexity": complexity.get("cognitive_complexity", 0),
                    "nesting_depth": complexity.get("nesting_depth", 0)
                }
            ))
    
    def _detect_excessive_dependencies(self, entity: dict[str, Any]) -> None:
        """Detect classes with too many dependencies."""
        dependencies = entity.get("dependencies", [])
        num_deps = len(dependencies)
        
        if num_deps < self.EXCESSIVE_DEPENDENCIES_THRESHOLD:
            return
        
        confidence = min(num_deps / 20, 1.0)
        severity = "high" if confidence > 0.8 else "medium"
        
        self.smells.append(Smell(
            type="excessive_dependencies",
            severity=severity,
            entity=entity.get("name", ""),
            description=f"Clase con {num_deps} dependencias. Alto acoplamiento.",
            recommendation="Reducir acoplamiento. Considerar inyección de dependencias o patrón Facade.",
            confidence=confidence,
            evidence={
                "num_dependencies": num_deps,
                "dependencies": dependencies[:10]  # First 10
            }
        ))
    
    def _detect_layer_violations(self, entity: dict[str, Any], entities: list[dict[str, Any]]) -> None:
        """Detect architectural layer violations."""
        entity_type = entity.get("type", "")
        entity_name = entity.get("name", "")
        dependencies = entity.get("dependencies", [])
        
        # Map dependency names to their types
        entity_types_map = {e.get("name", ""): e.get("type", "") for e in entities}
        
        violations = []
        
        # Controllers should not depend on repositories directly
        if entity_type == "controller":
            for dep in dependencies:
                dep_simple = dep.split(".")[-1] if "." in dep else dep
                dep_type = entity_types_map.get(dep_simple, "")
                if dep_type == "repository":
                    violations.append({
                        "rule": "controller_to_repository",
                        "dependency": dep_simple,
                        "message": "Controller no debe acceder directamente a Repository"
                    })
        
        # Services should not depend on controllers
        if entity_type == "service":
            for dep in dependencies:
                dep_simple = dep.split(".")[-1] if "." in dep else dep
                dep_type = entity_types_map.get(dep_simple, "")
                if dep_type == "controller":
                    violations.append({
                        "rule": "service_to_controller",
                        "dependency": dep_simple,
                        "message": "Service no debe depender de Controller (inversión de capas)"
                    })
        
        # Repositories should not depend on services or controllers
        if entity_type == "repository":
            for dep in dependencies:
                dep_simple = dep.split(".")[-1] if "." in dep else dep
                dep_type = entity_types_map.get(dep_simple, "")
                if dep_type in ("service", "controller"):
                    violations.append({
                        "rule": "repository_to_upper_layer",
                        "dependency": dep_simple,
                        "message": f"Repository no debe depender de {dep_type}"
                    })
        
        if violations:
            self.smells.append(Smell(
                type="layer_violation",
                severity="high",
                entity=entity_name,
                description=f"Violación de arquitectura en capas: {len(violations)} dependencia(s) incorrecta(s).",
                recommendation="Respetar arquitectura en capas: Controller → Service → Repository.",
                confidence=0.95,
                evidence={
                    "violations": violations,
                    "entity_type": entity_type
                }
            ))
    
    def get_smells_by_severity(self, severity: str) -> list[Smell]:
        """Get all smells of a specific severity."""
        return [s for s in self.smells if s.severity == severity]
    
    def get_smells_by_type(self, smell_type: str) -> list[Smell]:
        """Get all smells of a specific type."""
        return [s for s in self.smells if s.type == smell_type]
    
    def get_smell_summary(self) -> dict[str, Any]:
        """Get summary of all detected smells."""
        by_severity = {
            "critical": len(self.get_smells_by_severity("critical")),
            "high": len(self.get_smells_by_severity("high")),
            "medium": len(self.get_smells_by_severity("medium")),
            "low": len(self.get_smells_by_severity("low"))
        }
        
        by_type = {}
        for smell in self.smells:
            by_type[smell.type] = by_type.get(smell.type, 0) + 1
        
        return {
            "total_smells": len(self.smells),
            "by_severity": by_severity,
            "by_type": by_type,
            "critical_smells": [s for s in self.smells if s.severity == "critical"],
            "affected_entities": len(set(s.entity for s in self.smells))
        }
