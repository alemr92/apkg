"""
Smell Engine - Motor de detección de code smells.

Este módulo orquesta la ejecución de todos los detectores de smells
y consolida los resultados.
"""

from __future__ import annotations

from typing import Any

from apkg.smells import Smell, SmellDetector, SmellSeverity, SmellType


class SmellEngine:
    """
    Motor de detección de code smells.
    
    Ejecuta todos los detectores registrados y consolida los resultados
    en un informe completo con estadísticas y recomendaciones priorizadas.
    """
    
    def __init__(self):
        """Inicializa el motor."""
        self.detectors: list[SmellDetector] = []
        self._register_default_detectors()
    
    def _register_default_detectors(self) -> None:
        """Registra detectores por defecto."""
        # Importar detectores
        try:
            from apkg.smells.detectors.god_class_detector import GodClassDetector
            from apkg.smells.detectors.fat_controller_detector import FatControllerDetector
            from apkg.smells.detectors.cyclic_dependency_detector import CyclicDependencyDetector
            from apkg.smells.detectors.long_method_detector import LongMethodDetector
            from apkg.smells.detectors.layer_violation_detector import LayerViolationDetector
            from apkg.smells.detectors.solid_detector import SolidDetector
            
            self.detectors = [
                GodClassDetector(),
                FatControllerDetector(),
                CyclicDependencyDetector(),
                LongMethodDetector(),
                LayerViolationDetector(),
                SolidDetector(),
            ]
        except ImportError:
            # Si fallan las importaciones, continuar sin detectores
            pass
    
    def register_detector(self, detector: SmellDetector) -> None:
        """
        Registra un detector personalizado.
        
        Args:
            detector: Detector a registrar
        """
        self.detectors.append(detector)
    
    def detect_all(self, model: dict[str, Any]) -> dict[str, Any]:
        """
        Ejecuta todos los detectores y consolida resultados.
        
        Args:
            model: Modelo APKG con análisis completo
            
        Returns:
            Diccionario con smells detectados y estadísticas
        """
        all_smells: list[Smell] = []
        
        # Ejecutar cada detector
        for detector in self.detectors:
            try:
                smells = detector.detect(model)
                all_smells.extend(smells)
            except Exception as e:
                # Si un detector falla, continuar con los demás
                print(f"Warning: {detector.name} failed: {e}")
                continue
        
        # Generar estadísticas
        summary = self._generate_summary(all_smells)
        
        # Agrupar por tipo
        by_type = self._group_by_type(all_smells)
        
        # Agrupar por severidad
        by_severity = self._group_by_severity(all_smells)
        
        # Top smells críticos
        critical_smells = self._get_critical_smells(all_smells)
        
        return {
            "smells": [smell.to_dict() for smell in all_smells],
            "summary": summary,
            "by_type": by_type,
            "by_severity": by_severity,
            "critical": critical_smells,
            "total_count": len(all_smells)
        }
    
    def _generate_summary(self, smells: list[Smell]) -> dict[str, int]:
        """
        Genera resumen de conteo por severidad.
        
        Args:
            smells: Lista de smells
            
        Returns:
            Diccionario con conteos
        """
        summary = {
            "critical": 0,
            "high": 0,
            "medium": 0,
            "low": 0,
            "info": 0
        }
        
        for smell in smells:
            severity = smell.severity.value
            if severity in summary:
                summary[severity] += 1
        
        return summary
    
    def _group_by_type(self, smells: list[Smell]) -> dict[str, int]:
        """
        Agrupa smells por tipo.
        
        Args:
            smells: Lista de smells
            
        Returns:
            Diccionario {tipo: count}
        """
        by_type: dict[str, int] = {}
        
        for smell in smells:
            smell_type = smell.type.value
            by_type[smell_type] = by_type.get(smell_type, 0) + 1
        
        return by_type
    
    def _group_by_severity(self, smells: list[Smell]) -> dict[str, list[dict[str, Any]]]:
        """
        Agrupa smells por severidad.
        
        Args:
            smells: Lista de smells
            
        Returns:
            Diccionario {severidad: [smells]}
        """
        by_severity: dict[str, list[dict[str, Any]]] = {
            "critical": [],
            "high": [],
            "medium": [],
            "low": [],
            "info": []
        }
        
        for smell in smells:
            severity = smell.severity.value
            if severity in by_severity:
                by_severity[severity].append(smell.to_dict())
        
        return by_severity
    
    def _get_critical_smells(self, smells: list[Smell], limit: int = 10) -> list[dict[str, Any]]:
        """
        Obtiene los smells más críticos.
        
        Args:
            smells: Lista de smells
            limit: Número máximo a retornar
            
        Returns:
            Lista de smells críticos
        """
        # Ordenar por severidad (critical primero)
        severity_order = {
            SmellSeverity.CRITICAL: 0,
            SmellSeverity.HIGH: 1,
            SmellSeverity.MEDIUM: 2,
            SmellSeverity.LOW: 3,
            SmellSeverity.INFO: 4
        }
        
        sorted_smells = sorted(
            smells,
            key=lambda s: severity_order.get(s.severity, 999)
        )
        
        return [smell.to_dict() for smell in sorted_smells[:limit]]
    
    def get_recommendations(self, model: dict[str, Any], max_recommendations: int = 5) -> list[dict[str, Any]]:
        """
        Obtiene las recomendaciones más importantes.
        
        Args:
            model: Modelo APKG
            max_recommendations: Número máximo de recomendaciones
            
        Returns:
            Lista de recomendaciones priorizadas
        """
        result = self.detect_all(model)
        critical_smells = result.get("critical", [])
        
        recommendations = []
        
        for smell in critical_smells[:max_recommendations]:
            recommendations.append({
                "priority": self._get_priority_level(smell.get("severity", "low")),
                "entity": smell.get("entity", "Unknown"),
                "type": smell.get("type", "unknown"),
                "description": smell.get("description", ""),
                "recommendation": smell.get("recommendation", ""),
                "severity": smell.get("severity", "low")
            })
        
        return recommendations
    
    def _get_priority_level(self, severity: str) -> int:
        """
        Convierte severidad a nivel de prioridad numérico.
        
        Args:
            severity: Severidad del smell
            
        Returns:
            Prioridad (1=más alta, 5=más baja)
        """
        priority_map = {
            "critical": 1,
            "high": 2,
            "medium": 3,
            "low": 4,
            "info": 5
        }
        return priority_map.get(severity, 5)


def detect_smells(model: dict[str, Any]) -> dict[str, Any]:
    """
    Función de conveniencia para detectar todos los smells.
    
    Args:
        model: Modelo APKG
        
    Returns:
        Diccionario con smells y estadísticas
    """
    engine = SmellEngine()
    return engine.detect_all(model)
