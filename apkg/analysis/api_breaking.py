"""API breaking-change classification between two models (AN-10).

Compares the endpoint surface (``METHOD route``) of two analyzed models:

* **removed** — present before, gone now: breaking (clients call it).
* **method_changed** — same route, different HTTP method: breaking.
* **added** — new endpoint: non-breaking.
* **moved** — same method+path-variable shape under a different controller:
  informational (path params renamed / controller reorganized).

Only evidence present in the models is used; when a model carries no
endpoints the diff honestly reports zero changes instead of guessing.
"""

from __future__ import annotations

import re
from typing import Any

_PARAM_RE = re.compile(r"\{[^}]+\}")


def _endpoint_key(endpoint: dict[str, Any]) -> tuple[str, str] | None:
    method = str(endpoint.get("method") or endpoint.get("http_method") or "").strip().upper()
    route = str(endpoint.get("route") or endpoint.get("path") or "").strip()
    if not route:
        return None
    return (method, route)


def _shape(route: str) -> str:
    """Route shape with path variables normalized (``/a/{id}`` -> ``/a/{}``)."""
    return _PARAM_RE.sub("{}", route)


def collect_endpoints(model: dict[str, Any]) -> list[dict[str, Any]]:
    """Endpoints from the top-level list, falling back to universal ones."""
    endpoints = model.get("endpoints")
    if isinstance(endpoints, list) and endpoints:
        return [e for e in endpoints if isinstance(e, dict)]
    universal = (model.get("universal") or {}).get("endpoints")
    if isinstance(universal, list):
        return [e for e in universal if isinstance(e, dict)]
    return []


def diff_endpoints(
    before_model: dict[str, Any],
    after_model: dict[str, Any],
) -> dict[str, Any]:
    """Classify endpoint changes between two models (AN-10)."""
    before = collect_endpoints(before_model)
    after = collect_endpoints(after_model)

    before_by_key: dict[tuple[str, str], dict[str, Any]] = {}
    for endpoint in before:
        key = _endpoint_key(endpoint)
        if key:
            before_by_key[key] = endpoint
    after_by_key: dict[tuple[str, str], dict[str, Any]] = {}
    for endpoint in after:
        key = _endpoint_key(endpoint)
        if key:
            after_by_key[key] = endpoint

    removed: list[dict[str, Any]] = []
    added: list[dict[str, Any]] = []
    method_changed: list[dict[str, Any]] = []
    moved: list[dict[str, Any]] = []

    after_routes = {route for (_m, route) in after_by_key}
    before_routes = {route for (_m, route) in before_by_key}

    for key in sorted(before_by_key):
        if key in after_by_key:
            continue
        method, route = key
        # Same route, different method -> breaking method change.
        alternatives = [(m, r) for (m, r) in after_by_key if r == route and m != method]
        if alternatives:
            method_changed.append(
                {
                    "route": route,
                    "from_method": method,
                    "to_method": alternatives[0][0],
                    "controller": before_by_key[key].get("controller"),
                    "breaking": True,
                }
            )
            continue
        # Same shape (path params renamed) under another controller -> moved.
        shape = _shape(route)
        same_shape = [(m, r) for (m, r) in after_by_key if m == method and _shape(r) == shape and r != route]
        if same_shape:
            moved.append(
                {
                    "method": method,
                    "from_route": route,
                    "to_route": same_shape[0][1],
                    "from_controller": before_by_key[key].get("controller"),
                    "to_controller": after_by_key[same_shape[0]].get("controller"),
                    "breaking": False,
                }
            )
            continue
        removed.append(
            {
                "method": method,
                "route": route,
                "controller": before_by_key[key].get("controller"),
                "breaking": True,
            }
        )

    accounted_after = (
        set(after_by_key)
        - {(c["to_method"], c["route"]) for c in method_changed}
        - {(m["method"], m["to_route"]) for m in moved}
    )
    for key in sorted(accounted_after):
        if key not in before_by_key:
            method, route = key
            added.append(
                {
                    "method": method,
                    "route": route,
                    "controller": after_by_key[key].get("controller"),
                    "breaking": False,
                }
            )

    breaking = len(removed) + len(method_changed)
    return {
        "available": bool(before) or bool(after),
        "before_count": len(before_by_key),
        "after_count": len(after_by_key),
        "removed": removed,
        "added": added,
        "method_changed": method_changed,
        "moved": moved,
        "breaking_count": breaking,
        "is_breaking": breaking > 0,
    }
