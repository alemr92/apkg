"""Explicit entry-point configuration for dead-code detection (AN-13).

Dead-code heuristics guess which symbols are reachable from outside the
dependency graph (controllers, ``main``, tests…). Projects know better:
``apkg.toml`` at the repository root can declare them explicitly::

    [tool.apkg.entry_points]
    java = ["com.example.bootstrap.*", "com.example.App"]
    python = ["app.cli:main"]

Matching is by qualified name, simple name, or glob over either, so a
project can list exactly the symbols the framework instantiates (Spring
beans, CLI mains, workers) without guessing. Unparseable files and wrong
shapes degrade to "no explicit entry points" — the built-in heuristics
still apply, so a broken config never breaks an analysis.
"""

from __future__ import annotations

import fnmatch
import os
from pathlib import Path
from typing import Any

CONFIG_FILENAME = "apkg.toml"
ENV_VAR = "APKG_ENTRY_POINTS"


def _normalize_pattern(raw: str) -> str:
    return raw.strip().replace("\\", "/")


def parse_entry_point_patterns(raw: str) -> tuple[str, ...]:
    """Parse the comma/glob list from ``APKG_ENTRY_POINTS``."""
    return tuple(p for p in (_normalize_pattern(part) for part in raw.split(",")) if p)


def entry_points_from_env() -> tuple[str, ...]:
    return parse_entry_point_patterns(os.environ.get(ENV_VAR, ""))


def load_entry_points(repo_path: str | Path) -> tuple[str, ...]:
    """Load explicit entry points from ``<repo>/apkg.toml`` (plus env).

    Supports ``[tool.apkg.entry_points]`` as a table keyed by language or a
    flat list, e.g.::

        [tool.apkg.entry_points]
        java = ["com.example.*"]
        python = ["app.cli:main"]

    or::

        [tool.apkg]
        entry_points = ["com.example.*"]
    """
    patterns: list[str] = list(entry_points_from_env())
    config_path = Path(repo_path) / CONFIG_FILENAME
    if config_path.is_file():
        try:
            import tomllib
        except ModuleNotFoundError:  # pragma: no cover - Python 3.10 fallback
            tomllib = None  # type: ignore[assignment]

        if tomllib is not None:
            try:
                data = tomllib.loads(config_path.read_text(encoding="utf-8"))
            except (OSError, ValueError):
                data = {}
            section = (data.get("tool") or {}).get("apkg") or {}
            raw = section.get("entry_points")
            if isinstance(raw, dict):
                for values in raw.values():
                    if isinstance(values, list):
                        patterns.extend(_normalize_pattern(str(v)) for v in values if str(v).strip())
            elif isinstance(raw, list):
                patterns.extend(_normalize_pattern(str(v)) for v in raw if str(v).strip())
    # Deduplicate preserving order.
    seen: set[str] = set()
    unique: list[str] = []
    for pattern in patterns:
        if pattern not in seen:
            seen.add(pattern)
            unique.append(pattern)
    return tuple(unique)


def is_entry_point(
    name: str,
    qualified_name: str | None,
    patterns: tuple[str, ...],
) -> bool:
    """True when ``name``/``qualified_name`` matches any configured pattern."""
    if not patterns:
        return False
    candidates = {name}
    if qualified_name:
        candidates.add(qualified_name)
        # "pkg.mod.Class:main" also matches the bare "main" tail.
        tail = qualified_name.rsplit(".", 1)[-1].rsplit(":", 1)[-1]
        if tail:
            candidates.add(tail)
    normalized = {_normalize_pattern(c) for c in candidates if c}
    for pattern in patterns:
        for candidate in normalized:
            if fnmatch.fnmatchcase(candidate, pattern):
                return True
            # Suffix match: "com.example.*" should reach "example.App" too,
            # and a bare "App" pattern reaches "com.example.App".
            if candidate.endswith("." + pattern) or pattern.endswith("." + candidate):
                return True
    return False
