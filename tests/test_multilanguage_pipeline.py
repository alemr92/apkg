"""Multi-language analysis per run (AN-01)."""

from __future__ import annotations

from pathlib import Path

from apkg.pipeline import Pipeline


def _mixed_repo(tmp_path: Path) -> Path:
    src = tmp_path / "src"
    src.mkdir()
    (src / "OrderService.java").write_text(
        "package demo;\n"
        "import org.springframework.stereotype.Service;\n"
        "@Service\n"
        "public class OrderService {\n"
        '  public String charge() { return "ok"; }\n'
        "}\n",
        encoding="utf-8",
    )
    (src / "billing.py").write_text(
        "class BillingService:\n" "    def charge(self):\n" "        return 'ok'\n",
        encoding="utf-8",
    )
    return tmp_path


def test_mixed_java_python_repo_produces_both_languages(tmp_path):
    result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(_mixed_repo(tmp_path))
    model = result["model"]
    assert model is not None, result["errors"]

    metadata = model.get("metadata") or {}
    assert "java" in metadata.get("languages_present", [])
    assert "python" in metadata.get("languages_present", [])

    universal_classes = (model.get("universal") or {}).get("classes") or []
    names = {c.get("name") for c in universal_classes if isinstance(c, dict)}
    assert "OrderService" in names
    assert "BillingService" in names


def test_monolingual_java_repo_unchanged(tmp_path):
    src = tmp_path / "src"
    src.mkdir()
    (src / "Demo.java").write_text(
        "package demo;\npublic class Demo {\n" "  public int add(int a, int b) { return a + b; }\n}\n",
        encoding="utf-8",
    )

    result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(tmp_path)
    model = result["model"]
    assert model is not None, result["errors"]
    assert model["metadata"]["languages_present"] == ["java"]
    assert model["metadata"]["primary_language"] == "java"


def test_mixed_repo_with_typescript(tmp_path):
    src = tmp_path / "src"
    src.mkdir()
    (src / "orders.ts").write_text(
        "export class OrderService {\n  charge(): string { return 'ok'; }\n}\n",
        encoding="utf-8",
    )
    (src / "billing.py").write_text(
        "class BillingService:\n    def charge(self):\n        return 'ok'\n",
        encoding="utf-8",
    )

    result = Pipeline(enable_cache=False, enable_git=False, enable_semgrep=False).run(tmp_path)
    model = result["model"]
    assert model is not None, result["errors"]
    present = model["metadata"]["languages_present"]
    assert "typescript" in present
    assert "python" in present
    names = {c.get("name") for c in (model.get("universal") or {}).get("classes") or [] if isinstance(c, dict)}
    assert "OrderService" in names
    assert "BillingService" in names
