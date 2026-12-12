"""Explicit entry points for dead-code detection (AN-13)."""

from __future__ import annotations

from pathlib import Path

from apkg.analysis.dead_code_detector import detect_dead_code
from apkg.analysis.entry_points import load_entry_points
from apkg.analysis.quality_signals import attach_quality_signals


def _model() -> dict:
    return {
        "entities": {
            "controllers": [{"name": "OrderController", "stereotype": "controller", "dependencies": ["OrderService"]}],
            "services": [
                {"name": "OrderService", "stereotype": "service", "package": "com.example.orders"},
                {"name": "BootstrapWorker", "stereotype": "service", "package": "com.example.bootstrap"},
                {"name": "OrphanHelper", "stereotype": "service", "file_path": "src/OrphanHelper.java"},
            ],
        },
        "architecture_analysis": {"graph": {"edges": [{"source": "OrderController", "target": "OrderService"}]}},
    }


def test_explicit_entry_points_are_never_dead_code():
    findings = detect_dead_code(_model(), entry_points=("com.example.bootstrap.*",))
    symbols = {f["symbol"] for f in findings}
    assert "BootstrapWorker" not in symbols
    assert "OrphanHelper" in symbols


def test_entry_point_patterns_match_qualified_simple_and_glob():
    findings = detect_dead_code(
        _model(),
        entry_points=("OrphanHelper", "com.example.orders.OrderService", "BootstrapWorker"),
    )
    assert findings == []


def test_load_entry_points_from_toml(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ENTRY_POINTS", raising=False)
    (tmp_path / "apkg.toml").write_text(
        '[tool.apkg.entry_points]\njava = ["com.example.bootstrap.*"]\npython = ["app.cli:main"]\n',
        encoding="utf-8",
    )

    patterns = load_entry_points(tmp_path)

    assert "com.example.bootstrap.*" in patterns
    assert "app.cli:main" in patterns


def test_load_entry_points_from_env(monkeypatch):
    monkeypatch.setenv("APKG_ENTRY_POINTS", "com.example.*, app.cli:main")

    patterns = load_entry_points("/nonexistent")

    assert patterns == ("com.example.*", "app.cli:main")


def test_broken_toml_degrades_to_heuristics(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ENTRY_POINTS", raising=False)
    (tmp_path / "apkg.toml").write_text("this is [not valid toml", encoding="utf-8")

    assert load_entry_points(tmp_path) == ()
    # And the detector still works on heuristics alone.
    findings = detect_dead_code(_model(), entry_points=load_entry_points(tmp_path))
    assert {f["symbol"] for f in findings} == {"OrphanHelper", "BootstrapWorker"}


def test_attach_quality_signals_records_entry_points(tmp_path: Path, monkeypatch):
    monkeypatch.delenv("APKG_ENTRY_POINTS", raising=False)
    (tmp_path / "apkg.toml").write_text('[tool.apkg]\nentry_points = ["com.example.bootstrap.*"]\n', encoding="utf-8")
    model = _model()

    status = attach_quality_signals(model, tmp_path)

    assert model["dead_code_analysis"]["entry_points"] == ["com.example.bootstrap.*"]
    assert status["dead_code"]["entry_points"] == 1
    symbols = {f["symbol"] for f in model["dead_code_analysis"]["findings"]}
    assert "BootstrapWorker" not in symbols
