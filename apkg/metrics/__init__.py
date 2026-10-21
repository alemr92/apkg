"""
Metrics - Métricas avanzadas de calidad de código.

Este paquete contiene calculadores para métricas de cohesión, acoplamiento
y otras métricas arquitectónicas avanzadas.
"""

from __future__ import annotations

__all__ = [
    "CohesionCalculator",
    "CouplingCalculator",
    "calculate_lcom4",
    "calculate_tcc",
    "calculate_fan_metrics",
    "calculate_instability"
]
