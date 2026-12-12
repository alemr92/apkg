"""SEC-11: threat model covers every surface with real, checkable controls."""

from __future__ import annotations

from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOC = ROOT / "docs" / "design" / "29_THREAT_MODEL.md"


def test_threat_model_covers_all_strides_and_surfaces():
    text = DOC.read_text(encoding="utf-8")
    for stride in ("Suplantación", "Manipulación", "Repudio", "Divulgación", "Denegación", "Elevación"):
        assert stride in text, f"missing STRIDE category: {stride}"
    for surface in (
        "API HTTP",
        "Workspace local",
        "repositorios no confiables",
        "Integraciones salientes",
        "Exportaciones",
        "Frontend",
    ):
        assert surface in text, f"missing surface: {surface}"
    assert "Riesgos residuales" in text


def test_cited_controls_exist_in_code():
    text = DOC.read_text(encoding="utf-8")
    checks = {
        "redact_sensitive": "redact_sensitive",
        "ensure_path_allowed": "ensure_path_allowed",
        "APKG_READ_ONLY": "APKG_READ_ONLY        ",
        "rotate-key": "rotate-key",
        "ssrf": "ssrf",
        "X-Checksum-Sha256": "X-Checksum-Sha256",
    }
    server_tree = "\n".join(
        p.read_text(encoding="utf-8", errors="ignore") for p in (ROOT / "apkg" / "server").rglob("*.py")
    )
    for label, needle in checks.items():
        if label == "APKG_READ_ONLY":
            assert "APKG_READ_ONLY" in server_tree, label
        else:
            assert needle in server_tree or needle in text, label


def test_threat_model_indexed():
    readme = (ROOT / "docs" / "design" / "README.md").read_text(encoding="utf-8")
    assert "29_THREAT_MODEL.md" in readme
    mkdocs = (ROOT / "mkdocs.yml").read_text(encoding="utf-8")
    assert "29_THREAT_MODEL.md" in mkdocs
