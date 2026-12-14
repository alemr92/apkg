"""Test-metrics detector (AN-22): ratio + classes without a nearby test."""
from __future__ import annotations

from pathlib import Path

from apkg.analysis.quality_signals import attach_quality_signals
from apkg.analysis.test_metrics import detect_test_metrics
from apkg.exporters.findings import collect_model_findings


def _write(root: Path, rel: str, content: str) -> None:
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def _java_repo(tmp_path: Path) -> Path:
    _write(
        tmp_path,
        "src/main/java/demo/CartService.java",
        "package demo;\n\npublic class CartService {\n    public int total() { return 0; }\n}\n",
    )
    _write(
        tmp_path,
        "src/main/java/demo/Orphan.java",
        "package demo;\n\npublic class Orphan {\n}\n",
    )
    _write(
        tmp_path,
        "src/test/java/demo/CartServiceTest.java",
        "package demo;\n\nclass CartServiceTest {\n    void checks() { new CartService(); }\n}\n",
    )
    return tmp_path


def test_java_test_nearby_by_reference_and_stem(tmp_path):
    result = detect_test_metrics(_java_repo(tmp_path))

    assert result["available"] is True
    assert result["production_files"] == 2
    assert result["test_files"] == 1
    assert result["classes_total"] == 2
    assert result["classes_with_nearby_test"] == 1
    assert result["files_without_tests"] == 1
    assert result["test_ratio"] == round(1 / 3, 4)

    findings = result["findings"]
    assert len(findings) == 1
    assert findings[0]["symbol"] == "Orphan"
    assert findings[0]["kind"] == "no_nearby_test"
    assert findings[0]["file"].endswith("Orphan.java")
    assert findings[0]["line"] == 3
    assert "Orphan" in findings[0]["reason"]


def test_python_test_conventions(tmp_path):
    _write(
        tmp_path,
        "app/pricing.py",
        "class Pricing:\n    def total(self):\n        return 0\n\n\nclass Helper:\n    pass\n",
    )
    _write(tmp_path, "tests/test_pricing.py", "from app.pricing import Pricing\n\n\ndef test_total():\n    assert Pricing().total() == 0\n")
    _write(tmp_path, "app/legacy.py", "class Legacy:\n    pass\n")

    result = detect_test_metrics(tmp_path)

    assert result["classes_total"] == 3
    assert result["classes_with_nearby_test"] == 1
    symbols = {f["symbol"] for f in result["findings"]}
    assert symbols == {"Helper", "Legacy"}
    # pricing.py has one covered class (Pricing), so only legacy.py counts
    # as a file without any nearby test; Helper is flagged per-class above.
    assert result["files_without_tests"] == 1


def test_typescript_spec_files(tmp_path):
    _write(tmp_path, "src/cart.ts", "export class Cart {\n  total() { return 0; }\n}\n")
    _write(tmp_path, "src/cart.test.ts", "import { Cart } from './cart';\n\nit('totals', () => { new Cart(); });\n")
    _write(tmp_path, "src/lonely.ts", "export function lonely() { return 1; }\n")

    result = detect_test_metrics(tmp_path)

    assert result["test_files"] == 1
    assert result["classes_with_nearby_test"] == 1
    assert [f["symbol"] for f in result["findings"]] == ["lonely"]


def test_no_tests_at_all_is_an_honest_signal_not_a_skip(tmp_path):
    _write(tmp_path, "src/main/java/demo/Solo.java", "package demo;\n\npublic class Solo {}\n")

    result = detect_test_metrics(tmp_path)

    assert result["available"] is True
    assert result["test_files"] == 0
    assert result["test_ratio"] == 0.0
    assert len(result["findings"]) == 1
    assert "0 test file(s)" in result["findings"][0]["reason"]


def test_empty_repo_is_available_with_zeros(tmp_path):
    result = detect_test_metrics(tmp_path)

    assert result["available"] is True
    assert result["files_scanned"] == 0
    assert result["findings"] == []
    assert result["test_ratio"] == 0.0


def test_attached_via_quality_signals_and_collected_as_findings(tmp_path):
    _java_repo(tmp_path)
    model: dict = {
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": []},
        "universal": {"classes": []},
    }

    status = attach_quality_signals(model, tmp_path, enable_git_cochange=False)

    assert status["test_metrics"]["available"] is True
    assert status["test_metrics"]["count"] == 1
    assert model["test_metrics_analysis"]["test_files"] == 1

    findings = collect_model_findings(model)
    mine = [f for f in findings if f["source"] == "test_metrics"]
    assert len(mine) == 1
    assert mine[0]["rule_id"] == "no_nearby_test"
    assert mine[0]["entity"] == "Orphan"
    assert mine[0]["finding_id"]
