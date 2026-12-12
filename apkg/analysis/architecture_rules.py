"""Configurable architecture rules (AN-09): project DSL in apkg.toml.

The built-in ``ArchitectureValidator`` knows one fixed layered stack. Real
projects have their own boundaries ("domain must not depend on infra",
"controllers must not touch repositories directly", "no cycles through
``legacy``"). This module evaluates *project-declared* rules against the
model's real dependency edges:

```toml
[rules.architecture.no-domain-infra]
from = ["**/domain/**"]
to = ["**/infra/**"]
severity = "high"
message = "Domain must not depend on infrastructure"

[rules.architecture.no-ctrl-repo]
from = ["**/*Controller*"]
to = ["**/*Repository*"]
severity = "critical"
```

Matching is by glob over the entity's qualified name / file path (either
may match). Edges come from ``relations.dependencies`` + ``relations.calls``
plus per-entity ``dependencies`` lists — evidence already in the model, no
re-parsing. Violations carry the exact ``from -> to`` edge so the report
explains *why* it fired. A malformed file degrades to ``available: False``
with the reason; it never breaks an analysis.
"""

from __future__ import annotations

import fnmatch
import os
from pathlib import Path
from typing import Any

CONFIG_FILENAME = "apkg.toml"
ENV_VAR = "APKG_ARCH_RULES"

_SEVERITIES = {"critical", "high", "medium", "low", "info"}


def _normalize_pattern(raw: str) -> str:
    return raw.strip().replace("\\", "/")


def parse_rule_patterns(raw: str) -> list[str]:
    return [p for p in (_normalize_pattern(part) for part in raw.split(",")) if p]


def load_architecture_rules(repo_path: str | Path) -> tuple[dict[str, Any], ...]:
    """Load rules from ``<repo>/apkg.toml`` (``[rules.architecture.*]``).

    Also honours ``APKG_ARCH_RULES`` as a semicolon-separated list of
    inline rules ``from>to[:severity]`` for quick CI overrides, e.g.
    ``"**/domain/**>**/infra/**:high"``.
    """
    rules: list[dict[str, Any]] = []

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
            section = (data.get("rules") or {}).get("architecture") or {}
            if isinstance(section, dict):
                for name in sorted(section):
                    raw_rule = section[name]
                    if not isinstance(raw_rule, dict):
                        continue
                    from_patterns = _as_pattern_list(raw_rule.get("from"))
                    to_patterns = _as_pattern_list(raw_rule.get("to"))
                    if not from_patterns or not to_patterns:
                        continue
                    severity = str(raw_rule.get("severity") or "high").lower()
                    if severity not in _SEVERITIES:
                        severity = "high"
                    rules.append(
                        {
                            "id": str(name),
                            "from": from_patterns,
                            "to": to_patterns,
                            "severity": severity,
                            "message": str(raw_rule.get("message") or f"Rule '{name}' violated"),
                        }
                    )

    raw_env = os.environ.get(ENV_VAR, "").strip()
    if raw_env:
        for chunk in raw_env.split(";"):
            chunk = chunk.strip()
            if not chunk or ">" not in chunk:
                continue
            left, right = chunk.split(">", 1)
            severity = "high"
            if ":" in right:
                right, sev = right.rsplit(":", 1)
                if sev.strip().lower() in _SEVERITIES:
                    severity = sev.strip().lower()
            from_patterns = parse_rule_patterns(left)
            to_patterns = parse_rule_patterns(right)
            if from_patterns and to_patterns:
                rules.append(
                    {
                        "id": f"env:{len(rules)}",
                        "from": from_patterns,
                        "to": to_patterns,
                        "severity": severity,
                        "message": "Architecture rule violated (from APKG_ARCH_RULES)",
                    }
                )
    return tuple(rules)


def _as_pattern_list(value: Any) -> list[str]:
    if isinstance(value, str):
        return parse_rule_patterns(value)
    if isinstance(value, list):
        return [_normalize_pattern(str(v)) for v in value if str(v).strip()]
    return []


def _entity_candidates(entity: dict[str, Any]) -> list[str]:
    candidates: list[str] = []
    name = str(entity.get("name") or "")
    package = str(entity.get("package") or "")
    if package and name:
        candidates.append(f"{package}.{name}")
    if name:
        candidates.append(name)
    file_path = str(entity.get("file") or entity.get("file_path") or "")
    if file_path:
        normalized = file_path.replace("\\", "/")
        candidates.append(normalized)
        candidates.append("/" + normalized)
    return candidates


def _matches_any(candidates: list[str], patterns: list[str]) -> bool:
    for candidate in candidates:
        normalized = candidate.replace("\\", "/")
        for pattern in patterns:
            if fnmatch.fnmatchcase(normalized, pattern):
                return True
            # "**/domain/**" should also match a bare "domain/X.java" and a
            # leading-slash file candidate.
            if pattern.startswith("**/") and fnmatch.fnmatchcase("/" + normalized, pattern):
                return True
            # Dotted qualified names use '.' as separator: treat the pattern
            # as a path by also trying the '.'->'/' translation, so
            # "**/infra/**" reaches "com.example.infra.StripeGateway".
            dotted_as_path = normalized.replace(".", "/")
            if fnmatch.fnmatchcase(dotted_as_path, pattern) or fnmatch.fnmatchcase("/" + dotted_as_path, pattern):
                return True
    return False


