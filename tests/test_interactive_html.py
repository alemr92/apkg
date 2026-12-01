from __future__ import annotations

from apkg.exporters.interactive_html_exporter import InteractiveHTMLExporter


def test_interactive_html_exporter_renders_filterable_report():
    model = {
        "project_name": "DemoApp",
        "architecture_analysis": {"score": {"overall": 88, "grade": "A"}},
        "entities": {
            "services": [{"name": "OrderService", "package": "com.acme.order", "dependencies": ["Repo"]}]
        },
        "smell_analysis": {
            "smells": [{"severity": "high", "type": "solid:srp", "entity": "OrderService", "description": "Too big"}]
        },
    }
    html = InteractiveHTMLExporter().export(model)
    assert "DemoApp" in html
    assert "OrderService" in html
    assert "solid:srp" in html
    assert "theme-toggle" in html
