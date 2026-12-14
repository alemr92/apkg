"""Precision/recall benchmark per detector rule (AN-24).

Runs each source detector against its labeled fixture subtree under
``tests/benchmark/`` and scores the findings against
``tests/benchmark/ground_truth.json`` (positives that must be reported,
negatives that must not). Writes the aggregate evidence file consumed by
``tests/test_precision_benchmark.py`` and published at
``docs/design/evidence/precision_benchmark.json``.

This measures *detector behavior on labeled fixtures*, not production
accuracy: the corpus is intentionally small and adversarial (near-miss
negatives sit next to positives by design).

Usage:
    python scripts/benchmark_detectors.py            # write evidence JSON
    python scripts/benchmark_detectors.py --check    # fail if evidence stale
"""
from __future__ import annotations

import argparse
import fnmatch
import json
import sys
from pathlib import Path
from typing import Any

ROOT = Path(__file__).resolve().parents[1]
FIXTURES = ROOT / "tests" / "benchmark"
EVIDENCE = ROOT / "docs" / "design" / "evidence" / "precision_benchmark.json"

if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))


def _matches(pattern: str, value: str) -> bool:
    return fnmatch.fnmatchcase(value, pattern) or pattern == "*"


def _rule_matches(wanted: str, actual: str) -> bool:
    """Ground-truth rules may list alternatives separated by '|'."""
    return any(_matches(alt.strip(), actual) for alt in wanted.split("|"))


def _finding_matches(wanted: dict[str, Any], finding: dict[str, Any]) -> bool:
    if not _rule_matches(str(wanted.get("rule", "*")), str(finding.get("rule_id") or finding.get("type") or "")):
        return False
    if wanted.get("file"):
        # Findings carry paths relative to their detector subtree
        # (e.g. "DbConfig.java"); ground truth uses repo-relative paths
        # (e.g. "secrets/DbConfig.java"). Compare on the basename tail.
        wanted_base = str(wanted["file"]).rsplit("/", 1)[-1]
        actual_base = str(
            finding.get("file_path") or finding.get("file") or finding.get("file_b") or ""
        ).rsplit("/", 1)[-1]
        if wanted_base != actual_base:
            return False
    symbol = wanted.get("symbol")
    if symbol:
        haystack = " ".join(
            str(finding.get(k) or "")
            for k in ("entity", "symbol", "description", "reason", "preview", "file_a", "file_b", "construct")
        )
        if symbol not in haystack:
            return False
    return True


def _score_rule(rule: str, wanted: list[dict[str, Any]], findings: list[dict[str, Any]]) -> dict[str, Any]:
    positives = [w for w in wanted if "positives" not in w]
    tp = 0
    fn: list[dict[str, Any]] = []
    for want in positives:
        if any(_finding_matches(want, f) for f in findings):
            tp += 1
        else:
            fn.append(want)
    negatives = [w for w in wanted if "negatives" in w]
    fp_hits: list[dict[str, Any]] = []
    for neg in negatives:
        for finding in findings:
            if _finding_matches(neg, finding):
                fp_hits.append({"negative": neg, "finding_rule": finding.get("rule_id")})
    fp = len({(h["negative"].get("symbol"), h["finding_rule"]) for h in fp_hits})
    precision = tp / (tp + fp) if (tp + fp) else 1.0
    recall = tp / (tp + len(fn)) if (tp + len(fn)) else 1.0
    return {
        "rule": rule,
        "true_positives": tp,
        "false_positives": fp,
        "false_negatives": len(fn),
        "precision": round(precision, 4),
        "recall": round(recall, 4),
        "missed": fn,
        "unexpected": fp_hits,
    }


def _run_detectors() -> dict[str, list[dict[str, Any]]]:
    from apkg.analysis.cpd_detector import detect_duplication
    from apkg.analysis.insecure_config import detect_insecure_config
    from apkg.analysis.nplus1_detector import detect_n_plus_one
    from apkg.analysis.resource_leaks import detect_resource_leaks
    from apkg.analysis.schema_drift import detect_schema_drift
    from apkg.analysis.secret_scanner import detect_secrets
    from apkg.analysis.test_metrics import detect_test_metrics

    out: dict[str, list[dict[str, Any]]] = {}

    out["secrets"] = [
        {**f, "rule_id": f"secret:{f.get('rule_id')}"}
        for f in detect_secrets(FIXTURES / "secrets").get("findings") or []
    ]
    out["resource_leaks"] = [
        {**f, "rule_id": "resource_leak"}
        for f in detect_resource_leaks(FIXTURES / "leaks").get("findings") or []
    ]
    out["n_plus_one"] = [
        {**f, "rule_id": "n_plus_one"}
        for f in detect_n_plus_one(FIXTURES / "nplus1").get("findings") or []
    ]
    # insecure_config skips paths containing test/dev/example/sample/
    # fixture markers; the fixture lives under evaldata/ for that reason.
    config_root = ROOT / "evaldata"
    out["insecure_config"] = detect_insecure_config(config_root).get("findings") or []

    drift_model: dict[str, Any] = {
        "universal": {
            "classes": [
                {
                    "name": "Account",
                    "file": "drift/Account.java",
                    "annotations": ["Entity"],
                    "annotations_raw": ['@Table(name = "accounts")'],
                    "fields": [
                        {"name": "id", "line": 12},
                        {"name": "email", "column": "email_address", "line": 14},
                        {"name": "createdAt", "column": "created_at", "line": 16},
                        {"name": "legacyFlag", "column": "legacy_flag", "line": 18},
                    ],
                }
            ]
        }
    }
    drift = detect_schema_drift(drift_model, FIXTURES / "drift")
    out["schema_drift"] = [
        {**f, "rule_id": f"schema_drift:{f.get('rule_id')}"} for f in drift.get("findings") or []
    ]

    textual = detect_duplication(FIXTURES / "dup", min_lines=6)
    out["duplication_textual"] = [{**b, "rule_id": "duplication"} for b in textual.get("blocks") or []]
    semantic = detect_duplication(FIXTURES / "dup", mode="semantic", min_tokens=40)
    out["duplication_semantic"] = [
        {**b, "rule_id": "semantic_duplication"} for b in semantic.get("blocks") or []
    ]

    out["test_metrics"] = [
        {**f, "rule_id": "no_nearby_test"}
        for f in detect_test_metrics(FIXTURES / "tests_src").get("findings") or []
    ]

    # Dead code is model-driven: build a tiny model with a referenced class
    # (positive control) and an orphan (positive finding).
    from apkg.analysis.dead_code_detector import detect_dead_code

    model = {
        "entities": {
            "services": [
                {"name": "UsedService", "dependencies": []},
                {"name": "OrphanService", "dependencies": []},
            ],
            "controllers": [
                {"name": "DemoController", "dependencies": ["UsedService"]},
            ],
        },
        "universal": {"classes": []},
    }
    out["dead_code"] = [
        {**f, "rule_id": "dead_code", "entity": f.get("symbol")} for f in detect_dead_code(model)
    ]
    return out