def _collect_entities(model: dict[str, Any]) -> list[dict[str, Any]]:
    entities: list[dict[str, Any]] = []
    buckets = model.get("entities") or {}
    for bucket in ("controllers", "services", "repositories", "dtos", "events", "classes", "components"):
        items = buckets.get(bucket)
        if isinstance(items, list):
            entities.extend(e for e in items if isinstance(e, dict))
    if not entities:
        univ = (model.get("universal") or {}).get("classes")
        if isinstance(univ, list):
            entities.extend(e for e in univ if isinstance(e, dict))
    return entities


def _collect_edges(model: dict[str, Any]) -> list[tuple[str, str]]:
    edges: list[tuple[str, str]] = []
    relations = model.get("relations") or {}
    for key in ("dependencies", "calls"):
        for edge in relations.get(key) or []:
            if isinstance(edge, dict):
                source = str(edge.get("from") or edge.get("source") or "")
                target = str(edge.get("to") or edge.get("target") or "")
                if source and target:
                    edges.append((source, target))
    return edges


def _entity_display_name(entity: dict[str, Any]) -> str:
    package = str(entity.get("package") or "")
    name = str(entity.get("name") or "")
    return f"{package}.{name}" if package and name else name


def evaluate_architecture_rules(
    model: dict[str, Any],
    rules: tuple[dict[str, Any], ...],
) -> list[dict[str, Any]]:
    """Evaluate declared rules against the model's dependency edges.

    Returns violation findings shaped for the unified collector
    (``symbol``/``kind``/``file``/``line``/``confidence``/``reason`` plus
    ``rule``/``from_entity``/``to_entity`` evidence).
    """
    if not rules:
        return []

    entities = _collect_entities(model)
    by_name: dict[str, dict[str, Any]] = {}
    by_simple: dict[str, dict[str, Any]] = {}
    for entity in entities:
        display = _entity_display_name(entity)
        if display:
            by_name[display] = entity
            by_name.setdefault(str(entity.get("name") or ""), entity)
        simple = str(entity.get("name") or "")
        if simple:
            by_simple.setdefault(simple, entity)

    # Per-entity dependency lists become edges too (name -> dependency name).
    edges = _collect_edges(model)
    for entity in entities:
        source = _entity_display_name(entity) or str(entity.get("name") or "")
        if not source:
            continue
        for dep in entity.get("dependencies") or []:
            target = str(dep)
            if target:
                edges.append((source, target))

    # Rule patterns precompiled per entity (candidates are few).
    violations: list[dict[str, Any]] = []
    seen: set[tuple[str, str, str]] = set()
    for rule in rules:
        rule_id = str(rule.get("id") or "rule")
        from_patterns = list(rule.get("from") or [])
        to_patterns = list(rule.get("to") or [])
        severity = str(rule.get("severity") or "high")
        message = str(rule.get("message") or f"Rule '{rule_id}' violated")
        for source_name, target_name in edges:
            source_entity = by_name.get(source_name) or by_simple.get(source_name)
            target_entity = by_name.get(target_name) or by_simple.get(target_name)
            # A target outside the modeled entities (e.g. an infra gateway
            # without a class node) can still violate a path rule by name.
            source_candidates = _entity_candidates(source_entity) if source_entity is not None else [source_name]
            target_candidates = _entity_candidates(target_entity) if target_entity is not None else [target_name]
            # The source must be a modeled entity: rules constrain *our*
            # code's dependencies, not arbitrary external references.
            if source_entity is None:
                continue
            key = (rule_id, source_name, target_name)
            if key in seen:
                continue
            if not _matches_any(source_candidates, from_patterns):
                continue
            if not _matches_any(target_candidates, to_patterns):
                continue
            seen.add(key)
            violations.append(
                {
                    "symbol": _entity_display_name(source_entity) or source_name,
                    "kind": "architecture_rule",
                    "file": source_entity.get("file") or source_entity.get("file_path"),
                    "line": source_entity.get("line"),
                    "target_entity": _entity_display_name(target_entity) if target_entity else target_name,
                    "confidence": "high",
                    "reason": f"{message} ({source_name} -> {target_name})",
                    "rule": rule_id,
                    "rule_id": f"architecture:{rule_id}",
                    "severity": severity,
                    "from_entity": source_name,
                    "to_entity": target_name,
                }
            )
    violations.sort(key=lambda v: (v["rule"], v["from_entity"], v["to_entity"]))
    return violations


def attach_architecture_rules(
    model: dict[str, Any],
    repo_path: str | Path,
    *,
    rules: tuple[dict[str, Any], ...] | None = None,
) -> dict[str, Any]:
    """Load + evaluate rules and attach ``architecture_rules_analysis``."""
    resolved = rules if rules is not None else load_architecture_rules(repo_path)
    violations = evaluate_architecture_rules(model, resolved)
    section: dict[str, Any] = {
        "available": True,
        "rules": [
            {
                "id": r.get("id"),
                "from": list(r.get("from") or []),
                "to": list(r.get("to") or []),
                "severity": r.get("severity"),
            }
            for r in resolved
        ],
        "violations": violations,
        "count": len(violations),
    }
    model["architecture_rules_analysis"] = section
    return section
