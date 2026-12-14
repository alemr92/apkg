"""Precision/recall evidence gate (AN-24).

The published numbers in ``docs/design/evidence/precision_benchmark.json``
must be exactly what ``scripts/benchmark_detectors.py`` recomputes from
the labeled fixtures — if a detector changes behavior, this test fails
until the evidence is regenerated (`python scripts/benchmark_detectors.py`).
"""
from __future__ import annotations

import json
from pathlib import Path

from scripts.benchmark_detectors import EVIDENCE, build_report


def test_precision_evidence_is_current():
    published = json.loads(EVIDENCE.read_text(encoding="utf-8"))
    recomputed = build_report()
    assert published == recomputed, (
        "precision benchmark evidence is stale; run "
        "`python scripts/benchmark_detectors.py` and commit the result"
    )


def test_benchmark_covers_every_detector_family():
    report = build_report()
    rules = {r["rule"] for r in report["rules"]}
    expected = {
        "secrets",
        "resource_leaks",
        "n_plus_one",
        "insecure_config",
        "schema_drift",
        "test_metrics",
        "duplication_textual",
        "duplication_semantic",
        "dead_code",
    }
    assert expected.issubset(rules)


def test_benchmark_has_no_false_positives_on_labeled_corpus():
    report = build_report()
    assert report["totals"]["false_positives"] == 0
    assert report["totals"]["true_positives"] > 0
