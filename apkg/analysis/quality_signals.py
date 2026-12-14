"""Attach deterministic quality signals to a completed APKG model.

The duplication (AN-08) and dead-code (AN-09) detectors existed as standalone
modules but were never executed by the analysis pipeline, so their findings
never reached the API, the UI or the exported reports. This module is the single
integration point: it runs both detectors against the analyzed source tree and
records their result (or an explicit failure) on the model.
"""

from __future__ import annotations

from pathlib import Path
from typing import Any

from .architecture_rules import attach_architecture_rules
from .coverage import attach_coverage
from .cpd_detector import detect_duplication
from .dead_code_detector import detect_dead_code
from .entry_points import load_entry_points
from .git_cochange import detect_git_cochange
from .insecure_config import detect_insecure_config
from .nplus1_detector import detect_n_plus_one
from .resource_leaks import detect_resource_leaks
from .schema_drift import detect_schema_drift
from .secret_scanner import detect_secrets
from .test_metrics import detect_test_metrics


def attach_quality_signals(
    model: dict[str, Any],
    repo_path: str | Path,
    *,
    min_lines: int = 6,
    entry_points: tuple[str, ...] | None = None,
    enable_git_cochange: bool = True,
) -> dict[str, Any]:
    """Run quality detectors and attach their findings to ``model``.

    Returns a status mapping so callers can distinguish "no findings" from
    "analysis could not run" without inventing data.
    """
    status: dict[str, Any] = {}

    try:
        duplication = detect_duplication(Path(repo_path), min_lines=min_lines)
        model["duplication_analysis"] = duplication
        status["duplication"] = {
            "available": True,
            "blocks": len(duplication.get("blocks") or []),
            "duplication_pct": duplication.get("duplication_pct", 0.0),
        }
    except Exception as exc:  # pragma: no cover - defensive, exercised with a bad path
        model["duplication_analysis"] = None
        status["duplication"] = {"available": False, "error": str(exc)}

    try:
        # AN-13: explicit entry points from apkg.toml / env / caller override.
        resolved_entry_points = entry_points if entry_points is not None else load_entry_points(repo_path)
        findings = detect_dead_code(model, entry_points=resolved_entry_points)
        model["dead_code_analysis"] = {
            "findings": findings,
            "count": len(findings),
            "entry_points": list(resolved_entry_points),
        }
        status["dead_code"] = {
            "available": True,
            "count": len(findings),
            "entry_points": len(resolved_entry_points),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["dead_code_analysis"] = None
        status["dead_code"] = {"available": False, "error": str(exc)}

    # AN-02/AN-03: temporal coupling + bus factor from the same git log pass.
    # Skipped (not failed) when the pipeline already disabled Git, so the
    # status distinguishes "off" from "ran and found nothing".
    if enable_git_cochange:
        try:
            cochange = detect_git_cochange(Path(repo_path))
            model["git_cochange_analysis"] = cochange
            status["git_cochange"] = {
                "available": bool(cochange.get("available")),
                "pairs": len(cochange.get("pairs") or []),
                "bus_factor": len(cochange.get("bus_factor") or []),
            }
        except Exception as exc:  # pragma: no cover - defensive
            model["git_cochange_analysis"] = None
            status["git_cochange"] = {"available": False, "error": str(exc)}
    else:
        model["git_cochange_analysis"] = None
        status["git_cochange"] = {"available": False, "disabled": True}

    # AN-06: embedded credentials (always redacted in the model).
    try:
        secrets = detect_secrets(Path(repo_path))
        model["secret_scan"] = secrets
        status["secrets"] = {
            "available": True,
            "count": len(secrets.get("findings") or []),
            "files_scanned": secrets.get("files_scanned", 0),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["secret_scan"] = None
        status["secrets"] = {"available": False, "error": str(exc)}

    # AN-05: resources opened without a close path.
    try:
        leaks = detect_resource_leaks(Path(repo_path))
        model["resource_leak_analysis"] = leaks
        status["resource_leaks"] = {
            "available": True,
            "count": len(leaks.get("findings") or []),
            "files_scanned": leaks.get("files_scanned", 0),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["resource_leak_analysis"] = None
        status["resource_leaks"] = {"available": False, "error": str(exc)}

    # AN-04: data access inside loops (potential N+1 queries).
    try:
        nplus1 = detect_n_plus_one(Path(repo_path))
        model["n_plus_one_analysis"] = nplus1
        status["n_plus_one"] = {
            "available": True,
            "count": len(nplus1.get("findings") or []),
            "files_scanned": nplus1.get("files_scanned", 0),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["n_plus_one_analysis"] = None
        status["n_plus_one"] = {"available": False, "error": str(exc)}

    # AN-11: DDL schema vs JPA entity drift (unavailable without both sides).
    try:
        drift = detect_schema_drift(model, Path(repo_path))
        model["schema_drift_analysis"] = drift
        status["schema_drift"] = {
            "available": bool(drift.get("available")),
            "count": len(drift.get("findings") or []),
            "reason": drift.get("reason"),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["schema_drift_analysis"] = None
        status["schema_drift"] = {"available": False, "error": str(exc)}

    # AN-08: measured test coverage, attached only when a report exists.
    try:
        coverage = attach_coverage(model, Path(repo_path))
        status["coverage"] = {
            "available": bool(coverage.get("available")),
            "source": coverage.get("source"),
            "classes_with_coverage": coverage.get("classes_with_coverage", 0),
            "line_rate": coverage.get("line_rate"),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["coverage_analysis"] = None
        status["coverage"] = {"available": False, "error": str(exc)}

    # AN-09: project-declared architecture rules (apkg.toml / env).
    try:
        arch_rules = attach_architecture_rules(model, Path(repo_path))
        status["architecture_rules"] = {
            "available": True,
            "count": arch_rules.get("count", 0),
            "rules": len(arch_rules.get("rules") or []),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["architecture_rules_analysis"] = None
        status["architecture_rules"] = {"available": False, "error": str(exc)}

    # AN-23: dangerous configuration in properties/YAML/env/code files.
    try:
        insecure = detect_insecure_config(Path(repo_path))
        model["insecure_config_analysis"] = insecure
        status["insecure_config"] = {
            "available": bool(insecure.get("available")),
            "count": len(insecure.get("findings") or []),
            "files_scanned": insecure.get("files_scanned", 0),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["insecure_config_analysis"] = None
        status["insecure_config"] = {"available": False, "error": str(exc)}

    # AN-22: test metrics (ratio + classes without a nearby test, with evidence).
    try:
        test_metrics = detect_test_metrics(Path(repo_path))
        model["test_metrics_analysis"] = test_metrics
        status["test_metrics"] = {
            "available": bool(test_metrics.get("available")),
            "count": len(test_metrics.get("findings") or []),
            "files_scanned": test_metrics.get("files_scanned", 0),
            "test_files": test_metrics.get("test_files", 0),
            "test_ratio": test_metrics.get("test_ratio"),
        }
    except Exception as exc:  # pragma: no cover - defensive
        model["test_metrics_analysis"] = None
        status["test_metrics"] = {"available": False, "error": str(exc)}

    model["quality_signals_status"] = status
    return status
