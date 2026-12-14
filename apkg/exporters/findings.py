"""Normalize every APKG finding into one shape for exporters.

Smells, vulnerabilities, dead code and duplication used to reach each exporter
through different ad-hoc paths, which meant new detectors were invisible in the
SARIF/CSV reports. This module is the single collector: exporters consume the
same evidence and the same ordering.

Unified provenance contract (AN-14 / MODEL-04) — every normalized finding
carries:

===================  =====================================================
``finding_id``       deterministic ``finding:<category>:<12-hex>`` (MODEL-03)
``rule_id``          stable rule identifier (type when none is supplied)
``source``           detector category: smell | vulnerability | dead_code |
                     duplication | temporal_coupling | bus_factor | secret |
                      resource_leak | n_plus_one | architecture_rule |
                      insecure_config
``confidence``       detector-reported confidence, or ``""`` when unknown
                     (never invented)
``evidence``         ``{"file_path", "line"}`` pointing at the evidence;
                     the finding is not considered traceable without it
===================  =====================================================
"""

from __future__ import annotations

from typing import Any

from apkg.model.model_builder import finding_id as _canonical_finding_id

CONFIDENCE_LEVELS = ("high", "medium", "low")


def _finding_id_for(category: str, entity: str, rule_id: str, file_path: str, line: Any) -> str:
    try:
        line_int = int(line) if line not in (None, "") else None
    except (TypeError, ValueError):
        line_int = None
    return _canonical_finding_id(category, entity, rule_id, file_path, line_int)


def _line_of(item: dict[str, Any]) -> Any:
    span = item.get("source_span")
    if isinstance(span, dict) and span.get("start_line"):
        return span.get("start_line")
    return item.get("line") or item.get("line_number") or ""


def _class_location_index(model: dict[str, Any]) -> dict[str, tuple[str, Any]]:
    """Map simple/qualified class name -> (file, line) from model entities.

    Some smell detectors emit only ``entity="Class.method"`` without a file.
    The model itself knows where each class lives; resolving through it
    restores traceable evidence (file:line) without inventing locations.
    """
    index: dict[str, tuple[str, Any]] = {}

    def _register(item: dict[str, Any]) -> None:
        name = str(item.get("name") or "")
        if not name:
            return
        file_path = str(item.get("file") or item.get("file_path") or "")
        if not file_path:
            return
        span = item.get("source_span") or {}
        line = item.get("line")
        if line is None and isinstance(span, dict):
            line = span.get("start_line")
        index.setdefault(name, (file_path, line or ""))
        package = str(item.get("package") or "")
        if package:
            index.setdefault(f"{package}.{name}", (file_path, line or ""))

    buckets = model.get("entities") or {}
    for items in buckets.values() if isinstance(buckets, dict) else []:
        if isinstance(items, list):
            for item in items:
                if isinstance(item, dict):
                    _register(item)
    universal_classes = (model.get("universal") or {}).get("classes") or []
    for item in universal_classes:
        if isinstance(item, dict):
            _register(item)
    return index


def _resolve_location(item: dict[str, Any], index: dict[str, tuple[str, Any]]) -> tuple[str, Any]:
    """Fill missing file/line from the owning class entity (QA-12)."""
    file_path = str(item.get("file_path") or item.get("file") or "")
    line = _line_of(item)
    if file_path:
        return file_path, line
    entity = str(item.get("entity") or item.get("symbol") or "")
    candidates = [entity]
    if "." in entity:
        candidates.append(entity.split(".", 1)[0])
    for candidate in candidates:
        hit = index.get(candidate)
        if hit:
            return hit[0], line or hit[1]
    return file_path, line


