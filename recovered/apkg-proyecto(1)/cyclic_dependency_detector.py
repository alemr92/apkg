"""Cyclic Dependency Detector - Detecta dependencias circulares."""

from __future__ import annotations

from typing import Any

from apkg.smells import Smell, SmellDetector, SmellSeverity, SmellType


class CyclicDependencyDetector(SmellDetector):
    """
    Detecta dependencias circulares entre componentes.
    
    Las dependencias circulares dificultan el testing, el despliegue
    y el entendimiento del código.
    
    Usa el análisis de call graph para detectar ciclos.
    """
    
    def get_smell_type(self) -> SmellType:
        """Retorna el tipo de smell."""
        return SmellType.CYCLIC_DEPENDENCY
    
    def get_default_severity(self) -> SmellSeverity:
        """Dependencia circular es crítica."""
        return SmellSeverity.CRITICAL
    
    def detect(self, model: dict[str, Any]) -> list[Smell]:
        """
        Detecta dependencias circulares.
        
        Args:
            model: Modelo APKG
            
        Returns:
            Lista de smells detectados
        """
        smells = []
        
        # Obtener ciclos del call graph
        call_graph = model.get("call_graph", {})
        cycles = call_graph.get("cycles", [])
        
        for cycle in cycles:
            if not cycle or len(cycle) < 2:
                continue
            
            # Determinar severidad según tamaño del ciclo
            severity = self._calculate_severity(len(cycle))
            
            # Extraer nombres de clases del ciclo
            cycle_str = " → ".join(cycle[:10])  # Limitar a 10 nodos
            if len(cycle) > 10:
                cycle_str += " ..."
            
            smell = Smell(
                type=SmellType.CYCLIC_DEPENDENCY,
                entity=cycle[0],  # Primer elemento del ciclo
                description=f"Dependencia circular de {len(cycle)} componentes: {cycle_str}",
                severity=severity,
                recommendation=self._generate_recommendation(cycle),
                metrics={
                    "cycle_length": len(cycle),
                    "cycle": cycle,
                    "cycle_preview": cycle[:5]
                }
            )
            smells.append(smell)
        
        return smells
    
    def _calculate_severity(self, cycle_length: int) -> SmellSeverity:
        """
        Calcula severidad basándose en el tamaño del ciclo.
        
        Ciclos pequeños (2-3) son más críticos porque indican
        acoplamiento muy fuerte.
        
        Args:
            cycle_length: Longitud del ciclo
            
        Returns:
            Severidad calculada
        """
        if cycle_length == 2:
            return SmellSeverity.CRITICAL  # Acoplamiento bidireccional
        elif cycle_length <= 4:
            return SmellSeverity.HIGH
        else:
            return SmellSeverity.MEDIUM
    
    def _generate_recommendation(self, cycle: list[str]) -> str:
        """
        Genera recomendación para romper el ciclo.
        
        Args:
            cycle: Lista de nodos en el ciclo
            
        Returns:
            Recomendación
        """
        if len(cycle) == 2:
            return f"""Romper dependencia circular entre {cycle[0]} y {cycle[1]}:

1. Dependency Inversion:
   - Crear interfaz común
   - Invertir una de las dependencias

2. Extract Class:
   - Extraer funcionalidad compartida a nueva clase
   - Ambas clases dependen de la nueva

3. Mediator Pattern:
   - Introducir mediador que coordine
   - Eliminar dependencia directa"""
        
        else:
            return f"""Romper cadena de dependencias ({len(cycle)} componentes):

1. Identificar punto de ruptura:
   - Buscar dependencia más débil
   - Considerar extraer a nueva abstracción

2. Dependency Inversion Principle:
   - Introducir interfaces/abstracciones
   - Invertir flujo de dependencias

3. Reorganizar capas:
   - Revisar arquitectura de capas
   - Asegurar flujo unidireccional

Ciclo actual: {' → '.join(cycle[:5])}{'...' if len(cycle) > 5 else ''}"""
