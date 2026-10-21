from __future__ import annotations

from pathlib import Path


def _write(path: Path, content: str) -> None:
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(content, encoding="utf-8")


def test_pipeline_detects_events_and_exports_them(tmp_path: Path) -> None:
    from apkg.exporters import JSONExporter, MarkdownExporter
    from apkg.pipeline import Pipeline

    root = tmp_path / "repo"
    _write(
        root / "pom.xml",
        """<project>
  <dependencies>
    <dependency>
      <groupId>org.springframework.boot</groupId>
      <artifactId>spring-boot-starter-web</artifactId>
    </dependency>
  </dependencies>
</project>
""",
    )
    _write(
        root / "src" / "main" / "java" / "OrderCreatedEvent.java",
        """public class OrderCreatedEvent {
  public String getOrderId() { return "1"; }
}
""",
    )

    result = Pipeline().run(root)

    assert result["model"] is not None
    assert result["model"]["entities"]["events"]
    assert result["model"]["entities"]["events"][0]["name"] == "OrderCreatedEvent"

    exported_json = JSONExporter().export(result["model"])
    exported_markdown = MarkdownExporter().export(result["model"])

    assert '"events"' in exported_json
    assert "Events Found" in exported_markdown