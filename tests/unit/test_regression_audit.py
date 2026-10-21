from __future__ import annotations

import pytest
from pathlib import Path
from apkg.rules.architecture_doctor_v2 import ArchitectureDoctorV2
from apkg.architecture_views.base import ArchitectureView, ViewType, ViewNode, ViewEdge
from apkg.cache.file_hasher import FileHasher


def test_architecture_doctor_v2_dict_complexity_and_coupling():
    """Regression test: ArchitectureDoctorV2 must handle dictionary metrics without TypeError."""
    model = {
        "entities": {
            "controllers": [
                {
                    "name": "OrderController",
                    "complexity": {"total_complexity": 60, "cyclomatic": 15},
                    "coupling": {"coupling": 12, "fan_in": 5, "fan_out": 7},
                    "methods": [
                        {
                            "name": "checkout",
                            "complexity": {"total_complexity": 25, "cyclomatic": 16}
                        }
                    ]
                }
            ],
            "services": [],
            "repositories": []
        }
    }
    doctor = ArchitectureDoctorV2(model)
    findings = doctor.diagnose()
    assert len(findings) > 0
    titles = [f.title for f in findings]
    assert any("God Class" in t for t in titles)
    assert any("High Coupling" in t for t in titles)


def test_architecture_view_view_type_property():
    """Regression test: ArchitectureView must provide .view_type as alias to .type."""
    view = ArchitectureView(
        type=ViewType.LANDSCAPE,
        title="Landscape View",
        nodes=[],
        edges=[]
    )
    assert view.view_type == ViewType.LANDSCAPE
    assert view.type == ViewType.LANDSCAPE


def test_file_hasher_hash_file_alias(tmp_path: Path):
    """Regression test: FileHasher must support .hash_file as alias to compute_signature."""
    test_file = tmp_path / "sample.txt"
    test_file.write_text("hello apk audit", encoding="utf-8")
    hasher = FileHasher(tmp_path)
    sig = hasher.hash_file(test_file)
    assert sig.sha256 is not None
    assert len(sig.sha256) == 64
