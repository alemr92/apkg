"""Architecture enrichment module."""

from apkg.enrichment.enricher import enrich_model
from apkg.enrichment.description_generator import (
    DescriptionGenerator,
    EntityDescription,
    MethodDescription,
    enrich_with_descriptions
)
from apkg.enrichment.stack_detector import (
    StackDetector,
    TechnologyStack,
    detect_stack
)

__all__ = [
    "enrich_model",
    "DescriptionGenerator",
    "EntityDescription",
    "MethodDescription",
    "enrich_with_descriptions",
    "StackDetector",
    "TechnologyStack",
    "detect_stack"
]
