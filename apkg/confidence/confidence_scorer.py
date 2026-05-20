from __future__ import annotations

from dataclasses import dataclass
from typing import Any


def _clamp01(x: float) -> float:
    return 0.0 if x < 0.0 else 1.0 if x > 1.0 else x


def _annotation_factor(entity_type: str, annotations: list[str]) -> tuple[float, str]:
    anns = set(annotations or [])
    if entity_type == "controller" and "RestController" in anns:
        return 0.95, "found @RestController"
    if entity_type == "service" and "Service" in anns:
        return 0.95, "found @Service"
    # No explicit annotation match for this type
    return 0.50, "no explicit annotation match (fallback)"


def _pattern_factor(entity_type: str, name: str) -> tuple[float, str]:
    if entity_type == "controller" and name.endswith("Controller"):
        return 0.70, "name matches *Controller"
    if entity_type == "service" and name.endswith("Service"):
        return 0.70, "name matches *Service"
    return 0.50, "no naming pattern match (fallback)"


def _location_factor(entity_type: str, file: str) -> tuple[float, str]:
    # V1 per user contract: location is a factor, but default/fallback is 0.50.
    # We keep it simple and do not boost based on folders yet.
    return 0.50, "location not used in V1 (fallback)"


@dataclass(frozen=True, slots=True)
class ConfidenceScorer:
    strategy: str = "min"

    def score(self, entity) -> dict[str, Any]:
        annotations = list(getattr(entity, "annotations", []) or [])
        name = str(getattr(entity, "name", "") or "")
        entity_type = str(getattr(entity, "type", "") or "")
        file = str(getattr(entity, "file", "") or "")

        a_score, a_reason = _annotation_factor(entity_type, annotations)
        p_score, p_reason = _pattern_factor(entity_type, name)
        l_score, l_reason = _location_factor(entity_type, file)

        a_score = _clamp01(float(a_score))
        p_score = _clamp01(float(p_score))
        l_score = _clamp01(float(l_score))

        if self.strategy != "min":
            raise ValueError("Only 'min' strategy is supported in V1")

        confidence = min(a_score, p_score, l_score)

        return {
            "confidence": confidence,
            "factors": {"annotation": a_score, "pattern": p_score, "location": l_score},
            "breakdown": {
                "strategy": "min",
                "annotation": {"score": a_score, "reason": a_reason},
                "pattern": {"score": p_score, "reason": p_reason},
                "location": {"score": l_score, "reason": l_reason},
                "entity": {"name": name, "type": entity_type, "file": file},
            },
        }

