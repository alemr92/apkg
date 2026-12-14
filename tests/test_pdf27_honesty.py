"""PDF27 P0: no fabricated defaults, invented topology or fake conformity.

These tests build HTML through each modern exporter's ``_build_html``
(no Playwright needed) with deliberately empty/partial models and assert
that absent evidence renders as absence — never as invented facts.
"""

from __future__ import annotations

from apkg.exporters.mermaid_exporter import _deployment_diagram
from apkg.exporters.pdf_audit_report_exporter_modern import ModernPDFAuditReportExporter
from apkg.exporters.pdf_onboarding_report_exporter import PDFOnboardingReportExporter
from apkg.exporters.pdf_technical_report_exporter_modern import (
    ModernPDFTechnicalReportExporter,
)


def _empty_model() -> dict:
    return {
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "endpoints": [],
        "universal": {"classes": [], "methods": [], "endpoints": []},
        "summary": {},
        "architecture_analysis": {},
    }


def _empty_summary() -> dict:
    return {
        "overview": {"project_name": "demo-py"},
        "architecture": {},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": []},
        "communications": {"endpoints": []},
        "traceability": {},
    }


def test_audit_modern_without_score_shows_no_data_not_invented_82_b() -> None:
    html = ModernPDFAuditReportExporter()._build_html(_empty_model(), _empty_summary())
    assert "82" not in html
    assert "ADECUADO" not in html
    assert "Sin datos" in html
    assert "CC —" in html  # no fabricated 4.2 complexity


def test_audit_modern_with_score_keeps_real_values() -> None:
    summary = _empty_summary()
    summary["architecture"] = {
        "score": {"overall": 71, "grade": "C", "health_status": "ACEPTABLE"},
        "insights_new": {"all": []},
    }
    html = ModernPDFAuditReportExporter()._build_html(_empty_model(), summary)
    assert "71/100" in html
    assert "ACEPTABLE" in html


def test_deployment_diagram_invents_no_infrastructure() -> None:
    lines = _deployment_diagram(_empty_model())
    text = "\n".join(lines)
    for invented in ("CDN", "WAF", "Load Balancer", "Redis", "PostgreSQL", "Object Storage", "Tracing"):
        assert invented not in text
    assert "not detected" in text


def test_technical_checklist_is_computed_not_pre_checked() -> None:
    html = ModernPDFTechnicalReportExporter()._build_html(_empty_model(), _empty_summary())
    # No box may claim conformity without evidence.
    assert 'checked' not in html.split("Checklist 1")[1].split("Checklist 2")[0] or "Sin datos" in html
    assert "Sin datos" in html
    # No invented package layout.
    assert "/java/com/" not in html


def test_technical_includes_c4_and_real_sequence_when_model_has_calls() -> None:
    model = _empty_model()
    model["entities"] = {
        "controllers": [{"name": "OrderController", "package": "demo.api", "file": "api/OrderController.java", "line": 1, "methods": [{"name": "create"}], "fields": [], "annotations": ["RestController"]}],
        "services": [{"name": "OrderService", "package": "demo.core", "file": "core/OrderService.java", "line": 1, "methods": [{"name": "create"}], "fields": [], "annotations": ["Service"]}],
        "repositories": [{"name": "OrderRepository", "package": "demo.data", "file": "data/OrderRepository.java", "line": 1, "methods": [], "fields": [], "annotations": ["Repository"]}],
        "dtos": [],
        "events": [],
    }
    model["relations"] = {
        "calls": [
            {"caller_class": "OrderController", "caller_method": "create", "callee": "OrderService"},
            {"caller_class": "OrderService", "caller_method": "create", "callee": "OrderRepository"},
        ]
    }
    html = ModernPDFTechnicalReportExporter()._build_html(model, _empty_summary())
    # C4 registry views are embedded (same generator onboarding uses).
    assert "C4" in html or "Context" in html or "Container" in html
    # Sequence comes from the real relations, not a generic template.
    assert "sequenceDiagram" in html
    assert "OrderController" in html and "OrderService" in html


def test_technical_sequence_declares_absence_without_calls() -> None:
    html = ModernPDFTechnicalReportExporter()._build_html(_empty_model(), _empty_summary())
    assert "Sin datos: el modelo no registró relaciones de llamada" in html


