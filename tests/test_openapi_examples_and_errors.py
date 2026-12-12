"""OpenAPI examples + unified error contract (API-10, API-14, MODEL-08)."""

from __future__ import annotations

from apkg.server.app import create_app
from apkg.server.errors import ERROR_EXAMPLE, ErrorEnvelope


def test_error_envelope_documents_example():
    schema = ErrorEnvelope.model_json_schema()
    assert schema.get("example") == ERROR_EXAMPLE
    assert ERROR_EXAMPLE["code"] == "not_found"
    assert ERROR_EXAMPLE["request_id"]


def test_openapi_declares_error_families_on_every_operation():
    schema = create_app().openapi()
    paths = schema.get("paths") or {}
    missing: list[str] = []

    for path, item in sorted(paths.items()):
        for method in ("get", "post", "put", "patch", "delete"):
            operation = item.get(method)
            if not operation:
                continue
            responses = operation.get("responses") or {}
            for code in ("404", "422"):
                if code not in responses:
                    missing.append(f"{method.upper()} {path} missing {code}")

    assert not missing, missing


def test_openapi_project_schemas_carry_examples():
    schema = create_app().openapi()
    schemas = (schema.get("components") or {}).get("schemas") or {}

    for name in ("ProjectCreate", "ProjectResponse", "ErrorEnvelope"):
        assert "example" in schemas[name], f"{name} lacks a documented example"
