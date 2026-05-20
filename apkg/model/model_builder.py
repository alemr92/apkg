from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from typing import Any, Iterable, Mapping


def _entity_to_dict(e) -> dict[str, Any]:
    return {
        "name": e.name,
        "type": e.type,
        "file": e.file,
        "line": e.line,
        "methods": list(e.methods),
        "annotations": list(e.annotations),
    }


MODEL_SCHEMA_V1: dict[str, Any] = {
    "type": "object",
    "additionalProperties": False,
    "required": ["schema_version", "metadata", "entities", "relations"],
    "properties": {
        "schema_version": {"type": "string", "const": "1.0"},
        "metadata": {
            "type": "object",
            "additionalProperties": True,
            "required": ["generated_at", "apkg_version"],
            "properties": {
                "generated_at": {"type": "string"},
                "apkg_version": {"type": "string"},
            },
        },
        "entities": {
            "type": "object",
            "additionalProperties": False,
            "required": ["controllers", "services", "repositories", "dtos"],
            "properties": {
                "controllers": {"type": "array", "items": {"type": "object"}},
                "services": {"type": "array", "items": {"type": "object"}},
                "repositories": {"type": "array", "items": {"type": "object"}},
                "dtos": {"type": "array", "items": {"type": "object"}},
            },
        },
        "relations": {
            "type": "object",
            "additionalProperties": False,
            "required": ["calls", "dependencies"],
            "properties": {
                "calls": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "required": ["from", "to"],
                        "properties": {"from": {"type": "string"}, "to": {"type": "string"}},
                    },
                },
                "dependencies": {"type": "array", "items": {"type": "object"}},
            },
        },
    },
}


@dataclass(frozen=True, slots=True)
class ModelBuilder:
    metadata: dict[str, Any] | None = None

    def build(self, analyzer_output: Iterable[Any] | Mapping[str, Any]) -> dict[str, Any]:
        """
        Build APKG knowledge model JSON from Analyzer output.

        Accepts either:
        - An iterable of Entity-like objects, OR
        - A mapping with an `entities` key containing that iterable.
        """
        if isinstance(analyzer_output, Mapping):
            entities_in = analyzer_output.get("entities", [])
        else:
            entities_in = analyzer_output

        controllers: list[dict[str, Any]] = []
        services: list[dict[str, Any]] = []
        repositories: list[dict[str, Any]] = []
        dtos: list[dict[str, Any]] = []

        calls: list[dict[str, Any]] = []
        dependencies: list[dict[str, Any]] = []

        for e in entities_in:
            if getattr(e, "type", None) == "controller":
                controllers.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "service":
                services.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "repository":
                repositories.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "dto":
                dtos.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "relationship":
                # Analyzer stores relationship payload as first element in `methods`.
                rels = list(getattr(e, "methods", []) or [])
                if rels and isinstance(rels[0], dict) and "from" in rels[0] and "to" in rels[0]:
                    calls.append({"from": rels[0]["from"], "to": rels[0]["to"]})

        from apkg import __version__ as apkg_version

        merged_metadata: dict[str, Any] = dict(self.metadata or {})
        merged_metadata.setdefault("generated_at", datetime.now(timezone.utc).isoformat())
        merged_metadata.setdefault("apkg_version", apkg_version)

        model = {
            "schema_version": "1.0",
            "metadata": merged_metadata,
            "entities": {
                "controllers": controllers,
                "services": services,
                "repositories": repositories,
                "dtos": dtos,
            },
            "relations": {"calls": calls, "dependencies": dependencies},
        }

        self._validate(model)
        return model

    def _validate(self, model: dict[str, Any]) -> None:
        """Validate the model against the embedded JSON Schema."""
        from jsonschema import Draft202012Validator  # type: ignore

        Draft202012Validator(MODEL_SCHEMA_V1).validate(model)

