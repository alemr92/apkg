from __future__ import annotations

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
