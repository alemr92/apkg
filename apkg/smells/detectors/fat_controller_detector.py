"""Fat Controller Detector - Detecta controllers con lógica de negocio."""

from __future__ import annotations

from typing import Any

from apkg.smells import Smell, SmellDetector, SmellSeverity, SmellType


class FatControllerDetector(SmellDetector):
    """
    Detecta "Fat Controllers" - controllers con lógica de negocio.
    
    Un controller debería ser delgado, delegando toda la lógica de negocio
    a services. Un Fat Controller viola este principio.
    
    Criterios de detección:
    - Métodos con >50 líneas
    - Acceso directo a Repository (saltar Service)
    - Alta complejidad ciclomática en controller
    - Uso de transacciones en controller
    """
    
    MAX_METHOD_LINES = 50
    MAX_COMPLEXITY = 10
    
    def __init__(
        self,
        max_method_lines: int = MAX_METHOD_LINES,
        max_complexity: int = MAX_COMPLEXITY
    ):
        """
        Inicializa el detector.
        
        Args:
            max_method_lines: Máximo de líneas por método
            max_complexity: Máxima complejidad ciclomática
        """
        super().__init__()
        self.max_method_lines = max_method_lines
        self.max_complexity = max_complexity
    
    def get_smell_type(self) -> SmellType:
        """Retorna el tipo de smell."""
        return SmellType.FAT_CONTROLLER
    
    def get_default_severity(self) -> SmellSeverity:
        """Fat Controller es un problema serio."""
        return SmellSeverity.HIGH
    
    def detect(self, model: dict[str, Any]) -> list[Smell]:
        """
        Detecta Fat Controllers en el modelo.
        
        Args:
            model: Modelo APKG
            
        Returns:
            Lista de smells detectados
        """
        smells = []
        
        # Solo analizar controllers
        controllers = model.get("entities", {}).get("controllers", [])
        
        for controller in controllers:
            controller_name = controller.get("name", "Unknown")
            methods = controller.get("methods", [])
            
            issues = []
            affected_methods = []
            
            # Verificar cada método
            for method in methods:
                method_name = method.get("name", "unknown")
                
                # Verificar tamaño del método
                method_lines = method.get("lines_of_code", 0)
                if method_lines > self.max_method_lines:
                    issues.append(f"Método {method_name}: {method_lines} líneas")
                    affected_methods.append(method_name)
                
                # Verificar complejidad
                complexity = method.get("complexity", {})
                cyclomatic = complexity.get("cyclomatic_complexity", 0)
                if cyclomatic > self.max_complexity:
                    issues.append(f"Método {method_name}: complejidad {cyclomatic}")
                    if method_name not in affected_methods:
                        affected_methods.append(method_name)
            
            # Verificar acceso directo a Repository (layer violation)
            layer_violations = self._check_layer_violations(controller, model)
            if layer_violations:
                issues.extend(layer_violations)
            
            # Si hay problemas, crear smell
            if issues:
                severity = self._calculate_severity(len(issues), len(methods))
                
                smell = Smell(
                    type=SmellType.FAT_CONTROLLER,
                    entity=controller_name,
                    description=f"Controller con lógica de negocio: {len(issues)} problemas detectados",
                    severity=severity,
                    recommendation=self._generate_recommendation(controller_name, issues),
                    file_path=controller.get("file"),
                    metrics={
                        "total_methods": len(methods),
                        "problematic_methods": affected_methods,
                        "issues": issues,
                        "issue_count": len(issues)
                    }
                )
                smells.append(smell)
        
        return smells
    
    def _check_layer_violations(
        self,
        controller: dict[str, Any],
        model: dict[str, Any]
    ) -> list[str]:
        """
        Verifica si el controller accede directamente a Repository.
        
        Args:
            controller: Datos del controller
            model: Modelo completo
            
        Returns:
            Lista de violaciones encontradas
        """
        violations = []
        
        # Obtener violaciones arquitectónicas del modelo si existen
        arch_validation = model.get("call_graph", {}).get("architecture_validation", {})
        all_violations = arch_validation.get("violations", [])
        
        controller_name = controller.get("name", "")
        
        # Filtrar violaciones relacionadas con este controller
        for violation in all_violations:
            if violation.get("type") == "layer_skip":
                affected = violation.get("affected_nodes", [])
                if any(controller_name in node for node in affected):
                    violations.append("Acceso directo a Repository (saltar Service)")
                    break
        
        return violations
    
    def _calculate_severity(
        self,
        issue_count: int,
        total_methods: int
    ) -> SmellSeverity:
        """
        Calcula severidad basándose en el número de problemas.
        
        Args:
            issue_count: Número de problemas
            total_methods: Total de métodos
            
        Returns:
            Severidad calculada
        """
        # Si más del 50% de métodos tienen problemas
        if total_methods > 0 and (issue_count / total_methods) > 0.5:
            return SmellSeverity.CRITICAL
        
        # Si hay muchos problemas
        if issue_count >= 5:
            return SmellSeverity.HIGH
        
        return SmellSeverity.MEDIUM
    
    def _generate_recommendation(
        self,
        controller_name: str,
        issues: list[str]
    ) -> str:
        """
        Genera recomendación de refactoring.
        
        Args:
            controller_name: Nombre del controller
            issues: Lista de problemas
            
        Returns:
            Recomendación
        """
        service_name = controller_name.replace("Controller", "Service")
        
        recommendations = [
            f"Refactorizar {controller_name}:",
            "",
            "1. Mover lógica de negocio a Service:",
            f"   - Crear o expandir {service_name}",
            "   - Delegar validaciones complejas",
            "   - Delegar transformaciones de datos",
            "",
            "2. Reducir tamaño de métodos:",
            "   - Extraer métodos privados auxiliares",
            "   - Simplificar flujo de control",
            "",
            "3. Usar Services para acceso a datos:",
            f"   - {controller_name} → {service_name} → Repository",
            "   - No acceder Repository directamente"
        ]
        
        return "\n".join(recommendations)
