from __future__ import annotations

import copy
import json
from dataclasses import dataclass
from typing import Any

from apkg.model.model_builder import MODEL_SCHEMA_V1


def _full_model(model: dict[str, Any]) -> dict[str, Any]:
    """Return a deep copy of the full model with schema_version enforced."""
    payload = copy.deepcopy(model)
    payload["schema_version"] = "1.0"
    return payload


def _schema_subset(model: dict[str, Any]) -> dict[str, Any]:  # NOSONAR
    """Subset validated against Knowledge Model schema v1.0."""
    return {
        "schema_version": model.get("schema_version", "1.0"),
        "metadata": dict(model.get("metadata", {}) or {}),
        "entities": {
            "controllers": list((model.get("entities") or {}).get("controllers", []) or []),
            "services": list((model.get("entities") or {}).get("services", []) or []),
            "repositories": list((model.get("entities") or {}).get("repositories", []) or []),
            "dtos": list((model.get("entities") or {}).get("dtos", []) or []),
            "events": list((model.get("entities") or {}).get("events", []) or []),
        },
        "relations": {
            "calls": list((model.get("relations") or {}).get("calls", []) or []),
            "dependencies": list((model.get("relations") or {}).get("dependencies", []) or []),
        },
        "universal": dict(model.get("universal", {}) or {}),
    }


@dataclass(frozen=True, slots=True)
class JSONExporter:
    def export(self, model: dict[str, Any]) -> str:
        payload = _full_model(model)
        self._validate(payload)
        return json.dumps(payload, indent=2, sort_keys=True, ensure_ascii=False)

    def _validate(self, payload: dict[str, Any]) -> None:
        from jsonschema import Draft202012Validator  # type: ignore

        Draft202012Validator(MODEL_SCHEMA_V1).validate(_schema_subset(payload))
