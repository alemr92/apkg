from __future__ import annotations

import re
from pathlib import Path

from apkg.server.app import create_app


API_CLIENT = Path(__file__).resolve().parents[1] / "dashboard-ui" / "src" / "lib" / "api.ts"


def _normalise_template(raw: str) -> str:
    """Turn a TypeScript API template into an OpenAPI-style path."""
    # Conditional query fragments live inside template expressions, for example
    # `${dimensions ? '?dimensions=true' : ''}`. Remove them before replacing
    # the remaining path parameters.
    raw = re.sub(r"\$\{[^{}]*\?[^{}]*\}", "", raw)
    raw = re.sub(r"\$\{(?:[^{}]|\{[^{}]*\})*\}", "{}", raw)
    return raw.split("?", 1)[0]


def _frontend_api_paths() -> set[str]:
    source = API_CLIENT.read_text(encoding="utf-8")
    paths: set[str] = set()
    for match in re.finditer(
        r"apiFetch(?:<[^;]*?>)?\(\s*(`[^`]+`|'[^']+'|\"[^\"]+\")",
        source,
    ):
        path = _normalise_template(match.group(1)[1:-1])
        if path.startswith("/"):
            paths.add(path)
    return paths


def test_frontend_api_paths_are_exposed_by_fastapi() -> None:
    openapi_paths = create_app().openapi().get("paths", {})
    exposed = {
        re.sub(r"\{[^}]+\}", "{}", path)
        for path in openapi_paths
        if path.startswith("/api/")
    }
    expected = {f"/api{path}" for path in _frontend_api_paths()}

    missing = sorted(expected - exposed)

    assert expected, "No frontend API paths were discovered"
    assert not missing, f"Frontend calls API paths that FastAPI does not expose: {missing}"
