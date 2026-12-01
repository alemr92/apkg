"""PR / Snapshot diff summary and Quality Gate CLI helper."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path
from typing import Any

from apkg.scoring.quality_gate import QualityGateConfig, evaluate_quality_gate


def build_pr_diff_markdown(
    base_model: dict[str, Any],
    head_model: dict[str, Any],
    config: QualityGateConfig | None = None,
) -> tuple[str, bool]:
    """Compare base vs head models and return (markdown_report, gate_passed)."""
    base_score = float(
        ((base_model.get("architecture_analysis") or {}).get("score") or {}).get("overall") or 0.0
    )
    head_score = float(
        ((head_model.get("architecture_analysis") or {}).get("score") or {}).get("overall") or 0.0
    )
    score_delta = head_score - base_score

    base_cycles = int(
        ((base_model.get("architecture_analysis") or {}).get("graph") or {}).get("num_cycles") or 0
    )
    head_cycles = int(
        ((head_model.get("architecture_analysis") or {}).get("graph") or {}).get("num_cycles") or 0
    )
    cycle_delta = head_cycles - base_cycles

    gate = evaluate_quality_gate(head_model, config)
    badge = "✅ PASS" if gate.status == "PASS" else ("⚠️ WARN" if gate.status == "WARN" else "❌ FAIL")

    lines = [
        f"## APKG Architecture PR Report · {badge}",
        "",
        "| Métrica | Base | Actual | Delta |",
        "| --- | --- | --- | --- |",
        f"| Architecture Score | {base_score:.1f} | {head_score:.1f} | {score_delta:+.1f} |",
        f"| Dependency Cycles | {base_cycles} | {head_cycles} | {cycle_delta:+d} |",
        f"| Deuda técnica est. | — | {gate.technical_debt_minutes} min | — |",
        "",
        "### Quality Gate Checks",
        "",
    ]
    for check in gate.checks:
        icon = "✅" if check.passed else "❌"
        lines.append(f"- {icon} **{check.label}**: `{check.actual}` (umbral `{check.threshold}`)")

    return "\n".join(lines) + "\n", gate.passed


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(description="APKG Quality Gate & PR Diff CLI")
    parser.add_argument("head_model", help="Path to head model.json")
    parser.add_argument("--base", help="Optional path to base model.json for PR diff")
    parser.add_argument("--min-score", type=float, default=60.0)
    parser.add_argument("--max-cycles", type=int, default=0)
    args = parser.parse_args(argv)

    head = json.loads(Path(args.head_model).read_text(encoding="utf-8"))
    cfg = QualityGateConfig(min_score=args.min_score, max_cycles=args.max_cycles)

    if args.base:
        base = json.loads(Path(args.base).read_text(encoding="utf-8"))
        md, passed = build_pr_diff_markdown(base, head, cfg)
        print(md)
        return 0 if passed else 1

    gate = evaluate_quality_gate(head, cfg)
    print(json.dumps(gate.to_dict(), indent=2))
    return 0 if gate.passed else 1


if __name__ == "__main__":  # pragma: no cover
    sys.exit(main())