# Extra ground truth not in ground_truth.json (kept here because the
# duplication/dead-code fixtures are structural, not file-per-rule).
_EXTRA_TRUTH: dict[str, dict[str, list[dict[str, Any]]]] = {
    "duplication_textual": {
        "positives": [
            {"rule": "duplication", "file": "dup/Gamma.java", "symbol": None},
        ],
        "negatives": [
            {"rule": "duplication", "file": "dup/Beta.java", "symbol": None, "why": "renamed clone is not textual"},
        ],
    },
    "duplication_semantic": {
        "positives": [
            {"rule": "semantic_duplication", "file": "dup/Beta.java", "symbol": None},
            {"rule": "semantic_duplication", "file": "dup/Gamma.java", "symbol": None},
        ],
        "negatives": [],
    },
    "dead_code": {
        "positives": [
            {"rule": "dead_code", "file": None, "symbol": "OrphanService"},
        ],
        "negatives": [
            {"rule": "dead_code", "file": None, "symbol": "UsedService", "why": "referenced by controller"},
            {"rule": "dead_code", "file": None, "symbol": "DemoController", "why": "controller bucket is a root by construction in this fixture model"},
        ],
    },
}


def build_report() -> dict[str, Any]:
    truth = json.loads((FIXTURES / "ground_truth.json").read_text(encoding="utf-8"))
    truth.update(_EXTRA_TRUTH)
    findings_by_detector = _run_detectors()

    rules: list[dict[str, Any]] = []
    for detector, spec in sorted(truth.items()):
        wanted = list(spec.get("positives") or [])
        for neg in spec.get("negatives") or []:
            wanted.append({**neg, "negatives": True})
        # _score_rule expects the flat list split by markers above.
        positives = [w for w in wanted if not w.get("negatives")]
        negatives = [{k: v for k, v in w.items() if k != "negatives"} for w in wanted if w.get("negatives")]
        flat = positives + [{**n, "negatives": True} for n in negatives]
        rules.append(_score_rule(detector, flat, findings_by_detector.get(detector, [])))

    totals = {
        "true_positives": sum(r["true_positives"] for r in rules),
        "false_positives": sum(r["false_positives"] for r in rules),
        "false_negatives": sum(r["false_negatives"] for r in rules),
    }
    tp, fp, fn = totals["true_positives"], totals["false_positives"], totals["false_negatives"]
    return {
        "benchmark": "detector_precision_recall",
        "version": 1,
        "corpus": "tests/benchmark (labeled fixtures; see ground_truth.json)",
        "scope": "Detectors on synthetic fixtures only — not production accuracy.",
        "totals": {
            **totals,
            "precision": round(tp / (tp + fp), 4) if (tp + fp) else 1.0,
            "recall": round(tp / (tp + fn), 4) if (tp + fn) else 1.0,
        },
        "rules": rules,
    }


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--check", action="store_true", help="Fail if the evidence file is stale")
    args = parser.parse_args()

    report = build_report()
    rendered = json.dumps(report, ensure_ascii=False, indent=1) + "\n"

    if args.check:
        current = EVIDENCE.read_text(encoding="utf-8") if EVIDENCE.exists() else ""
        if current != rendered:
            print(f"STALE: {EVIDENCE} does not match a fresh benchmark run", file=sys.stderr)
            return 1
        print("evidence is current")
        return 0

    EVIDENCE.parent.mkdir(parents=True, exist_ok=True)
    EVIDENCE.write_text(rendered, encoding="utf-8", newline="\n")
    t = report["totals"]
    print(f"wrote {EVIDENCE}")
    print(f"TP={t['true_positives']} FP={t['false_positives']} FN={t['false_negatives']} "
          f"P={t['precision']} R={t['recall']}")
    for rule in report["rules"]:
        print(f"  {rule['rule']:22s} TP={rule['true_positives']} FP={rule['false_positives']} "
              f"FN={rule['false_negatives']} P={rule['precision']} R={rule['recall']}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
