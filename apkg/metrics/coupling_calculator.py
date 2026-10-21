"""
Coupling Calculator - Cálculo de métricas de acoplamiento entre componentes.

Implementa:
- Fan-in: Número de clases que dependen de esta clase
- Fan-out: Número de clases de las que esta clase depende
- Instability: I = Fan-out / (Fan-in + Fan-out)
- Afferent Coupling (Ca): Similar a Fan-in
- Efferent Coupling (Ce): Similar a Fan-out
"""

from __future__ import annotations

from dataclasses import dataclass
from typing import Any


@dataclass
class CouplingMetrics:
    """Métricas de acoplamiento de una clase."""
    
    fan_in: int  # Número de clases que usan esta clase
    fan_out: int  # Número de clases que esta clase usa
    instability: float  # I = Ce / (Ca + Ce), rango 0.0-1.0
    afferent_coupling: int  # Ca (similar a fan-in)
    efferent_coupling: int  # Ce (similar a fan-out)
    abstractness: float  # A = abstract_classes / total_classes
    distance_from_main: float  # D = |A + I - 1|
    
    def stability_level(self) -> str:
        """Retorna nivel de estabilidad basado en Instability."""
        if self.instability <= 0.2:
            return "very_stable"  # Muchas dependencias entrantes, pocas salientes
        elif self.instability <= 0.4:
            return "stable"
        elif self.instability <= 0.6:
            return "balanced"
        elif self.instability <= 0.8:
            return "unstable"
        else:
            return "very_unstable"  # Muchas dependencias salientes, pocas entrantes
    
    def coupling_level(self) -> str:
        """Retorna nivel general de acoplamiento."""
        total_coupling = self.fan_in + self.fan_out
        if total_coupling == 0:
            return "isolated"
        elif total_coupling <= 3:
            return "low"
        elif total_coupling <= 7:
            return "medium"
        elif total_coupling <= 12:
            return "high"
        else:
            return "very_high"
    
    def to_dict(self) -> dict[str, Any]:
        """Convierte a diccionario."""
        return {
            "fan_in": self.fan_in,
            "fan_out": self.fan_out,
            "instability": round(self.instability, 3),
            "afferent_coupling": self.afferent_coupling,
            "efferent_coupling": self.efferent_coupling,
            "abstractness": round(self.abstractness, 3),
            "distance_from_main": round(self.distance_from_main, 3),
            "stability_level": self.stability_level(),
            "coupling_level": self.coupling_level()
        }


