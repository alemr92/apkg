"""God Class Detector - Detecta clases demasiado grandes y complejas."""

from __future__ import annotations

from typing import Any

from apkg.smells import Smell, SmellDetector, SmellSeverity, SmellType


class GodClassDetector(SmellDetector):
    """
    Detecta "God Classes" - clases que hacen demasiado.
    
    Una God Class es una clase que viola el Single Responsibility Principle
    al tener demasiadas responsabilidades, métodos, o líneas de código.
    
    Criterios de detección:
    - Más de 500 líneas de código
    - Más de 20 métodos públicos
    - Más de 15 dependencias (alto coupling)
    - LCOM4 > 3 (baja cohesión)
    """
    
    # Umbrales configurables
    MAX_LINES = 500
    MAX_METHODS = 20
    MAX_DEPENDENCIES = 15
    MAX_LCOM4 = 3
    
    def __init__(
        self,
        max_lines: int = MAX_LINES,
        max_methods: int = MAX_METHODS,
        max_dependencies: int = MAX_DEPENDENCIES
    ):
        """
        Inicializa el detector.
        
        Args:
            max_lines: Máximo de líneas antes de considerar God Class
            max_methods: Máximo de métodos antes de considerar God Class
            max_dependencies: Máximo de dependencias antes de considerar God Class
        """
        super().__init__()
        self.max_lines = max_lines
        self.max_methods = max_methods
        self.max_dependencies = max_dependencies
    
    def get_smell_type(self) -> SmellType:
        """Retorna el tipo de smell."""
        return SmellType.GOD_CLASS
    
    def get_default_severity(self) -> SmellSeverity:
        """God Class es un problema serio."""
        return SmellSeverity.HIGH
    
    def detect(self, model: dict[str, Any]) -> list[Smell]:
        """
        Detecta God Classes en el modelo.
        
        Args:
            model: Modelo APKG
            
        Returns:
            Lista de smells detectados
        """
        smells = []
        
        # Analizar controllers
        controllers = model.get("entities", {}).get("controllers", [])
        smells.extend(self._analyze_entities(controllers, "Controller"))
        
        # Analizar services
        services = model.get("entities", {}).get("services", [])
        smells.extend(self._analyze_entities(services, "Service"))
        
        # Analizar repositories
        repositories = model.get("entities", {}).get("repositories", [])
        smells.extend(self._analyze_entities(repositories, "Repository"))
        
        return smells
    
    def _analyze_entities(
        self,
        entities: list[dict[str, Any]],
        entity_type: str
    ) -> list[Smell]:
        """Analiza entidades para detectar God Classes."""
        smells = []
        
        for entity in entities:
            name = entity.get("name", "Unknown")
            
            # Extraer métricas
            lines = entity.get("lines_of_code", 0)
            methods = entity.get("methods", [])
            method_count = len(methods)
            
            # Contar dependencias
            dependencies = set()
            for method in methods:
                method_deps = method.get("dependencies", [])
                dependencies.update(method_deps)
            dependency_count = len(dependencies)
            
            # Obtener cohesión si está disponible
            lcom4 = entity.get("cohesion", {}).get("lcom4", 0)
            
            # Verificar si es God Class
            violations = []
            
            if lines > self.max_lines:
                violations.append(f"{lines} líneas (límite: {self.max_lines})")
            
            if method_count > self.max_methods:
                violations.append(f"{method_count} métodos (límite: {self.max_methods})")
            
            if dependency_count > self.max_dependencies:
                violations.append(f"{dependency_count} dependencias (límite: {self.max_dependencies})")
            
            if lcom4 > self.MAX_LCOM4:
                violations.append(f"LCOM4={lcom4} (cohesión muy baja)")
            
            # Si hay al menos 2 violaciones, es God Class
            if len(violations) >= 2:
                severity = self._calculate_severity(len(violations), lines, method_count)
                
                smell = Smell(
                    type=SmellType.GOD_CLASS,
                    entity=name,
                    description=f"{entity_type} demasiado grande: " + ", ".join(violations),
                    severity=severity,
                    recommendation=self._generate_recommendation(name, violations),
                    file_path=entity.get("file"),
                    affected_lines=[1, lines] if lines > 0 else None,
                    metrics={
                        "lines_of_code": lines,
                        "method_count": method_count,
                        "dependency_count": dependency_count,
                        "lcom4": lcom4,
                        "violations": violations
                    }
                )
                smells.append(smell)
        
        return smells
    
    def _calculate_severity(
        self,
        violation_count: int,
        lines: int,
        method_count: int
    ) -> SmellSeverity:
        """
        Calcula la severidad basándose en las métricas.
        
        Args:
            violation_count: Número de violaciones
            lines: Líneas de código
            method_count: Número de métodos
            
        Returns:
            Severidad calculada
        """
        # Critical si es extremadamente grande
        if lines > 1000 or method_count > 40:
            return SmellSeverity.CRITICAL
        
        # High si tiene 3+ violaciones
        if violation_count >= 3:
            return SmellSeverity.HIGH
        
        # Medium para casos moderados
        return SmellSeverity.MEDIUM
    
    def _generate_recommendation(
        self,
        class_name: str,
        violations: list[str]
    ) -> str:
        """
        Genera recomendación específica.
        
        Args:
            class_name: Nombre de la clase
            violations: Lista de violaciones
            
        Returns:
            Recomendación de refactoring
        """
        base_name = class_name.replace("Controller", "").replace("Service", "").replace("Repository", "")
        
        suggestions = [
            f"Refactorizar {class_name} dividiéndola en clases más pequeñas",
            "Posibles divisiones:"
        ]
        
        # Sugerir divisiones según el tipo de clase
        if "Controller" in class_name:
            suggestions.extend([
                f"  - {base_name}Controller (endpoints básicos)",
                f"  - {base_name}AdminController (operaciones administrativas)",
                f"  - {base_name}ReportController (reportes y consultas complejas)"
            ])
        elif "Service" in class_name:
            suggestions.extend([
                f"  - {base_name}Service (operaciones principales)",
                f"  - {base_name}Validator (validaciones de negocio)",
                f"  - {base_name}Processor (lógica de procesamiento)",
                f"  - {base_name}Notifier (notificaciones)"
            ])
        elif "Repository" in class_name:
            suggestions.extend([
                f"  - {base_name}Repository (CRUD básico)",
                f"  - {base_name}QueryRepository (consultas complejas)",
                f"  - {base_name}SpecificationRepository (búsquedas especializadas)"
            ])
        else:
            suggestions.append(f"  - Dividir por responsabilidades cohesivas")
        
        return "\n".join(suggestions)
