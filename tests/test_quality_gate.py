from __future__ import annotations

from apkg.scoring.quality_gate import QualityGateConfig, evaluate_quality_gate


def test_quality_gate_passes_clean_model():
    model = {
        "architecture_analysis": {
            "score": {"overall": 85.0},
            "graph": {"num_cycles": 0},
        },
        "smell_analysis": {
            "smells": [
                {"type": "long_method", "severity": "medium"},
            ]
        },
        "vulnerabilities": [],
    }
    res = evaluate_quality_gate(model)
    assert res.status == "PASS"
    assert res.passed is True
    assert res.technical_debt_minutes == 15


def test_quality_gate_fails_on_critical_smell_and_low_score():
    model = {
        "architecture_analysis": {
            "score": {"overall": 42.0},
            "graph": {"num_cycles": 2},
        },
        "smell_analysis": {
            "smells": [
                {"type": "god_class", "severity": "critical"},
                {"type": "solid:dip", "severity": "medium", "metrics": {"solid_principle": "DIP"}},
            ]
        },
        "vulnerabilities": [],
    }
    res = evaluate_quality_gate(model, QualityGateConfig(min_score=60.0, max_cycles=0))
    assert res.status == "FAIL"
    assert res.passed is False
    assert res.technical_debt_minutes == 75
