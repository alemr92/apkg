"""Code smell detectors - Detectores específicos de code smells."""

from apkg.smells.detectors.god_class_detector import GodClassDetector
from apkg.smells.detectors.fat_controller_detector import FatControllerDetector
from apkg.smells.detectors.cyclic_dependency_detector import CyclicDependencyDetector
from apkg.smells.detectors.long_method_detector import LongMethodDetector
from apkg.smells.detectors.layer_violation_detector import LayerViolationDetector
from apkg.smells.detectors.solid_detector import SolidDetector


__all__ = [
    "GodClassDetector",
    "FatControllerDetector",
    "CyclicDependencyDetector",
    "LongMethodDetector",
    "LayerViolationDetector",
    "SolidDetector",
]
