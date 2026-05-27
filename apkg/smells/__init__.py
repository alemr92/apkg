"""
Code Smell Detection - Sistema base para detección de smells arquitectónicos.

Este módulo define la estructura base para detectores de code smells y la
representación de smells detectados.

Un "smell" (olor de código) es un indicador de potencial problema de diseño
que dificulta el mantenimiento, testing o evolución del código.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass
from enum import Enum
from typing import Any


class SmellType(Enum):
    """Tipos de code smells detectables."""
    
    # Smells de clase
    GOD_CLASS = "god_class"
    LOW_COHESION = "low_cohesion"
    HIGH_COUPLING = "high_coupling"
    
    # Smells de método
    LONG_METHOD = "long_method"
    COMPLEX_METHOD = "complex_method"
    FEATURE_ENVY = "feature_envy"
    
    # Smells arquitectónicos
    FAT_CONTROLLER = "fat_controller"
    LAYER_VIOLATION = "layer_violation"
    CYCLIC_DEPENDENCY = "cyclic_dependency"
    
    # Smells de código muerto
    DEAD_CODE = "dead_code"
    ORPHAN_CLASS = "orphan_class"
    
    # Smells de diseño
    TIGHT_COUPLING = "tight_coupling"
    UNSTABLE_DEPENDENCY = "unstable_dependency"


class SmellSeverity(Enum):
    """Niveles de severidad de un smell."""
    
    CRITICAL = "critical"  # Requiere atención inmediata
    HIGH = "high"         # Problema serio
    MEDIUM = "medium"     # Mejora recomendada
    LOW = "low"           # Sugerencia menor
    INFO = "info"         # Informativo


@dataclass
class Smell:
    """
    Representa un code smell detectado.
    
    Un smell incluye información sobre qué problema se detectó, dónde,
    qué tan grave es, y qué se puede hacer al respecto.
    """
    
    type: SmellType
    entity: str  # Nombre de la clase/método afectado
    description: str  # Descripción legible del problema
    severity: SmellSeverity
    recommendation: str  # Acción recomendada
    
    # Información adicional
    file_path: str | None = None
    affected_lines: list[int] | None = None
    metrics: dict[str, Any] | None = None
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte el smell a diccionario."""
        return {
            "type": self.type.value,
            "entity": self.entity,
            "description": self.description,
            "severity": self.severity.value,
            "recommendation": self.recommendation,
            "file_path": self.file_path,
            "affected_lines": self.affected_lines,
            "metrics": self.metrics or {}
        }
    
    def __repr__(self) -> str:
        """Representación legible del smell."""
        return (
            f"Smell({self.severity.value.upper()}: {self.type.value} "
            f"in {self.entity})"
        )


class SmellDetector(ABC):
    """
    Clase base abstracta para detectores de code smells.
    
    Cada detector específico hereda de esta clase e implementa
    la lógica de detección para un tipo particular de smell.
    """
    
    def __init__(self):
        """Inicializa el detector."""
        self.name = self.__class__.__name__
    
    @abstractmethod
    def detect(self, model: dict[str, Any]) -> list[Smell]:
        """
        Detecta smells en el modelo.
        
        Args:
            model: Modelo APKG con análisis completo
            
        Returns:
            Lista de smells detectados
        """
        pass
    
    @abstractmethod
    def get_smell_type(self) -> SmellType:
        """
        Retorna el tipo de smell que este detector identifica.
        
        Returns:
            Tipo de smell
        """
        pass
    
    def get_default_severity(self) -> SmellSeverity:
        """
        Retorna la severidad por defecto para este tipo de smell.
        
        Puede ser sobreescrito por detectores específicos.
        
        Returns:
            Severidad por defecto
        """
        return SmellSeverity.MEDIUM
    
    def __repr__(self) -> str:
        """Representación del detector."""
        return f"{self.name}(type={self.get_smell_type().value})"


class SmellDetectorRegistry:
    """
    Registro de detectores de smells disponibles.
    
    Permite registrar y obtener detectores de forma centralizada.
    """
    
    def __init__(self):
        """Inicializa el registro."""
        self._detectors: dict[SmellType, SmellDetector] = {}
    
    def register(self, detector: SmellDetector) -> None:
        """
        Registra un detector.
        
        Args:
            detector: Detector a registrar
        """
        smell_type = detector.get_smell_type()
        self._detectors[smell_type] = detector
    
    def get_detector(self, smell_type: SmellType) -> SmellDetector | None:
        """
        Obtiene un detector por tipo.
        
        Args:
            smell_type: Tipo de smell
            
        Returns:
            Detector correspondiente o None
        """
        return self._detectors.get(smell_type)
    
    def get_all_detectors(self) -> list[SmellDetector]:
        """
        Obtiene todos los detectores registrados.
        
        Returns:
            Lista de detectores
        """
        return list(self._detectors.values())
    
    def get_detectors_by_severity(
        self,
        min_severity: SmellSeverity = SmellSeverity.LOW
    ) -> list[SmellDetector]:
        """
        Obtiene detectores que producen smells de al menos cierta severidad.
        
        Args:
            min_severity: Severidad mínima
            
        Returns:
            Lista de detectores filtrados
        """
        severity_order = {
            SmellSeverity.INFO: 0,
            SmellSeverity.LOW: 1,
            SmellSeverity.MEDIUM: 2,
            SmellSeverity.HIGH: 3,
            SmellSeverity.CRITICAL: 4
        }
        
        min_level = severity_order.get(min_severity, 0)
        
        return [
            detector for detector in self._detectors.values()
            if severity_order.get(detector.get_default_severity(), 0) >= min_level
        ]


# Registro global de detectores
_global_registry = SmellDetectorRegistry()


def register_detector(detector: SmellDetector) -> None:
    """
    Registra un detector en el registro global.
    
    Args:
        detector: Detector a registrar
    """
    _global_registry.register(detector)


def get_all_detectors() -> list[SmellDetector]:
    """
    Obtiene todos los detectores registrados.
    
    Returns:
        Lista de detectores
    """
    return _global_registry.get_all_detectors()


def get_detector(smell_type: SmellType) -> SmellDetector | None:
    """
    Obtiene un detector por tipo.
    
    Args:
        smell_type: Tipo de smell
        
    Returns:
        Detector correspondiente o None
    """
    return _global_registry.get_detector(smell_type)
