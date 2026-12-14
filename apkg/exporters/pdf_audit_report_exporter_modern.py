"""
PDF Audit Report Exporter - Modern HTML-to-PDF via Playwright

Generates a detailed 10-page software architecture audit, technical debt, and risk analysis report.
"""
from __future__ import annotations

import json
from typing import Any
from apkg.exporters.pdf_playwright_exporter import (
    render_html_to_pdf,
    sanitize_for_html,
    wrap_report_html,
)
from apkg.exporters.summary_json_exporter import SummaryJSONExporter
from apkg import __version__ as APKG_VERSION


class ModernPDFAuditReportExporter:
    """Exports structured 10-page quality audits and code smell mitigations using Playwright."""

    def export(self, model: dict[str, Any]) -> bytes:
        """Generate PDF audit report from model using Playwright."""
        summary = json.loads(SummaryJSONExporter().export(model))
        safe_model = sanitize_for_html(model)
        safe_summary = sanitize_for_html(summary)
        html_content = self._build_html(safe_model, safe_summary)
        wrapped_html = wrap_report_html(
            f"Auditoría Arquitectónica - {safe_summary.get('overview', {}).get('project_name', 'APKG Project')}",
            html_content,
        )
        return render_html_to_pdf(wrapped_html)

    def _build_html(self, model: dict[str, Any], summary: dict[str, Any]) -> str:
        overview = summary.get("overview", {})
        project_name = overview.get("project_name", "APKG Project")
        version = APKG_VERSION
        generated_at = summary.get("traceability", {}).get("generated_at", "N/A")
        
        architecture = summary.get("architecture", {})
        score = architecture.get("score", {}) or {}
        # PDF27 P0 (honest defaults): a missing score is "Sin datos", never
        # an invented 82/B/"ADECUADO". Downstream slots render "—".
        _raw_overall = score.get("overall")
        try:
            overall_score = round(float(_raw_overall)) if _raw_overall is not None else None
        except (TypeError, ValueError):
            overall_score = None
        overall_grade = score.get("grade") or "—"
        health_status = score.get("health_status") or "Sin datos"
        score_display = f"{overall_score}/100" if overall_score is not None else "—"

        # PDF27-02: real trend vs baseline when the export route attached
        # one (WS-06 compare). Absent baseline → declared, never invented.
        _raw_trend = model.get("_baseline_trend") if isinstance(model, dict) else None
        trend_score = _raw_trend.get("score") if isinstance(_raw_trend, dict) else None
        if isinstance(trend_score, dict):
            try:
                _delta = float(trend_score.get("delta") or 0)
            except (TypeError, ValueError):
                _delta = 0.0
            _sign = "+" if _delta > 0 else ""
            trend_line = (
                f"Tendencia vs baseline: score {_sign}{_delta} "
                f"({trend_score.get('to')}) desde {trend_score.get('from')}."
            )
        else:
            trend_line = "Sin baseline configurado: no hay tendencia que mostrar."

        # PDF27-02: risk×effort matrix over the same real bands the
        # ReportLab audit uses (impact/estimated_effort derived by the
        # summary from layer violations, heavy classes, instability).
        # No signal → declared absence, never an invented quadrant.
        _engine = architecture.get("insight_engine") or {}
        _recs = [r for r in (_engine.get("recommendations") or []) if isinstance(r, dict)]
        _rules = [r for r in (_engine.get("antipattern_rules") or []) if isinstance(r, dict)]

        def _band(value: object) -> str:
            text = str(value or "").strip().lower()
            if any(k in text for k in ("cr\u00edtica", "alta", "alto")):
                return "alto"
            if "medio" in text or "media" in text:
                return "medio"
            return ""

        def _effort(value: object) -> str:
            import re as _re

            nums = [int(n) for n in _re.findall(r"\d+", str(value or ""))]
            if not nums:
                return ""
            return "alto" if max(nums) > 6 else "bajo"

        _quads: dict[tuple[str, str], list[str]] = {
            ("alto", "bajo"): [],
            ("alto", "alto"): [],
            ("medio", "bajo"): [],
            ("medio", "alto"): [],
        }
        for _rec in _recs:
            _rb = _band(_rec.get("impact")) or _band(_rec.get("priority"))
            _eb = _effort(_rec.get("estimated_effort"))
            _label = str(_rec.get("subject") or _rec.get("topic") or "").strip()
            if _rb in ("alto", "medio") and _eb and _label:
                _quads[(_rb, _eb)].append(_label)
        for _rule in _rules:
            _rb = _band(_rule.get("severity"))
            _eb = _effort(_rule.get("estimated_effort"))
            _label = str(_rule.get("instance") or _rule.get("pattern") or "").strip()
            if _rb in ("alto", "medio") and _eb and _label:
                _quads[(_rb, _eb)].append(_label)

        if any(_quads.values()):
            _quad_rows = "".join(
                f'<tr><td class="p-3 text-xs">{_title}</td>'
                f'<td class="p-3 text-xs">{"; ".join(_items) if _items else "\u2014"}</td></tr>'
                for (_title, _items) in (
                    ("Riesgo alto \u00b7 esfuerzo bajo (hacer primero)", _quads[("alto", "bajo")]),
                    ("Riesgo alto \u00b7 esfuerzo alto (planificar)", _quads[("alto", "alto")]),
                    ("Riesgo medio \u00b7 esfuerzo bajo (oportunidades)", _quads[("medio", "bajo")]),
                    ("Riesgo medio \u00b7 esfuerzo alto (vigilar)", _quads[("medio", "alto")]),
                )
            )
            matrix_html = f"""
                <h3 class="text-xl font-bold text-slate-800 mt-8">Matriz riesgo&times;esfuerzo</h3>
                <table class="w-full text-left border-collapse border border-slate-200 mt-3 rounded-lg overflow-hidden shadow-sm">
                    <tbody class="divide-y divide-slate-100">{_quad_rows}</tbody>
                </table>
                <p class="text-xs text-slate-500 mt-3">Derivaci\u00f3n: impacto y banda de esfuerzo provienen de las recomendaciones del an\u00e1lisis (violaciones de capa, clases pesadas e inestabilidad); el esfuerzo se agrupa en bajo (&le;6 h) y alto (&gt;6 h) sin estimaciones adicionales.</p>
            """
        else:
            matrix_html = """
                <h3 class="text-xl font-bold text-slate-800 mt-8">Matriz riesgo&times;esfuerzo</h3>
                <p class="text-sm text-slate-500 mt-2">Sin datos: no hay an\u00e1lisis enriquecido para priorizar.</p>
            """

        risks = summary.get("risks", [])
        next_steps = summary.get("next_steps", [])
        
        insights_data = architecture.get("insights_new", {})
        if isinstance(insights_data, dict) and "all" in insights_data:
            insights = insights_data.get("all", [])
        elif isinstance(insights_data, list):
            insights = insights_data
        else:
            insights = architecture.get("insights", [])

        # Fetch component diagram dynamically
        from apkg.exporters.mermaid_exporter import _component_diagram
        comp_lines = _component_diagram(model)
        comp_mermaid = "\n".join(comp_lines[3:-2])

        # Page 1: Cover Page
        cover = f"""
        <div class="page-break flex flex-col justify-between min-h-[920px] p-12 bg-gradient-to-br from-purple-950 via-slate-900 to-rose-950 text-white">
            <div class="flex items-center justify-between border-b border-purple-500/30 pb-6">
                <div class="text-xl font-bold tracking-wider">APKG PLATFORM GOVERNANCE</div>
                <div class="text-xs bg-purple-500/20 px-3 py-1 rounded border border-purple-500/30">v{version}</div>
            </div>
            
            <div class="my-auto py-12">
                <span class="text-xs font-bold uppercase tracking-widest text-purple-400 bg-purple-500/10 px-3 py-1 rounded">INFORME GLOBAL DE AUDITORÍA</span>
                <h1 class="text-5xl font-black mt-4 leading-tight tracking-tight">{project_name}</h1>
                <h2 class="text-xl font-light text-slate-300 mt-2">Auditoría Arquitectónica, Gestión de Deuda Técnica y Análisis de Riesgos Estructurales</h2>
                <div class="w-20 h-1 bg-gradient-to-r from-purple-500 to-rose-500 mt-6 rounded"></div>
            </div>

            <div class="bg-white bg-opacity-5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm max-w-md my-6">
                <div class="grid grid-cols-2 gap-6 text-center">
                    <div class="border-r border-white/10">
                        <div class="text-4xl font-black text-rose-400">{score_display}</div>
                        <div class="text-[10px] opacity-75 uppercase font-bold tracking-wider mt-1">Score de Calidad</div>
                    </div>
                    <div>
                        <div class="text-4xl font-black text-indigo-400">{overall_grade}</div>
                        <div class="text-[10px] opacity-75 uppercase font-bold tracking-wider mt-1">Grado de Salud</div>
                    </div>
                </div>
                <p class="text-xs text-slate-300 mt-4 text-center">{trend_line}</p>
            </div>
            
            <div class="grid grid-cols-2 gap-8 border-t border-slate-700/50 pt-8 text-xs text-slate-400">
                <div>
                    <p class="font-semibold text-slate-300 uppercase tracking-wider mb-2">Detalles del Informe</p>
                    <p>Fecha del análisis: <span class="text-white font-mono">{generated_at}</span></p>
                    <p>Estado de Salud: <span class="text-rose-400 font-bold">{health_status}</span></p>
                </div>
                <div class="text-right flex flex-col justify-end">
                    <p class="text-[10px] opacity-75">Generado por APKG - Automated Platform Governance Kit</p>
                    <p class="text-[9px] opacity-50 mt-1">© 2026 APKG Studio. Reservados todos los derechos.</p>
                </div>
            </div>
        </div>
        """

        # Page 2: Table of Contents
        toc = """
        <div class="page-break p-12">
            <h2 class="text-3xl font-black text-purple-900 mb-8 border-b pb-4">Índice del Documento</h2>
            <div class="toc-list mt-8 max-w-2xl">
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">1. Resumen Ejecutivo de Salud y KPIs</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">3</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">2. Análisis de Acoplamiento y Dependencias</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">4</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">3. Deuda Técnica y Smells Arquitectónicos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">5</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">4. Catálogo Detallado de Anomalías de Código</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">6</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">5. Matriz de Severidad de Riesgos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">7</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">6. Plan de Mitigación a Corto Plazo</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">8</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">7. Plan de Mitigación a Medio y Largo Plazo</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">9</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">8. Glosario Métrico y Anexos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">10</span>
                </div>
            </div>
        </div>
        """

        # Page 3: Executive Summary & Health KPIs
        page_summary = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">1. Resumen Ejecutivo de Salud y KPIs</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                    El proyecto <strong>{project_name}</strong> ha sido evaluado mediante técnicas avanzadas de análisis estático
                    y métricas de grafos. El indicador de salud actual es de **{health_status}** con una calificación global de
                    **{score_display}** (Grado **{overall_grade}**).
                </p>
                <p>
                    Este documento recopila las métricas estructurales clave, identifica acoplamientos indeseados y propone un roadmap
                    completo para la remediación de la deuda técnica. Mantener estas métricas en niveles óptimos garantiza
                    la velocidad de entrega y reduce el riesgo de regresiones.
                </p>
                
                <h3 class="text-xl font-bold text-slate-800 mt-6">Indicadores Clave de Rendimiento (KPIs)</h3>
                <div class="grid grid-cols-2 gap-4 mt-2">
                    <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Total Componentes</span>
                        <p class="text-2xl font-black text-slate-900 mt-1">{len(model.get("entities", {}).get("controllers", [])) + len(model.get("entities", {}).get("services", [])) + len(model.get("entities", {}).get("repositories", []))} clases analizadas</p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">REST Endpoints</span>
                        <p class="text-2xl font-black text-slate-900 mt-1">{len(model.get("endpoints", []))} rutas expuestas</p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">Métricas de Complejidad</span>
                        <p class="text-2xl font-black text-slate-900 mt-1">CC {model.get("summary", {}).get("avgComplexity", "—")} / método</p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50">
                        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400 font-bold">Total Smells</span>
                        <p class="text-2xl font-black text-rose-600 mt-1">{len(insights)} alertas activas</p>
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 4: Dependency Map & Coupling Analysis
        page_coupling = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">2. Análisis de Acoplamiento y Dependencias</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                    El acoplamiento mide la interdependencia entre las clases de la aplicación. Un acoplamiento eferente excesivo (clases que dependen de demasiados componentes) o aferente alto (clases de las que dependen demasiados componentes) incrementa la rigidez del código.
                </p>
                <p>
                    A continuación se presenta la topología de dependencias físicas del sistema detectada en el escaneo estático:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/50 p-2">
                {comp_mermaid}
                </div>
                <div class="p-4 rounded-xl border border-indigo-100 bg-indigo-50/20 text-xs">
                    <span class="font-bold text-indigo-950 block mb-1">Efecto Dominó en Cambios:</span>
                    Las clases centrales en este grafo representan cuellos de botella. Modificaciones en sus contratos forzarán
                    cambios en cascada por toda la aplicación, por lo que deben priorizarse para refactorizaciones de abstracción.
                </div>
            </div>
        </div>
        """

        # Page 5: Technical Debt & Architectural Smells
        page_debt = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">3. Deuda Técnica y Smells Arquitectónicos</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                    La deuda técnica arquitectónica representa decisiones de diseño subóptimas que aceleran el desarrollo inicial pero obstaculizan la evolución posterior. En este análisis se clasifican los smells en tres grupos principales:
                </p>
                <div class="space-y-4 mt-4">
                    <div class="p-4 rounded-xl border border-slate-200 bg-white">
                        <h4 class="font-bold text-slate-900 text-sm">1. Acoplamiento Cíclico e Inestabilidad</h4>
                        <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                            Ocurre cuando componentes o paquetes dependen entre sí de manera circular (A depende de B, y B de A). Esto destruye la modularidad e imposibilita compilar o desplegar piezas de manera aislada.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200 bg-white">
                        <h4 class="font-bold text-slate-900 text-sm">2. Violación de Reglas de Capas (Layer Violations)</h4>
                        <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                            Ocurre cuando componentes en capas de infraestructura o persistencia acceden a controladores, o cuando controladores acceden a base de datos omitiendo la lógica de servicios.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200 bg-white">
                        <h4 class="font-bold text-slate-900 text-sm">3. Acumulación Excesiva (Clases Dios / Métodos Largos)</h4>
                        <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                            Clases que acumulan cientos de líneas de código y decenas de métodos. Estos componentes se convierten en puntos únicos de fallo y hacen extremadamente difícil la escritura de pruebas unitarias robustas.
                        </p>
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 6: Detailed Code Anomalies Catalog
        insights_html = ""
        for ins in insights[:10]:
            cat = ins.get("category", "General").replace('_', ' ').title()
            priority = ins.get("priority", "MEDIUM").upper()
            desc = ins.get("description", "")
            
            badge_color = "bg-rose-100 text-rose-800" if priority in ["CRITICAL", "HIGH"] else "bg-amber-100 text-amber-800" if priority == "MEDIUM" else "bg-slate-100 text-slate-600"
            insights_html += f"""
            <div class="p-4 rounded-xl border border-slate-200 bg-white shadow-sm hover:border-purple-300 transition-all">
                <div class="flex items-center justify-between mb-2">
                    <span class="font-bold text-slate-900 text-xs">{cat}</span>
                    <span class="px-2 py-0.5 rounded text-[9px] font-mono font-bold {badge_color}">{priority}</span>
                </div>
                <p class="text-xs text-slate-600 leading-relaxed">{desc}</p>
            </div>
            """

        page_catalog = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">4. Catálogo Detallado de Anomalías</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <p>
                    La siguiente lista recoge los code smells específicos detectados en las clases del proyecto, ordenados por prioridad de impacto:
                </p>
                <div class="space-y-3 mt-4">
                    {insights_html or '<p class="text-slate-400 text-xs">No se detectaron code smells críticos.</p>'}
                </div>
            </div>
        </div>
        """

        # Page 7: Severity Risk Matrix
        risks_rows = ""
        for risk in risks[:10]:
            name = risk.get("name", "Riesgo")
            lvl = risk.get("level", "medium").upper()
            desc = risk.get("description", "Detalle del riesgo arquitectónico")
            
            color = "bg-rose-100 text-rose-800" if lvl in ["CRITICAL", "HIGH"] else "bg-amber-100 text-amber-800" if lvl == "MEDIUM" else "bg-slate-100 text-slate-600"
            risks_rows += f"""
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="font-bold text-slate-900 text-xs p-3">{name}</td>
                <td class="text-xs text-slate-600 leading-relaxed p-3">{desc}</td>
                <td class="p-3 text-center"><span class="px-2 py-0.5 rounded text-[10px] font-bold {color}">{lvl}</span></td>
            </tr>
            """

        page_risks = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">5. Matriz de Severidad de Riesgos</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <p>
                    Los riesgos arquitectónicos representan amenazas directas al rendimiento, escalabilidad o seguridad del sistema si no son mitigados en los próximos ciclos de desarrollo:
                </p>
                <table class="w-full text-left border-collapse border border-slate-200 mt-4 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <th class="p-3">Categoría de Riesgo</th>
                            <th class="p-3">Descripción / Impacto</th>
                            <th class="p-3 text-center">Severidad</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        {risks_rows or '<tr><td colspan="3" class="p-4 text-slate-400 text-center text-xs">No se detectaron riesgos activos.</td></tr>'}
                    </tbody>
                </table>
                {matrix_html}
            </div>
        </div>
        """

        # Page 8: Short-Term Remediation Plan (0-3 Months)
        page_remediation_short = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">6. Plan de Mitigación a Corto Plazo</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                    Se proponen las siguientes acciones inmediatas a implementar en los próximos 1 o 2 sprints para atajar los riesgos más urgentes:
                </p>
                <div class="space-y-6 mt-4">
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-purple-100 text-purple-800 flex-shrink-0 mt-0.5">1</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Refactorización de Clases Dios Críticas</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Divide las clases de servicio que superen las 400 líneas de código utilizando el principio de responsabilidad única (SRP). Extrae los métodos auxiliares a clases de soporte internas.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-purple-100 text-purple-800 flex-shrink-0 mt-0.5">2</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Remediación de Acoplamientos Cíclicos</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Identifica las referencias cruzadas entre servicios. Introduce interfaces intermedias o inyección basada en constructor para forzar un flujo unidireccional y romper las llamadas recursivas.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-purple-100 text-purple-800 flex-shrink-0 mt-0.5">3</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Limpieza de Métodos de Alta Complejidad</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Simplifica estructuras condicionales anidadas (if/else, switch) usando patrones como Estrategia o Polimorfismo, para reducir la complejidad ciclomática por debajo de 10.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 9: Mid-to-Long-Term Remediation Plan (3-12 Months)
        page_remediation_long = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">7. Plan de Mitigación a Medio y Largo Plazo</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                     Roadmap estratégico para consolidar la arquitectura de la aplicación en el mediano y largo plazo:
                </p>
                <div class="space-y-6 mt-4">
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-indigo-100 text-indigo-800 flex-shrink-0 mt-0.5">A</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Migración a Arquitectura Hexagonal (Puertos y Adaptadores)</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Aislar el núcleo del dominio de dependencias externas de infraestructura (bases de datos SQL, clientes HTTP, Kafka). Define puertos de salida y adaptadores de infraestructura correspondientes.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-indigo-100 text-indigo-800 flex-shrink-0 mt-0.5">B</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Desacoplamiento Basado en Eventos</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Sustituir llamadas síncronas entre microservicios o módulos de negocio por un bróker de eventos asíncrono (ej. Apache Kafka o RabbitMQ). Esto mitiga el acoplamiento eferente y promueve la resiliencia.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-indigo-100 text-indigo-800 flex-shrink-0 mt-0.5">C</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Automatización de Umbrales de Calidad (Quality Gates)</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Integrar APKG o linters equivalentes en la pipeline de CI/CD. Rechazar automáticamente Pull Requests que reduzcan el Score global por debajo de 80 o que introduzcan nuevas dependencias circulares.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 10: Metric Glossary & Reference
        page_glossary = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">8. Glosario Métrico y Anexos</h2>
            <div class="space-y-4 text-xs text-slate-700 leading-relaxed">
                <dl class="divide-y divide-slate-100">
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Acoplamiento Aferente (Fan-In)</dt>
                        <dd class="col-span-2 text-slate-600">Número de clases que dependen del componente analizado. Indica la responsabilidad del componente.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Acoplamiento Eferente (Fan-Out)</dt>
                        <dd class="col-span-2 text-slate-600">Número de clases externas de las que depende el componente. Valores altos indican inestabilidad y fragilidad ante cambios ajenos.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Complejidad Ciclomática</dt>
                        <dd class="col-span-2 text-slate-600">Medida de la cantidad de caminos lógicos independientes en un método. Cuanto mayor sea el número, mayor será el esfuerzo para probar y comprender el código.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Deuda Técnica (Technical Debt)</dt>
                        <dd class="col-span-2 text-slate-600">Esfuerzo necesario para reestructurar o refactorizar el código de manera que cumpla con los estándares de diseño ideales definidos para la plataforma.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Clase Dios (God Class)</dt>
                        <dd class="col-span-2 text-slate-600">Antipatrón de diseño donde una única clase acumula múltiples responsabilidades independientes, violando el Single Responsibility Principle.</dd>
                    </div>
                </dl>
                <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50 mt-6 text-[10px] text-slate-400">
                    *Nota: Esta auditoría es de naturaleza heurística y se basa en análisis estático automatizado. Se aconseja complementar los hallazgos con revisiones manuales periódicas del equipo de arquitectura.*
                </div>
            </div>
        </div>
        """

        return "".join([
            cover,
            toc,
            page_summary,
            page_coupling,
            page_debt,
            page_catalog,
            page_risks,
            page_remediation_short,
            page_remediation_long,
            page_glossary
        ])

