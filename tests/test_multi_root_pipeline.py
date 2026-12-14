"""Multi-root pipeline (PIPE-09): several scan roots, per-root exclusions."""
from __future__ import annotations

from pathlib import Path

from apkg.pipeline import Pipeline
from apkg.scanner import SourceRoot, scan_source_roots


def _java(root: Path, rel: str, class_name: str) -> Path:
    path = root / rel
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(
        f"package demo;\n\npublic class {class_name} {{\n    public void run() {{}}\n}}\n",
        encoding="utf-8",
    )
    return path


def test_scan_source_roots_merges_and_deduplicates(tmp_path: Path) -> None:
    root_a = tmp_path / "a"
    root_b = tmp_path / "b"
    _java(root_a, "src/One.java", "One")
    _java(root_b, "src/Two.java", "Two")
    _java(root_b, "src/skipped/Skip.java", "Skip")

    files, _ = scan_source_roots(
        [SourceRoot(root_a), SourceRoot(root_b, exclude=("skipped",))]
    )

    names = sorted(p.name for p in files)
    assert names == ["One.java", "Two.java"]


def test_multi_root_run_merges_classes_into_one_model(tmp_path: Path) -> None:
    root_a = tmp_path / "backend"
    root_b = tmp_path / "frontend-extra"
    _java(root_a, "src/main/java/demo/AlphaService.java", "AlphaService")
    _java(root_b, "src/main/java/demo/BetaService.java", "BetaService")
    _java(root_b, "src/main/java/demo/HiddenService.java", "HiddenService")

    pipeline = Pipeline(enable_cache=False, enable_git=False)
    result = pipeline.run(
        root_a,
        output_dir=tmp_path / "out",
        roots=[
            SourceRoot(root_a),
            SourceRoot(root_b, exclude=("HiddenService.java",)),
        ],
    )

    assert result["model"] is not None, result["errors"]
    classes = {c["name"] for c in result["model"]["universal"]["classes"]}
    assert {"AlphaService", "BetaService"} <= classes
    assert "HiddenService" not in classes

    roots_meta = result["model"]["metadata"]["roots"]
    assert len(roots_meta) == 2
    assert roots_meta[1]["exclude"] == ["HiddenService.java"]


def test_single_root_run_is_unchanged(tmp_path: Path) -> None:
    root = tmp_path / "solo"
    _java(root, "src/main/java/demo/SoloService.java", "SoloService")

    pipeline = Pipeline(enable_cache=False, enable_git=False)
    result = pipeline.run(root, output_dir=tmp_path / "out")

    assert result["model"] is not None
    classes = {c["name"] for c in result["model"]["universal"]["classes"]}
    assert classes == {"SoloService"}
    assert result["model"]["metadata"]["roots"] == [
        {"path": str(root), "exclude": []}
    ]
