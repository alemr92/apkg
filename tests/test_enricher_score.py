"""Regression test for maintainability serialization semantics."""
from __future__ import annotations

from apkg.enrichment.enricher import _serialize_score
from apkg.scoring.architecture_scorer import ArchitectureScore, DimensionScore


def _dimension(name: str, score: float) -> DimensionScore:
    return DimensionScore(name=name, score=score, weight=0.2, grade="B", issues=[])


def test_maintainability_is_a_documented_proxy_not_complexity():
    score = ArchitectureScore(
        overall_score=70.0,
        overall_grade="B",
        complexity_score=_dimension("complexity", 90.0),
        coupling_score=_dimension("coupling", 70.0),
        cohesion_score=_dimension("cohesion", 40.0),
        smells_score=_dimension("smells", 80.0),
        architecture_score=_dimension("architecture", 60.0),
        total_entities=1,
        total_methods=2,
        total_lines=3,
    )

    serialized = _serialize_score(score)
    dimensions = serialized["dimensions"]

    assert dimensions["maintainability"] == 65.0
    assert dimensions["maintainability"] != dimensions["complexity"]
    assert dimensions["cohesion"] == 40.0
    assert dimensions["modularity"] == 40.0
