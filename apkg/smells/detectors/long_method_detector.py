"""Long Method Detector - Detecta métodos demasiado largos."""

from __future__ import annotations

from typing import Any

from apkg.smells import Smell, SmellDetector, SmellSeverity, SmellType


class LongMethodDetector(SmellDetector):
    """
    Detecta métodos demasiado largos.
    
    Un método largo es difícil de entender, testear y mantener.
    Generalmente indica violación del Single Responsibility Principle
    a nivel de método.
    
    Criterios:
    - Más de 50 líneas de código
    - Complejidad ciclomática > 10
    - Múltiples niveles de anidación
    """
    
    MAX_LINES = 50
    MAX_COMPLEXITY = 10
    
    def __init__(
        self,
        max_lines: int = MAX_LINES,
        max_complexity: int = MAX_COMPLEXITY
    ):
        """
        Inicializa el detector.
        
        Args:
            max_lines: Máximo de líneas para un método
            max_complexity: Máxima complejidad ciclomática
        """
        super().__init__()
        self.max_lines = max_lines
        self.max_complexity = max_complexity
    
    def get_smell_type(self) -> SmellType:
        """Retorna el tipo de smell."""
        return SmellType.LONG_METHOD
    
    def get_default_severity(self) -> SmellSeverity:
        """Long Method es severidad baja-media."""
        return SmellSeverity.LOW
    
    def detect(self, model: dict[str, Any]) -> list[Smell]:
        """
        Detecta métodos largos.
        
        Args:
            model: Modelo APKG
            
        Returns:
            Lista de smells detectados
        """
        smells = []
        
        # Analizar todas las entidades
        entities = model.get("entities", {})
        
        for entity_type in ["controllers", "services", "repositories"]:
            entity_list = entities.get(entity_type, [])
            smells.extend(self._analyze_entities(entity_list))
        
        return smells
    
    def _analyze_entities(self, entities: list[dict[str, Any]]) -> list[Smell]:
        """Analiza entidades para detectar métodos largos."""
        smells = []
        
        for entity in entities:
            class_name = entity.get("name", "Unknown")
            methods = entity.get("methods", [])
            file_path = entity.get("file")
            
            for method in methods:
                method_name = method.get("name", "unknown")
                lines = method.get("lines_of_code", 0)
                
                # Obtener complejidad
                complexity = method.get("complexity", {})
                cyclomatic = complexity.get("cyclomatic_complexity", 0)
                cognitive = complexity.get("cognitive_complexity", 0)
                
                # Verificar si es largo o complejo
                is_long = lines > self.max_lines
                is_complex = cyclomatic > self.max_complexity
                
                if is_long or is_complex:
                    issues = []
                    if is_long:
                        issues.append(f"{lines} líneas (límite: {self.max_lines})")
                    if is_complex:
                        issues.append(f"complejidad {cyclomatic} (límite: {self.max_complexity})")
                    
                    severity = self._calculate_severity(lines, cyclomatic)
                    
                    smell = Smell(
                        type=SmellType.LONG_METHOD,
                        entity=f"{class_name}.{method_name}",
                        description=f"Método largo: {', '.join(issues)}",
                        severity=severity,
                        recommendation=self._generate_recommendation(
                            class_name,
                            method_name,
                            lines,
                            cyclomatic
                        ),
                        file_path=file_path,
                        metrics={
                            "lines_of_code": lines,
                            "cyclomatic_complexity": cyclomatic,
                            "cognitive_complexity": cognitive,
                            "class": class_name,
                            "method": method_name
                        }
                    )
                    smells.append(smell)
        
        return smells
    
    def _calculate_severity(self, lines: int, complexity: int) -> SmellSeverity:
        """
        Calcula severidad basándose en tamaño y complejidad.
        
        Args:
            lines: Líneas de código
            complexity: Complejidad ciclomática
            
        Returns:
            Severidad calculada
        """
        # Si es extremadamente largo/complejo
        if lines > 200 or complexity > 30:
            return SmellSeverity.HIGH
        
        # Si es muy largo/complejo
        if lines > 100 or complexity > 20:
            return SmellSeverity.MEDIUM
        
        # Casos moderados
        return SmellSeverity.LOW
    
    def _generate_recommendation(
        self,
        class_name: str,
        method_name: str,
        lines: int,
        complexity: int
    ) -> str:
        """
        Genera recomendación de refactoring.
        
        Args:
            class_name: Nombre de la clase
            method_name: Nombre del método
            lines: Líneas de código
            complexity: Complejidad ciclomática
            
        Returns:
            Recomendación
        """
        recommendations = [
            f"Refactorizar {class_name}.{method_name}:",
            ""
        ]
        
        if lines > self.max_lines:
            recommendations.extend([
                "1. Extract Method:",
                "   - Identificar bloques lógicos coherentes",
                "   - Extraer a métodos privados con nombres descriptivos",
                "   - Cada método debe hacer una sola cosa",
                ""
            ])
        
        if complexity > self.max_complexity:
            recommendations.extend([
                "2. Reducir complejidad:",
                "   - Simplificar condicionales (Guard Clauses)",
                "   - Extraer validaciones a métodos separados",
                "   - Usar Strategy Pattern para lógica condicional compleja",
                ""
            ])
        
        recommendations.extend([
            "3. Mejorar legibilidad:",
            "   - Usar variables con nombres descriptivos",
            "   - Agregar comentarios para secciones complejas",
            "   - Considerar dividir en múltiples métodos públicos"
        ])
        
        return "\n".join(recommendations)