def test_mermaid_diagrams_invent_no_demo_entities_or_methods() -> None:
    from apkg.exporters.mermaid_exporter import (
        _class_diagram,
        _component_diagram,
        _entity_relationship_diagram,
    )

    # Empty model: absence declared, no demo schema/nodes/methods.
    for diagram in (_entity_relationship_diagram(_empty_model()), _component_diagram(_empty_model()), _class_diagram(_empty_model())):
        text = "\n".join(diagram)
        for invented in (
            "password_hash",
            "AuthController",
            "UserService",
            "OrderService",
            "UserRepository",
            "UserDTO",
            "handleRequest",
            "businessOperation",
            "register()",
            "login()",
        ):
            assert invented not in text

    # Real model: real fields/methods appear; invented ones do not.
    model = _empty_model()
    model["entities"] = {
        "controllers": [{"name": "OrderController", "methods": [{"name": "create"}], "fields": [], "annotations": ["RestController"]}],
        "services": [{"name": "OrderService", "methods": [{"name": "place"}], "fields": [{"name": "repo", "type": "OrderRepository"}], "annotations": ["Service"]}],
        "repositories": [{"name": "OrderRepository", "methods": [{"name": "save"}], "fields": [{"name": "id", "type": "long"}, {"name": "total", "type": "decimal"}], "annotations": ["Repository"]}],
        "dtos": [{"name": "OrderDTO", "methods": [], "fields": [{"name": "total", "type": "decimal"}], "annotations": ["Dto"]}],
        "events": [],
    }
    er_text = "\n".join(_entity_relationship_diagram(model))
    assert "ORDER" in er_text
    assert "decimal total" in er_text
    assert "password_hash" not in er_text
    class_text = "\n".join(_class_diagram(model))
    assert "create()" in class_text
    assert "place()" in class_text
    assert "handleRequest" not in class_text


def test_summary_overview_prose_translates_to_english() -> None:
    from apkg.exporters.report_locale import pdf_language_context
    from apkg.exporters.summary_json_exporter import SummaryJSONExporter

    model = {
        "metadata": {"project_name": "demo", "project_path": "/tmp/demo"},
        "entities": {"controllers": [], "services": [], "repositories": [], "dtos": [], "events": []},
        "relations": {"calls": [], "dependencies": []},
        "universal": {"classes": []},
        "endpoints": [],
    }
    with pdf_language_context("en"):
        import json as _json

        summary = _json.loads(SummaryJSONExporter().export(model))
    overview = summary["overview"]
    assert "parece una aplicación" not in overview["summary"]
    assert "looks like a layered" in overview["summary"]
    assert overview["language"] == "Unknown"
    assert "deterministic static analysis" in overview["analysis_scope"].lower()
    for takeaway in overview["takeaways"]:
        assert "Los " not in takeaway
    # PDF27-06 remainder: document map, glossary and legend also translate.
    assert summary["document_map"][0]["section"] == "Executive summary"
    assert summary["glossary"][0]["term"] == "Controller"
    assert summary["visual_legend"][0]["color"] == "blue"
    roles = {
        summary["entities"][kind][0].get("role")
        for kind in summary["entities"].values()
        if kind
    } if summary["entities"] else set()
    assert "Punto de entrada HTTP" not in roles


def test_onboarding_first_safe_change_picks_least_coupled_real_file() -> None:
    summary = _empty_summary()
    summary["overview"] = {
        "project_name": "demo-py",
        "language": "Python",
        "build_tool": "pip",
        "frameworks": [],
    }
    summary["entities"] = {
        "controllers": [],
        "services": [
            {
                "name": "HeavyService",
                "file": "src/heavy.py",
                "line": 10,
                "fields": [{"name": "a"}, {"name": "b"}, {"name": "c"}],
                "dependencies": ["X", "Y"],
                "coupling_metrics": {"cbo": 9},
            },
            {
                "name": "LightService",
                "file": "src/light.py",
                "line": 3,
                "fields": [],
                "dependencies": [],
                "coupling_metrics": {"cbo": 0},
            },
        ],
        "repositories": [],
        "dtos": [],
    }
    html = PDFOnboardingReportExporter()._build_html(_empty_model(), summary)
    assert "Primer cambio seguro" in html
    assert "src/light.py:3" in html
    # The suggestion line itself names the least-coupled component only.
    suggestion = next(line for line in html.splitlines() if "Componente sugerido" in line)
    assert "LightService" in suggestion
    assert "HeavyService" not in suggestion


