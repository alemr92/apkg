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
    assert '"get /api/projects"' in content
    assert '"post /api/projects"' in content
    assert "response: ProjectResponse[];" in content
    assert "request: ProjectCreate;" in content
