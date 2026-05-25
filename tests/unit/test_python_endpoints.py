from __future__ import annotations

from pathlib import Path


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_pipeline_extracts_python_endpoints(tmp_path: Path) -> None:
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    _write(
        root / "users.py",
        """
class UsersController:
    @get("/users")
    def list(self):
        return []
""".lstrip(),
    )

    result = Pipeline().run(root)

    assert result["model"] is not None
    assert result["model"]["endpoints"]
    assert result["model"]["endpoints"][0]["method"] == "GET"
    assert result["model"]["endpoints"][0]["route"] == "/users"