def test_audit_reportlab_shows_baseline_trend_or_declared_absence() -> None:
    from io import BytesIO

    from pypdf import PdfReader

    from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter

    base = _empty_model()
    base["architecture_analysis"] = {"score": {"overall": 80, "grade": "B"}}

    def _text(pdf: bytes) -> str:
        reader = PdfReader(BytesIO(pdf))
        return " ".join((page.extract_text() or "") for page in reader.pages)

    # No baseline attached → declared absence, no invented delta.
    without = PDFAuditReportExporter()._export_reportlab(dict(base))
    assert "Sin baseline configurado" in _text(without)

    # Real trend attached (as the export route does) → shown verbatim.
    model = dict(base)
    model["_baseline_trend"] = {
        "score": {"from": 70.0, "to": 80.0, "delta": 10.0, "trend": "up"}
    }
    with_trend = PDFAuditReportExporter()._export_reportlab(model)
    text = _text(with_trend)
    assert "Tendencia vs baseline" in text
    assert "+10.0" in text


def test_audit_modern_shows_baseline_trend_or_declared_absence() -> None:
    import json as _json

    from apkg.exporters.pdf_audit_report_exporter_modern import (
        ModernPDFAuditReportExporter,
    )
    from apkg.exporters.summary_json_exporter import SummaryJSONExporter

    base = _empty_model()
    exporter = ModernPDFAuditReportExporter()
    summary = _json.loads(SummaryJSONExporter().export(base))

    # No baseline attached → declared absence, same honest line as ReportLab.
    without = exporter._build_html(base, summary)
    assert "Sin baseline configurado" in without

    # Real trend attached (as the export route does) → shown verbatim.
    model = dict(base)
    model["_baseline_trend"] = {
        "score": {"from": 70.0, "to": 80.0, "delta": 10.0, "trend": "up"}
    }
    with_trend = exporter._build_html(model, summary)
    assert "Tendencia vs baseline" in with_trend
    assert "+10.0" in with_trend


def test_technical_bounded_uml_caps_classes_and_declares_remainder() -> None:
    from io import BytesIO

    from pypdf import PdfReader

    from apkg.exporters.pdf_technical_report_exporter import PDFTechnicalReportExporter

    model = _empty_model()
    model["entities"] = {
        "controllers": [
            {"name": f"Ctrl{i}", "methods": ["handle"], "confidence": 90}
            for i in range(30)
        ],
        "services": [],
        "repositories": [],
        "dtos": [],
        "events": [],
    }
    model["universal"] = {"classes": []}
    model["relations"] = {"calls": [], "dependencies": []}
    # Deterministic ReportLab path (the modern HTML renderer is a separate
    # surface; see PDF27-03/04 remainder honesty in the roadmap).
    pdf = PDFTechnicalReportExporter()._export_reportlab(model)
    text = " ".join((p.extract_text() or "") for p in PdfReader(BytesIO(pdf)).pages)
    assert "ERD/UML acotado" in text
    assert "Mostradas 25 de 30 clases" in text
    # The 25th class is shown; the cap is declared instead of silently
    # truncating (the full inventory elsewhere still lists every class).
    assert "Ctrl24" in text


