from __future__ import annotations

from types import SimpleNamespace

from apkg.insights.insight_generator import InsightGenerator


def _entity(name: str, kind: str, dependencies: list[str] | None = None) -> dict:
    return {
        "name": name,
        "type": kind,
        "dependencies": dependencies or [],
        "methods": [],
        "complexity": {},
    }


def test_controller_to_repository_dependency_is_reported_as_layer_skip() -> None:
    entities = [
        _entity("OrderController", "controller", ["OrderRepository"]),
        _entity("OrderRepository", "repository"),
    ]

    insights = InsightGenerator().generate_all(entities, smells=[], graph_metrics={}, score=None)
    layering = [
        insight
        for insight in insights
        if insight.category == "layering" and insight.title.startswith("Violaciones de capas")
    ]

    assert len(layering) == 1
    insight = layering[0]
    assert insight.type == "risk"
    assert insight.priority == "high"
    assert "Violaciones de capas" in insight.title
    assert "OrderController" in insight.description
    assert "OrderRepository" in insight.description
    assert insight.evidence["violations"] == [
        {
            "source": "OrderController",
            "target": "OrderRepository",
            "violation": "layer_skip",
            "description": "OrderController accede directamente a OrderRepository (saltando Service)",
        }
    ]


def test_reverse_layer_dependency_is_reported_as_wrong_direction() -> None:
    entities = [
        _entity("OrderRepository", "repository", ["OrderService"]),
        _entity("OrderService", "service"),
    ]

    insights = InsightGenerator().generate_all(entities, smells=[], graph_metrics={}, score=None)
    layering = [
        insight
        for insight in insights
        if insight.category == "layering" and insight.title.startswith("Violaciones de capas")
    ]

    assert len(layering) == 1
    violation = layering[0].evidence["violations"][0]
    assert violation["violation"] == "wrong_direction"
    assert "dependencia invertida" in violation["description"]


def test_clean_layering_does_not_emit_violation_insight() -> None:
    entities = [
        _entity("OrderController", "controller", ["OrderService"]),
        _entity("OrderService", "service", ["OrderRepository"]),
        _entity("OrderRepository", "repository"),
    ]

    insights = InsightGenerator().generate_all(entities, smells=[], graph_metrics={}, score=None)

    assert not [
        insight
        for insight in insights
        if insight.category == "layering" and "Violaciones" in insight.title
    ]


def test_score_insights_use_architecture_score_dataclass_fields() -> None:
    score = SimpleNamespace(
        overall_score=39.83,
        overall_grade="F",
        complexity_score=SimpleNamespace(score=100.0),
        coupling_score=SimpleNamespace(score=26.67),
        cohesion_score=SimpleNamespace(score=95.0),
        smells_score=SimpleNamespace(score=75.0),
        architecture_score=SimpleNamespace(score=0.0),
    )

    insights = InsightGenerator().generate_all([], smells=[], graph_metrics={}, score=score)
    overall = next(insight for insight in insights if insight.category == "overall")

    assert overall.evidence["score"] == 39.83
    assert "40/100" in overall.title
    assert "Score: 0/100" not in overall.title
    assert "Grado: F" in overall.title


def test_score_insights_accept_serialized_score_dict() -> None:
    score = {
        "overall": 72.5,
        "grade": "B",
        "dimensions": {
            "complexity": {"score": 64.0},
            "coupling": {"score": 81.0},
        },
    }

    insights = InsightGenerator().generate_all([], smells=[], graph_metrics={}, score=score)
    weakest = next(insight for insight in insights if insight.category == "complexity")

    assert weakest.evidence["score"] == 64.0
    assert "Complejidad" in weakest.title
