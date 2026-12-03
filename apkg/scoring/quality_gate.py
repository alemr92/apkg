"""Deterministic Quality Gate & Technical Debt evaluator for APKG."""

from __future__ import annotations

from dataclasses import dataclass, field
from typing import Any


_DEBT_MINUTES_BY_SEVERITY: dict[str, int] = {
    "critical": 60,
    "high": 30,
    "medium": 15,
    "low": 5,
    "info": 0,
}


@dataclass(frozen=True, slots=True)
class QualityGateConfig:
    min_score: float = 60.0
    max_critical_smells: int = 0
    max_cycles: int = 0
    max_solid_violations: int = 10
    max_critical_vulnerabilities: int = 0


@dataclass(frozen=True, slots=True)
class QualityGateCheck:
    id: str
    label: str
    actual: float | int
    threshold: float | int
    passed: bool


@dataclass(frozen=True, slots=True)
class QualityGateResult:
    status: str  # "PASS" | "WARN" | "FAIL"
    passed: bool
    technical_debt_minutes: int
    checks: list[QualityGateCheck] = field(default_factory=list)

    def to_dict(self) -> dict[str, Any]:
        return {
            "status": self.status,
            "passed": self.passed,
            "technical_debt_minutes": self.technical_debt_minutes,
            "technical_debt_hours": round(self.technical_debt_minutes / 60.0, 2),
            "checks": [
                {
                    "id": c.id,
                    "label": c.label,
                    "actual": c.actual,
                    "threshold": c.threshold,
                    "passed": c.passed,
                }
                for c in self.checks
            ],
        }


QUALITY_GATE_PROFILES: dict[str, QualityGateConfig] = {
    "default": QualityGateConfig(),
    "strict": QualityGateConfig(
        min_score=75.0,
        max_critical_smells=0,
        max_cycles=0,
        max_solid_violations=3,
        max_critical_vulnerabilities=0,
    ),
    "legacy": QualityGateConfig(
        min_score=40.0,
        max_critical_smells=5,
        max_cycles=5,
        max_solid_violations=30,
        max_critical_vulnerabilities=2,
    ),
}


def evaluate_quality_gate(
    model: dict[str, Any],
    config: QualityGateConfig | None = None,
    *,
    profile: str | None = None,
) -> QualityGateResult:
    if config is not None:
        cfg = config
    elif profile and profile in QUALITY_GATE_PROFILES:
        cfg = QUALITY_GATE_PROFILES[profile]
    else:
        cfg = QualityGateConfig()
    arch = model.get("architecture_analysis") or {}
    score_obj = arch.get("score") or (model.get("summary") or {}).get("archScore") or {}
    overall_score = float(score_obj.get("overall") or 0.0)

    smells = (model.get("smell_analysis") or {}).get("smells")
    if not isinstance(smells, list):
        smells = (arch.get("smells_new") or {}).get("detected") or []

    critical_smells = sum(
        1 for s in smells if isinstance(s, dict) and str(s.get("severity") or "").lower() == "critical"
    )
    solid_violations = sum(
        1
        for s in smells
        if isinstance(s, dict)
        and (
            str(s.get("type") or "").startswith("solid:")
            or bool((s.get("metrics") or {}).get("solid_principle"))
        )
    )

    graph = arch.get("graph") or (model.get("summary") or {}).get("graph") or {}
    cycles = int(graph.get("num_cycles") or graph.get("cycle_count") or 0)

    vulns = model.get("vulnerabilities") or []
    critical_vulns = sum(
        1 for v in vulns if isinstance(v, dict) and str(v.get("severity") or "").lower() == "critical"
    )

    debt_minutes = sum(
        _DEBT_MINUTES_BY_SEVERITY.get(str(s.get("severity") or "medium").lower(), 10)
        for s in smells
        if isinstance(s, dict)
    )

    checks = [
        QualityGateCheck("min_score", "Architecture Score", overall_score, cfg.min_score, overall_score >= cfg.min_score),
        QualityGateCheck("max_critical_smells", "Critical Smells", critical_smells, cfg.max_critical_smells, critical_smells <= cfg.max_critical_smells),
        QualityGateCheck("max_cycles", "Dependency Cycles", cycles, cfg.max_cycles, cycles <= cfg.max_cycles),
        QualityGateCheck("max_solid_violations", "SOLID Violations", solid_violations, cfg.max_solid_violations, solid_violations <= cfg.max_solid_violations),
        QualityGateCheck("max_critical_vulnerabilities", "Critical Vulnerabilities", critical_vulns, cfg.max_critical_vulnerabilities, critical_vulns <= cfg.max_critical_vulnerabilities),
    ]

    all_passed = all(c.passed for c in checks)
    hard_fail = not checks[0].passed or not checks[1].passed or not checks[4].passed
    status = "PASS" if all_passed else ("FAIL" if hard_fail else "WARN")

    return QualityGateResult(
        status=status,
        passed=all_passed,
        technical_debt_minutes=debt_minutes,
        checks=checks,
    )