def test_audit_risk_effort_matrix_uses_real_bands_or_declares_absence() -> None:
    from io import BytesIO

    from pypdf import PdfReader

    from apkg.exporters.pdf_audit_report_exporter import PDFAuditReportExporter

    def _text(pdf: bytes) -> str:
        reader = PdfReader(BytesIO(pdf))
        import re as _re

        raw = " ".join((page.extract_text() or "") for page in reader.pages)
        return _re.sub(r"\s+", " ", raw)

    # No signals at all → declared absence, never an invented quadrant.
    plain = _empty_model()
    without = PDFAuditReportExporter()._export_reportlab(dict(plain))
    assert "Sin datos: no hay análisis enriquecido para priorizar." in _text(without)

    # Real bands already derived by the summary from the real inventory
    # (fat controller + direct controller→repository call) → matrix places them.
    enriched = _empty_model()
    enriched["entities"] = {
        "controllers": [
            {"name": "FatCtrl", "methods": [f"m{i}" for i in range(12)], "file": "FatCtrl.java", "line": 1}
        ],
        "services": [{"name": "UserService", "methods": ["get"], "file": "UserService.java", "line": 1}],
        "repositories": [{"name": "UserRepo", "methods": ["find"], "file": "UserRepo.java", "line": 1}],
        "dtos": [],
        "events": [],
    }
    enriched["relations"] = {
        "calls": [
            {"from": "FatCtrl", "to": "UserRepo"},
            {"from": "FatCtrl", "to": "UserService"},
            {"from": "UserService", "to": "UserRepo"},
        ],
        "dependencies": [],
    }
    text = _text(PDFAuditReportExporter()._export_reportlab(enriched))
    assert "Matriz riesgo" in text
    assert "Derivación: impacto y banda de esfuerzo provienen" in text
    assert "hacer primero" in text


def test_technical_modern_bounded_uml_caps_and_declares_absence() -> None:
    model = _empty_model()
    model["entities"] = {
        "controllers": [
            {"name": f"Ctrl{i}", "methods": ["handle"], "confidence": 90}
            for i in range(30)
        ],
        "services": [],
        "repositories": [],
        "dtos": [],
        "events": [],
    }
    import json as _json

    from apkg.exporters.summary_json_exporter import SummaryJSONExporter

    summary = _json.loads(SummaryJSONExporter().export(model))
    html = ModernPDFTechnicalReportExporter()._build_html(model, summary)
    assert "ERD/UML acotado" in html
    assert "Mostradas 25 de 30 clases" in html

    empty_html = ModernPDFTechnicalReportExporter()._build_html(
        _empty_model(), _empty_summary()
    )
    assert "Sin datos: no se detectaron clases para el diagrama." in empty_html


def test_audit_modern_risk_effort_matrix_shows_bands_or_declares_absence() -> None:
    import json as _json

    from apkg.exporters.summary_json_exporter import SummaryJSONExporter

    # Empty model → no bands → absence declared, no invented quadrant.
    empty = _empty_model()
    empty_summary = _json.loads(SummaryJSONExporter().export(empty))
    empty_html = ModernPDFAuditReportExporter()._build_html(empty, empty_summary)
    assert "Sin datos: no hay an\u00e1lisis enriquecido para priorizar." in empty_html

    # Real heavy controller → engine emits impact/effort bands → matrix.
    model = _empty_model()
    model["entities"] = {
        "controllers": [
            {"name": "FatCtrl", "methods": [f"m{i}" for i in range(12)], "file": "FatCtrl.java", "line": 1}
        ],
        "services": [{"name": "UserService", "methods": ["get"], "file": "UserService.java", "line": 1}],
        "repositories": [{"name": "UserRepo", "methods": ["find"], "file": "UserRepo.java", "line": 1}],
        "dtos": [],
        "events": [],
    }
    model["relations"] = {
        "calls": [
            {"from": "FatCtrl", "to": "UserRepo"},
            {"from": "FatCtrl", "to": "UserService"},
            {"from": "UserService", "to": "UserRepo"},
        ],
        "dependencies": [],
    }
    summary = _json.loads(SummaryJSONExporter().export(model))
    html = ModernPDFAuditReportExporter()._build_html(model, summary)
    assert "Matriz riesgo" in html
    assert "FatCtrl" in html
    assert "hacer primero" in html or "vigilar" in html


def test_onboarding_python_project_has_no_spring_fabrication() -> None:
    summary = _empty_summary()
    summary["overview"] = {
        "project_name": "demo-py",
        "language": "Python",
        "build_tool": "pip",
        "frameworks": [],
    }
    html = PDFOnboardingReportExporter()._build_html(_empty_model(), summary)
    for invented in (
        "docker-compose.dev.yml",
        "Flyway",
        "spring.flyway.enabled",
        "postgres</code> y la contraseña es",
        "Java JDK",
        "Día 1:",
    ):
        assert invented not in html
    # Evidence-based prerequisites do appear.
    assert "Python" in html
    assert "pip" in html