def _normalize(
    item: dict[str, Any],
    *,
    source: str = "",
    location_index: dict[str, tuple[str, Any]] | None = None,
) -> dict[str, Any]:
    normalized = dict(item)
    normalized.setdefault("type", "finding")
    normalized.setdefault("severity", "medium")
    normalized.setdefault("entity", "")
    # QA-12: resolve file/line from the owning class when the detector
    # emitted only "Class.method" without a location.
    resolved_file, resolved_line = _resolve_location(item, location_index or {})
    normalized["file_path"] = item.get("file_path") or item.get("file") or resolved_file
    normalized.setdefault("file_path", resolved_file)
    normalized.setdefault("line", _line_of(item) or resolved_line)
    normalized.setdefault("description", item.get("message") or "")
    normalized.setdefault("recommendation", "")
    if not normalized.get("confidence"):
        metrics = item.get("metrics")
        if isinstance(metrics, dict):
            normalized["confidence"] = metrics.get("confidence") or ""
    normalized.setdefault("confidence", "")

    # AN-14 unified provenance: rule_id, source, evidence, finding_id.
    rule_id = str(normalized.get("rule_id") or normalized.get("type") or normalized.get("smell_type") or "finding")
    normalized["rule_id"] = rule_id
    normalized["source"] = source or str(normalized.get("source") or "")
    if not normalized["source"]:
        # Infer from the rule when a caller normalized without a category.
        normalized["source"] = (
            "dead_code"
            if rule_id == "dead_code"
            else (
                "duplication"
                if rule_id == "duplication"
                else (
                    "temporal_coupling"
                    if rule_id == "temporal_coupling"
                    else (
                        "bus_factor"
                        if rule_id == "bus_factor"
                        else (
                            "secret"
                            if rule_id.startswith("secret:")
                            else (
                                "resource_leak"
                                if rule_id == "resource_leak"
                                else (
                                    "n_plus_one"
                                    if rule_id == "n_plus_one"
                                    else (
                                        "architecture_rule"
                                        if rule_id.startswith("architecture:")
                                        else (
                                            "schema_drift"
                                            if rule_id.startswith("schema_drift:")
                                            else (
                                                "insecure_config"
                                                if rule_id.startswith("insecure_config:")
                                                else (
                                                    "test_metrics"
                                                    if rule_id == "no_nearby_test"
                                                    else (
                                                        "vulnerability"
                                                        if rule_id in {"vulnerability", "security_vulnerability"}
                                                        else "smell"
                                                    )
                                                )
                                            )
                                        )
                                    )
                                )
                            )
                        )
                    )
                )
            )
        )
    file_path = str(normalized.get("file_path") or "")
    line = normalized.get("line")
    normalized["evidence"] = {"file_path": file_path, "line": line or ""}
    normalized["finding_id"] = _finding_id_for(
        normalized["source"],
        str(normalized.get("entity") or ""),
        rule_id,
        file_path,
        line,
    )
    return normalized


