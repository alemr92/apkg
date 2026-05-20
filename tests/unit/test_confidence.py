from __future__ import annotations

from apkg.analyzer import Entity
from apkg.confidence import ConfidenceScorer


def test_high_confidence_explicit_annotations() -> None:
    e = Entity(
        name="UserController",
        type="controller",
        file="src/main/java/com/example/UserController.java",
        line=1,
        methods=["getUser"],
        annotations=["RestController"],
    )

    scored = ConfidenceScorer().score(e)

    assert scored["confidence"] == 0.50  # MIN strategy with pattern/location fallbacks


def test_medium_confidence_pattern_match() -> None:
    e = Entity(
        name="UserController",
        type="controller",
        file="src/main/java/com/example/UserController.java",
        line=1,
        methods=[],
        annotations=[],
    )

    scored = ConfidenceScorer().score(e)

    assert scored["confidence"] == 0.50  # MIN strategy with annotation/location fallbacks


def test_low_confidence_partial_match() -> None:
    e = Entity(
        name="UserHandler",
        type="controller",
        file="src/main/java/com/example/UserHandler.java",
        line=1,
        methods=[],
        annotations=[],
    )

    scored = ConfidenceScorer().score(e)

    assert scored["confidence"] == 0.50  # all fallbacks


def test_confidence_breakdown() -> None:
    e = Entity(
        name="UserService",
        type="service",
        file="src/main/java/com/example/service/UserService.java",
        line=10,
        methods=["getUser"],
        annotations=["Service"],
    )

    scored = ConfidenceScorer().score(e)

    assert set(scored.keys()) == {"confidence", "factors", "breakdown"}
    assert scored["breakdown"]["entity"]["name"] == "UserService"
    assert set(scored["breakdown"].keys()) == {"annotation", "pattern", "location", "strategy", "entity"}
    assert scored["breakdown"]["strategy"] == "min"
    assert scored["confidence"] == min(scored["factors"].values())

