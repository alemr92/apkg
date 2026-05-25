from __future__ import annotations

from pathlib import Path

from apkg.pipeline import _inline_dashboard_assets


def test_inline_dashboard_assets_replaces_vite_asset_references(tmp_path: Path) -> None:
    documentation_dir = tmp_path / "documentation"
    assets_dir = documentation_dir / "assets"
    assets_dir.mkdir(parents=True)

    index_html = documentation_dir / "index.html"
    css_path = assets_dir / "index-abc.css"
    js_path = assets_dir / "index-def.js"

    index_html.write_text(
        """<!doctype html>
<html lang="es">
  <head>
    <meta charset="UTF-8" />
    <link rel="stylesheet" crossorigin href="./assets/index-abc.css">
    <script type="module" crossorigin src="./assets/index-def.js"></script>
  </head>
  <body>
    <div id="root"></div>
  </body>
</html>
""",
        encoding="utf-8",
    )
    css_path.write_text("body { color: #123456; }", encoding="utf-8")
    js_path.write_text("console.log('hello');", encoding="utf-8")

    html = _inline_dashboard_assets(index_html)

    assert "./assets/index-abc.css" not in html
    assert "./assets/index-def.js" not in html
    assert "<style>" in html
    assert "body { color: #123456; }" in html
    assert "<script type=\"module\">" in html
    assert "console.log('hello');" in html