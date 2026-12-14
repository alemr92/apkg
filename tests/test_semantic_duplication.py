"""Semantic duplication (AN-12): renamed clones the textual mode misses."""
from __future__ import annotations

from pathlib import Path

from apkg.analysis.cpd_detector import detect_duplication
from apkg.exporters.findings import collect_model_findings

_ALPHA = """
public class Alpha {
    public int calculateTotal(int firstValue, int secondValue) {
        int runningTotal = firstValue + secondValue;
        int adjustedTotal = runningTotal * 2;
        if (adjustedTotal > 100) {
            return 100;
        }
        String label = "alpha-result";
        return adjustedTotal;
    }
}
"""

# Same structure, different identifier names and literals.
_BETA = """
public class Beta {
    public int computeSum(int inputA, int inputB) {
        int accumulated = inputA + inputB;
        int scaled = accumulated * 5;
        if (scaled > 900) {
            return 900;
        }
        String caption = "beta-output";
        return scaled;
    }
}
"""


def _write_pair(tmp_path: Path) -> None:
    (tmp_path / "Alpha.java").write_text(_ALPHA, encoding="utf-8")
    (tmp_path / "Beta.java").write_text(_BETA, encoding="utf-8")


def test_textual_mode_misses_the_renamed_clone(tmp_path: Path) -> None:
    _write_pair(tmp_path)

    report = detect_duplication(tmp_path, min_lines=6)

    assert report["mode"] == "textual"
    assert report["blocks"] == []


def test_semantic_mode_finds_the_renamed_clone(tmp_path: Path) -> None:
    _write_pair(tmp_path)

    report = detect_duplication(tmp_path, mode="semantic", min_tokens=40)

    assert report["mode"] == "semantic"
    assert report["blocks"], "renamed clone must be detected semantically"
    first = report["blocks"][0]
    assert first["mode"] == "semantic"
    assert first["file_a"] == "Alpha.java"
    assert first["file_b"] == "Beta.java"
    assert first["token_count"] == 40
    assert report["duplication_pct"] > 0.0


def test_semantic_window_is_configurable(tmp_path: Path) -> None:
    _write_pair(tmp_path)

    # A window larger than the whole token stream finds nothing.
    report = detect_duplication(tmp_path, mode="semantic", min_tokens=10_000)
    assert report["blocks"] == []


def test_semantic_blocks_reach_findings_with_their_own_rule(tmp_path: Path) -> None:
    _write_pair(tmp_path)
    report = detect_duplication(tmp_path, mode="semantic", min_tokens=40)

    model = {"duplication_analysis": report, "entities": {}}
    findings = collect_model_findings(model)
    semantic = [f for f in findings if f["rule_id"] == "semantic_duplication"]
    assert semantic, "semantic clones must surface in the unified collector"
    assert semantic[0]["source"] == "duplication"
    assert "Beta.java" in semantic[0]["entity"]


def test_textual_blocks_keep_the_historical_rule(tmp_path: Path) -> None:
    body = "\n".join(
        [
            "public int calculate(int a, int b) {",
            "  int sum = a + b;",
            "  int doubled = sum * 2;",
            "  if (doubled > 100) {",
            "    return 100;",
            "  }",
            "  return doubled;",
            "}",
        ]
    )
    (tmp_path / "Alpha.java").write_text(f"public class Alpha {{\n{body}\n}}\n", encoding="utf-8")
    (tmp_path / "Beta.java").write_text(f"public class Beta {{\n{body}\n}}\n", encoding="utf-8")

    report = detect_duplication(tmp_path, min_lines=6)
    findings = collect_model_findings({"duplication_analysis": report, "entities": {}})
    textual = [f for f in findings if f["rule_id"] == "duplication"]
    assert textual
    assert all(f["confidence"] == "high" for f in textual)


def test_unknown_mode_is_rejected(tmp_path: Path) -> None:
    try:
        detect_duplication(tmp_path, mode="tokens")
    except ValueError as exc:
        assert "tokens" in str(exc)
    else:  # pragma: no cover - failure path
        raise AssertionError("unknown mode must raise ValueError")