class CouplingCalculator:
    """
    Calculador de métricas de acoplamiento.
    
    Analiza las dependencias entre clases para medir el nivel
    de acoplamiento del sistema.
    """
    
    @staticmethod
    def calculate_fan_metrics(
        class_name: str,
        all_classes: list[dict[str, Any]],
        dependencies: list[dict[str, Any]]
    ) -> tuple[int, int]:
        """
        Calcula Fan-in y Fan-out para una clase.
        
        Fan-in: Número de clases que dependen de esta clase
        Fan-out: Número de clases de las que esta clase depende
        
        Args:
            class_name: Nombre de la clase a analizar
            all_classes: Lista de todas las clases del sistema
            dependencies: Lista de relaciones de dependencia
            
        Returns:
            Tupla (fan_in, fan_out)
        """
        fan_in = 0
        fan_out = 0
        
        # Contar dependencias entrantes (fan-in)
        for dep in dependencies:
            if isinstance(dep, dict):
                target = dep.get("to") or dep.get("target")
                if target == class_name:
                    fan_in += 1
        
        # Contar dependencias salientes (fan-out)
        for dep in dependencies:
            if isinstance(dep, dict):
                source = dep.get("from") or dep.get("source")
                if source == class_name:
                    fan_out += 1
        
        return fan_in, fan_out
    
    @staticmethod
    def calculate_instability(fan_in: int, fan_out: int) -> float:
        """
        Calcula Instability (Inestabilidad).
        
        I = Ce / (Ca + Ce)
        
        Donde:
        - Ce = Efferent Coupling (fan-out)
        - Ca = Afferent Coupling (fan-in)
        
        Interpretación:
        - I = 0: Maximalmente estable (muchas dependencias entrantes)
        - I = 1: Maximalmente inestable (muchas dependencias salientes)
        
        Una clase estable (I cercano a 0) es difícil de cambiar porque
        muchas clases dependen de ella. Una clase inestable (I cercano a 1)
        es fácil de cambiar pero sus cambios impactan poco.
        
        Args:
            fan_in: Afferent coupling
            fan_out: Efferent coupling
            
        Returns:
            Instability entre 0.0 y 1.0
        """
        total = fan_in + fan_out
        if total == 0:
            return 0.5  # Clase aislada, ni estable ni inestable
        
        return fan_out / total
    
    @staticmethod
    def calculate_abstractness(class_data: dict[str, Any]) -> float:
        """
        Calcula Abstractness (Abstracción).
        
        A = abstract_classes / total_classes
        
        Para una clase individual:
        - A = 1.0 si es interface o abstract class
        - A = 0.0 si es clase concreta
        
        Args:
            class_data: Diccionario con información de la clase
            
        Returns:
            Abstractness entre 0.0 y 1.0
        """
        # Verificar si es abstracta o interface
        annotations = class_data.get("annotations", [])
        kind = class_data.get("kind", "")
        
        is_abstract = any("abstract" in str(a).lower() for a in annotations)
        is_interface = kind == "interface"
        
        return 1.0 if (is_abstract or is_interface) else 0.0
    
    @staticmethod
    def calculate_distance_from_main(abstractness: float, instability: float) -> float:
        """
        Calcula Distance from Main Sequence.
        
        D = |A + I - 1|
        
        La "Main Sequence" es la línea ideal donde A + I = 1.
        Clases cerca de esta línea tienen un buen balance.
        
        Interpretación:
        - D cercano a 0: Clase bien balanceada
        - D cercano a 1: Clase en "zona de dolor" o "zona de inutilidad"
        
        Args:
            abstractness: Nivel de abstracción
            instability: Nivel de inestabilidad
            
        Returns:
            Distancia de la secuencia principal (0.0 - 1.0)
        """
        return abs(abstractness + instability - 1.0)
    
    @staticmethod
    def calculate_all(
        class_name: str,
        class_data: dict[str, Any],
        all_classes: list[dict[str, Any]],
        dependencies: list[dict[str, Any]]
    ) -> CouplingMetrics:
        """
        Calcula todas las métricas de acoplamiento.
        
        Args:
            class_name: Nombre de la clase
            class_data: Datos de la clase
            all_classes: Todas las clases del sistema
            dependencies: Relaciones de dependencia
            
        Returns:
            CouplingMetrics con todas las métricas
        """
        fan_in, fan_out = CouplingCalculator.calculate_fan_metrics(
            class_name, all_classes, dependencies
        )
        
        instability = CouplingCalculator.calculate_instability(fan_in, fan_out)
        abstractness = CouplingCalculator.calculate_abstractness(class_data)
        distance = CouplingCalculator.calculate_distance_from_main(abstractness, instability)
        
        return CouplingMetrics(
            fan_in=fan_in,
            fan_out=fan_out,
            instability=instability,
            afferent_coupling=fan_in,  # Ca = Fan-in
            efferent_coupling=fan_out,  # Ce = Fan-out
            abstractness=abstractness,
            distance_from_main=distance
        )


def calculate_fan_metrics(
    class_name: str,
    all_classes: list[dict[str, Any]],
    dependencies: list[dict[str, Any]]
) -> tuple[int, int]:
    """Helper function: calcula fan-in y fan-out."""
    return CouplingCalculator.calculate_fan_metrics(class_name, all_classes, dependencies)


def calculate_instability(fan_in: int, fan_out: int) -> float:
    """Helper function: calcula instability."""
    return CouplingCalculator.calculate_instability(fan_in, fan_out)