def collect_model_findings(model: dict[str, Any]) -> list[dict[str, Any]]:
    """Return deterministically ordered findings from a completed model."""
    findings: list[dict[str, Any]] = []
    location_index = _class_location_index(model)

    smells = (model.get("smell_analysis") or {}).get("smells")
    if not isinstance(smells, list):
        smells = ((model.get("architecture_analysis") or {}).get("smells_new") or {}).get("detected")
    if isinstance(smells, list):
        findings.extend(
            _normalize(item, source="smell", location_index=location_index) for item in smells if isinstance(item, dict)
        )

    vulns = model.get("vulnerabilities")
    if isinstance(vulns, list):
        for vuln in vulns:
            if not isinstance(vuln, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": vuln.get("rule_id") or vuln.get("id") or "vulnerability",
                        "rule_id": vuln.get("rule_id") or vuln.get("id") or "vulnerability",
                        "severity": vuln.get("severity", "high"),
                        "entity": vuln.get("component") or vuln.get("entity") or "",
                        "file_path": vuln.get("file_path") or vuln.get("file") or "",
                        "line": vuln.get("line"),
                        "confidence": vuln.get("confidence") or "",
                        "description": vuln.get("description") or vuln.get("message") or "Security vulnerability",
                        "recommendation": vuln.get("recommendation") or "",
                    },
                    source="vulnerability",
                    location_index=location_index,
                )
            )

    dead_code = (model.get("dead_code_analysis") or {}).get("findings")
    if isinstance(dead_code, list):
        for item in dead_code:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": "dead_code",
                        "rule_id": "dead_code",
                        "severity": "low",
                        "entity": item.get("symbol") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "medium",
                        "description": item.get("reason") or "Unreferenced symbol",
                        "recommendation": "Remove the symbol or reference it from an entry point.",
                    },
                    source="dead_code",
                    location_index=location_index,
                )
            )

    duplication = (model.get("duplication_analysis") or {}).get("blocks")
    if isinstance(duplication, list):
        for block in duplication:
            if not isinstance(block, dict):
                continue
            file_a = block.get("file_a") or ""
            file_b = block.get("file_b") or ""
            line_a = block.get("start_line_a") or ""
            line_b = block.get("start_line_b") or ""
            # AN-12: semantic blocks (renamed clones) get their own rule so
            # they stay distinguishable from verbatim textual copies.
            is_semantic = block.get("mode") == "semantic"
            rule_id = "semantic_duplication" if is_semantic else "duplication"
            findings.append(
                _normalize(
                    {
                        "type": rule_id,
                        "rule_id": rule_id,
                        "severity": "low",
                        "entity": f"{file_a} ↔ {file_b}",
                        "file_path": file_b,
                        "line": line_b,
                        "confidence": "medium" if is_semantic else "high",
                        "description": (
                            f"{block.get('line_count', 0)} duplicated lines " f"({file_a}:{line_a} ↔ {file_b}:{line_b})"
                        ),
                        "recommendation": "Extract the duplicated block into a shared abstraction.",
                    },
                    source="duplication",
                    location_index=location_index,
                )
            )

    cochange = model.get("git_cochange_analysis") or {}
    if isinstance(cochange, dict) and cochange.get("available"):
        for pair in cochange.get("pairs") or []:
            if not isinstance(pair, dict):
                continue
            file_a = pair.get("file_a") or ""
            file_b = pair.get("file_b") or ""
            findings.append(
                _normalize(
                    {
                        "type": "temporal_coupling",
                        "rule_id": "temporal_coupling",
                        "severity": "medium",
                        "entity": f"{file_a} ↔ {file_b}",
                        "file_path": file_a,
                        "line": "",
                        "confidence": pair.get("confidence") or "low",
                        "description": (
                            f"Changed together in {pair.get('support', 0)} commits "
                            f"(Jaccard {pair.get('jaccard', 0)}): {file_a} ↔ {file_b}"
                        ),
                        "recommendation": "Verify the coupling is intentional; consider an explicit contract or shared abstraction.",
                    },
                    source="temporal_coupling",
                    location_index=location_index,
                )
            )
        for item in cochange.get("bus_factor") or []:
            if not isinstance(item, dict):
                continue
            file_path = item.get("file") or ""
            authors = item.get("authors") or []
            findings.append(
                _normalize(
                    {
                        "type": "bus_factor",
                        "rule_id": "bus_factor",
                        "severity": "medium",
                        "entity": file_path,
                        "file_path": file_path,
                        "line": "",
                        "confidence": item.get("confidence") or "low",
                        "description": (
                            f"Single author ({', '.join(authors)}) across "
                            f"{item.get('commits', 0)} commits: {file_path}"
                        ),
                        "recommendation": "Document or pair-review this file so knowledge is not single-sourced.",
                    },
                    source="bus_factor",
                    location_index=location_index,
                )
            )

    secrets = (model.get("secret_scan") or {}).get("findings")
    if isinstance(secrets, list):
        for item in secrets:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": f"secret:{item.get('rule_id') or 'credential'}",
                        "rule_id": f"secret:{item.get('rule_id') or 'credential'}",
                        "severity": item.get("severity") or "high",
                        "entity": item.get("file") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "high",
                        "description": item.get("reason") or "Embedded credential (redacted)",
                        "recommendation": "Move the credential to an environment variable or secret manager and rotate it.",
                    },
                    source="secret",
                    location_index=location_index,
                )
            )

    leaks = (model.get("resource_leak_analysis") or {}).get("findings")
    if isinstance(leaks, list):
        for item in leaks:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": "resource_leak",
                        "rule_id": "resource_leak",
                        "severity": "medium",
                        "entity": item.get("symbol") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "medium",
                        "description": item.get("reason") or "Resource opened without a close path",
                        "recommendation": "Use try-with-resources / with / finally so the resource always closes.",
                    },
                    source="resource_leak",
                    location_index=location_index,
                )
            )

    nplus1 = (model.get("n_plus_one_analysis") or {}).get("findings")
    if isinstance(nplus1, list):
        for item in nplus1:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": "n_plus_one",
                        "rule_id": "n_plus_one",
                        "severity": "high",
                        "entity": item.get("symbol") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "medium",
                        "description": item.get("reason") or "Data access inside a loop (potential N+1)",
                        "recommendation": "Batch the access outside the loop (findAllById / select_related / prefetch) or paginate the query.",
                    },
                    source="n_plus_one",
                    location_index=location_index,
                )
            )

    arch_rules = (model.get("architecture_rules_analysis") or {}).get("violations")
    if isinstance(arch_rules, list):
        for item in arch_rules:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": item.get("rule_id") or "architecture_rule",
                        "rule_id": item.get("rule_id") or "architecture_rule",
                        "severity": item.get("severity") or "high",
                        "entity": item.get("symbol") or item.get("from_entity") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "high",
                        "description": item.get("reason") or "Architecture rule violated",
                        "recommendation": "Remove the forbidden dependency or update the rule in apkg.toml with justification.",
                    },
                    source="architecture_rule",
                    location_index=location_index,
                )
            )

    drift = (model.get("schema_drift_analysis") or {}).get("findings")
    if isinstance(drift, list):
        for item in drift:
            if not isinstance(item, dict):
                continue
            drift_rule = item.get("rule_id") or "schema_drift"
            findings.append(
                _normalize(
                    {
                        "type": f"schema_drift:{drift_rule}",
                        "rule_id": f"schema_drift:{drift_rule}",
                        "severity": item.get("severity") or "high",
                        "entity": item.get("symbol") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "high",
                        "description": item.get("reason") or "Database schema drift",
                        "recommendation": "Reconcile the mapping: update the DDL/migration or the entity @Table/@Column declaration.",
                    },
                    source="schema_drift",
                    location_index=location_index,
                )
            )

    insecure = (model.get("insecure_config_analysis") or {}).get("findings")
    if isinstance(insecure, list):
        for item in insecure:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": f"insecure_config:{item.get('rule_id') or 'config'}",
                        "rule_id": f"insecure_config:{item.get('rule_id') or 'config'}",
                        "severity": item.get("severity") or "medium",
                        "entity": item.get("file") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "high",
                        "description": item.get("reason") or "Insecure configuration",
                        "recommendation": "Harden the setting (restrict origins, disable debug, verify TLS) or document the exception.",
                    },
                    source="insecure_config",
                    location_index=location_index,
                )
            )

    test_metrics = (model.get("test_metrics_analysis") or {}).get("findings")
    if isinstance(test_metrics, list):
        for item in test_metrics:
            if not isinstance(item, dict):
                continue
            findings.append(
                _normalize(
                    {
                        "type": "no_nearby_test",
                        "rule_id": "no_nearby_test",
                        "severity": "low",
                        "entity": item.get("symbol") or "",
                        "file_path": item.get("file") or "",
                        "line": item.get("line"),
                        "confidence": item.get("confidence") or "medium",
                        "description": item.get("reason") or "Class without a nearby test",
                        "recommendation": "Add a unit/integration test that references this class, or document why it is covered indirectly.",
                    },
                    source="test_metrics",
                    location_index=location_index,
                )
            )

    return findings
