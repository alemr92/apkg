"""The committed API types must match the live FastAPI OpenAPI schema."""
from __future__ import annotations

from apkg.server.openapi_types import OUTPUT_PATH, render_types


def test_generated_api_types_are_current():
    expected = render_types()
    actual = OUTPUT_PATH.read_text(encoding="utf-8")

    assert actual == expected, (
        "dashboard-ui/src/types/api.generated.ts is out of date. "
        "Run `python scripts/generate_api_types.py` and commit the result."
    )


def test_generated_api_types_cover_project_contract():
    content = OUTPUT_PATH.read_text(encoding="utf-8")

    assert "export interface ProjectCreate {" in content
    assert "export interface ProjectResponse {" in content
    assert "export interface ErrorEnvelope {" in content
    assert "export interface HealthResponse {" in content
    assert "export interface BrowseFilesystemResponse {" in content
    assert "export interface QualityGateResponse {" in content
    assert "export interface SonarFindingsResponse {" in content
    assert '"get /api/projects"' in content
    assert '"post /api/projects"' in content
    assert "response: ProjectResponse[];" in content
    assert "request: ProjectCreate;" in content


def test_every_http_operation_declares_typed_2xx_and_error_contract():
    from apkg.server.app import create_app

    schema = create_app().openapi()
    paths = schema.get("paths") or {}
    missing_2xx: list[str] = []
    missing_error: list[str] = []

    for path, path_item in sorted(paths.items()):
        for method in ("get", "post", "put", "patch", "delete"):
            operation = path_item.get(method)
            if not operation:
                continue
            responses = operation.get("responses") or {}
            has_2xx = any(
                any(mt.get("schema") for mt in (resp.get("content") or {}).values())
                for code, resp in responses.items()
                if str(code).startswith("2")
            )
            if not has_2xx:
                missing_2xx.append(f"{method.upper()} {path}")
            if "404" not in responses and "422" not in responses and "400" not in responses:
                missing_error.append(f"{method.upper()} {path}")

    assert not missing_2xx, f"Routes missing typed 2xx schema: {missing_2xx}"
    assert not missing_error, f"Routes missing error contract: {missing_error}"
