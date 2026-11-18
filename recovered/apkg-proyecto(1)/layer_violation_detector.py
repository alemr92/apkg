"""Layer Violation Detector - Detecta violaciones de arquitectura en capas."""

from __future__ import annotations

from typing import Any

from apkg.smells import Smell, SmellDetector, SmellSeverity, SmellType


class LayerViolationDetector(SmellDetector):
    """
    Detecta violaciones de la arquitectura en capas.
    
    En una arquitectura en capas limpia:
    - Controller → Service → Repository
    - Las dependencias fluyen hacia adentro
    - No se saltan capas
    - No hay dependencias inversas
    
    Usa el análisis de ArchitectureValidator.
    """
    
    def get_smell_type(self) -> SmellType:
        """Retorna el tipo de smell."""
        return SmellType.LAYER_VIOLATION
    
    def get_default_severity(self) -> SmellSeverity:
        """Violación de capa es crítica."""
        return SmellSeverity.CRITICAL
    
    def detect(self, model: dict[str, Any]) -> list[Smell]:
        """
        Detecta violaciones de capas.
        
        Args:
            model: Modelo APKG
            
        Returns:
            Lista de smells detectados
        """
        smells = []
        
        # Obtener violaciones arquitectónicas
        arch_validation = model.get("call_graph", {}).get("architecture_validation", {})
        violations = arch_validation.get("violations", [])
        
        for violation in violations:
            vtype = violation.get("type", "")
            
            # Solo procesar violaciones de capas
            if vtype in ["layer_skip", "wrong_direction"]:
                affected_nodes = violation.get("affected_nodes", [])
                details = violation.get("details", {})
                
                # Determinar entidad principal
                entity = affected_nodes[0] if affected_nodes else "Unknown"
                
                # Crear descripción
                if vtype == "layer_skip":
                    source_layer = details.get("source_layer", "")
                    target_layer = details.get("target_layer", "")
                    description = (
                        f"{source_layer.capitalize()} accede directamente a "
                        f"{target_layer.capitalize()} (saltar Service)"
                    )
                else:  # wrong_direction
                    source_layer = details.get("source_layer", "")
                    target_layer = details.get("target_layer", "")
                    description = (
                        f"Dependencia invertida: {source_layer.capitalize()} "
                        f"depende de {target_layer.capitalize()}"
                    )
                
                smell = Smell(
                    type=SmellType.LAYER_VIOLATION,
                    entity=entity,
                    description=description,
                    severity=SmellSeverity.CRITICAL,
                    recommendation=self._generate_recommendation(
                        vtype,
                        affected_nodes,
                        details
                    ),
                    metrics={
                        "violation_type": vtype,
                        "affected_nodes": affected_nodes,
                        "details": details
                    }
                )
                smells.append(smell)
        
        return smells
    
    def _generate_recommendation(
        self,
        violation_type: str,
        affected_nodes: list[str],
        details: dict[str, Any]
    ) -> str:
        """
        Genera recomendación específica.
        
        Args:
            violation_type: Tipo de violación
            affected_nodes: Nodos afectados
            details: Detalles de la violación
            
        Returns:
            Recomendación
        """
        if violation_type == "layer_skip":
            source = affected_nodes[0] if len(affected_nodes) > 0 else "Controller"
            target = affected_nodes[1] if len(affected_nodes) > 1 else "Repository"
            intermediate = details.get("expected_intermediate", "Service")
            
            return f"""Arreglar violación de capas ({source} → {target}):

1. Introducir capa intermedia:
   - Crear o usar {intermediate}
   - {source} → {intermediate} → {target}

2. Mover lógica de acceso a datos:
   - Métodos de acceso a datos van en {intermediate}
   - {source} solo delega, no accede directamente

3. Beneficios:
   - Mejor separación de responsabilidades
   - Más fácil de testear
   - Permite reutilizar lógica de negocio"""
        
        else:  # wrong_direction
            source_layer = details.get("source_layer", "inner")
            target_layer = details.get("target_layer", "outer")
            
            return f"""Arreglar dependencia invertida ({source_layer} → {target_layer}):

1. Dependency Inversion Principle:
   - Crear interfaz en capa interna
   - Implementación en capa externa
   - Inyectar dependencia

2. Reorganizar código:
   - Mover funcionalidad a capa correcta
   - Asegurar flujo unidireccional

3. Revisar arquitectura:
   - Dependencias deben fluir hacia adentro
   - Capas externas dependen de internas
   - No al revés"""
