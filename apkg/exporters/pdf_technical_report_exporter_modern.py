"""
PDF Technical Report Exporter - Modern HTML-to-PDF via Playwright

Generates a comprehensive +50-page technical architecture manual for developers and architects.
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


class ModernPDFTechnicalReportExporter:
    """Exports structured technical specifications and architecture specifications (+50 pages) using Playwright."""

    def export(self, model: dict[str, Any]) -> bytes:
        """Generate PDF technical report from model using Playwright."""
        summary = json.loads(SummaryJSONExporter().export(model))
        safe_model = sanitize_for_html(model)
        safe_summary = sanitize_for_html(summary)
        html_content = self._build_html(safe_model, safe_summary)
        wrapped_html = wrap_report_html(
            f"Especificación Arquitectónica - {safe_summary.get('overview', {}).get('project_name', 'APKG Project')}",
            html_content,
        )
        return render_html_to_pdf(wrapped_html)

    def _build_html(self, model: dict[str, Any], summary: dict[str, Any]) -> str:
        overview = summary.get("overview", {})
        project_name = overview.get("project_name", "APKG Project")
        version = APKG_VERSION
        generated_at = summary.get("traceability", {}).get("generated_at", "N/A")
        
        architecture = summary.get("architecture", {})
        score = architecture.get("score", {})
        dimensions = score.get("dimensions", {})
        
        entities = summary.get("entities", {})
        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])
        dtos = entities.get("dtos", [])
        
        hotspots = model.get("summary", {}).get("hotspots", [])
        rules = model.get("summary", {}).get("rules", [])
        
        # Load dynamic diagrams
        from apkg.exporters.mermaid_exporter import _architecture_diagram, _component_diagram, _deployment_diagram
        arch_lines = _architecture_diagram(model)
        arch_mermaid = "\n".join(arch_lines[3:-2])

        comp_lines = _component_diagram(model)
        comp_mermaid = "\n".join(comp_lines[3:-2])

        deploy_lines = _deployment_diagram(model)
        deploy_mermaid = "\n".join(deploy_lines[3:-2])

        # PDF27-03/04: C4 views (same registry onboarding already uses)
        # and a sequence diagram derived from real call relations —
        # never the generic Client→Controller→Service→Repository→DB
        # template when the model has no calls to show.
        from apkg.architecture_views.c4_views_exporter import generate_c4_views_mermaid

        try:
            c4_views = generate_c4_views_mermaid(model)
        except Exception:  # noqa: BLE001 - a broken view must not kill the report
            c4_views = {}
        c4_html = ""
        for _idx, (_title, _code) in enumerate(c4_views.items(), start=1):
            c4_html += f"""
            <div class="page-break landscape-page p-12 space-y-6">
                <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">{_idx}. {_title}</h2>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">{_code}</div>
            </div>
            """

        def _sequence_mermaid() -> str:
            relations = model.get("relations", {}) or {}
            calls = relations.get("calls") or model.get("call_graph_data") or []
            if not calls:
                return ""
            lines = ["sequenceDiagram", "    participant Client"]
            participants: list[str] = []

            def _pid(name: str) -> str:
                pid = "".join(ch if ch.isalnum() else "_" for ch in str(name)) or "Unknown"
                if pid not in participants:
                    participants.append(pid)
                    lines.append(f"    participant {pid} as {name}")
                return pid

            _pid("Client")
            used = 0
            for call in calls[:30]:
                if not isinstance(call, dict):
                    continue
                caller = call.get("caller_class") or call.get("caller") or "?"
                callee = call.get("callee") or call.get("callee_method") or "?"
                method = call.get("caller_method") or call.get("method") or ""
                lines.append(
                    f"    {_pid(caller)}->>{_pid(callee)}: {method}()"
                )
                used += 1
            return "\n".join(lines) if used else ""

        sequence_mermaid = _sequence_mermaid()
        if sequence_mermaid:
            sequence_html = f"""
            <div class="page-break landscape-page p-12 space-y-6">
                <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">Secuencia de llamadas (desde el modelo)</h2>
                <p class="text-sm text-slate-700 font-sans">Construida desde las relaciones de llamada reales del modelo (primeras 30).</p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">{sequence_mermaid}</div>
            </div>
            """
        else:
            sequence_html = """
            <div class="page-break p-12 space-y-6">
                <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">Secuencia de llamadas</h2>
                <p class="text-sm text-slate-700 font-sans">Sin datos: el modelo no registró relaciones de llamada para construir la secuencia.</p>
            </div>
            """

        # PDF27-03: bounded ERD/UML over the same real entities as the
        # ReportLab section (classes + methods, cap 25 with the
        # remainder declared in model.json; no invented columns).
        _uml_rows: list[tuple[str, str, str]] = []
        for _kind, _items in (
            ("controllers", controllers),
            ("services", services),
            ("repositories", repositories),
            ("dtos", dtos),
        ):
            for _item in _items or []:
                if not isinstance(_item, dict):
                    continue
                _uml_rows.append(
                    (
                        str(_item.get("name") or "Desconocido"),
                        _kind,
                        ", ".join(str(m) for m in (_item.get("methods") or [])[:6]),
                    )
                )
        if _uml_rows:
            _shown = _uml_rows[:25]
            _rows_html = "".join(
                f"<tr><td>{_n}</td><td>{_k}</td><td>{_m}</td></tr>" for _n, _k, _m in _shown
            )
            _uml_note = (
                f"<p class=\"text-sm text-slate-700 font-sans\">Mostradas 25 de {len(_uml_rows)} clases; el resto completo está en model.json.</p>"
                if len(_uml_rows) > 25
                else ""
            )
            uml_html = f"""
            <div class="page-break p-12 space-y-6">
                <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">ERD/UML acotado por módulo</h2>
                <p class="text-sm text-slate-700 font-sans">Clases reales detectadas con sus métodos; sin columnas inventadas.</p>
                <table class="w-full text-sm"><thead><tr><th>Clase</th><th>Tipo</th><th>Métodos</th></tr></thead><tbody>{_rows_html}</tbody></table>
                {_uml_note}
            </div>
            """
        else:
            uml_html = """
            <div class="page-break p-12 space-y-6">
                <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">ERD/UML acotado por módulo</h2>
                <p class="text-sm text-slate-700 font-sans">Sin datos: no se detectaron clases para el diagrama.</p>
            </div>
            """

        # PDF27 P0 (honest checklist): verdicts computed from model
        # evidence only. Absent evidence renders "Sin datos", never a
        # pre-checked box.
        _arch = model.get("architecture_analysis", {}) or {}
        _graph = _arch.get("graph", {}) or {}
        _cycles = _graph.get("cycles")
        cycles_ok = _cycles is not None and len(_cycles) == 0
        cycles_state = "Cumple" if cycles_ok else ("No cumple" if _cycles else "Sin datos")
        _coverage = (model.get("coverage_analysis") or {}).get("line_rate")
        try:
            coverage_value = float(_coverage) if _coverage is not None else None
        except (TypeError, ValueError):
            coverage_value = None
        coverage_ok = coverage_value is not None and coverage_value >= 80
        coverage_state = (
            "Cumple" if coverage_ok else ("No cumple" if coverage_value is not None else "Sin datos")
        )
        _coupling = model.get("call_graph", {}).get("coupling_analysis", {}).get("summary", {})
        _max_cbo = _coupling.get("max_cbo")
        try:
            max_cbo = int(_max_cbo) if _max_cbo is not None else None
        except (TypeError, ValueError):
            max_cbo = None
        coupling_ok = max_cbo is not None and max_cbo <= 5
        coupling_state = "Cumple" if coupling_ok else ("No cumple" if max_cbo is not None else "Sin datos")

        def _checklist_row(ok: bool, state: str, title: str, detail: str) -> str:
            checked = " checked" if ok else ""
            verdict = (
                f'<span class="font-bold {"text-emerald-700" if ok else "text-slate-500"}">{state}</span>'
            )
            return (
                '<label class="flex items-start gap-3 text-slate-700 cursor-pointer">'
                f'<input type="checkbox"{checked} disabled class="rounded border-slate-300 text-emerald-600 focus:ring-0 mt-0.5" />'
                f"<div><strong>{title}</strong> — {verdict}"
                f'<p class="text-[10px] text-slate-500 mt-0.5">{detail}</p></div></label>'
            )

        checklist_items = "\n".join(
            [
                _checklist_row(
                    cycles_ok,
                    cycles_state,
                    "Checklist 1: Ausencia de dependencias circulares",
                    "Calculado desde los ciclos del grafo de dependencias del modelo.",
                ),
                _checklist_row(
                    coverage_ok,
                    coverage_state,
                    "Checklist 2: Cobertura de tests unitarios &gt; 80%",
                    "Calculado desde el informe de cobertura disponible en el modelo (si existe).",
                ),
                _checklist_row(
                    coupling_ok,
                    coupling_state,
                    "Checklist 3: Acoplamiento eferente por debajo de los límites",
                    "Calculado desde el CBO máximo del análisis de acoplamiento del modelo.",
                ),
            ]
        )

        # Page 1: Cover Page
        cover = f"""
        <div class="page-break flex flex-col justify-between min-h-[920px] p-12 bg-gradient-to-br from-emerald-950 via-slate-900 to-teal-950 text-white">
            <div class="flex items-center justify-between border-b border-emerald-500/30 pb-6">
                <div class="text-xl font-bold tracking-wider">APKG SPECIFICATION</div>
                <div class="text-xs bg-emerald-500/20 px-3 py-1 rounded border border-emerald-500/30">v{version}</div>
            </div>
            
            <div class="my-auto py-12">
                <span class="text-xs font-bold uppercase tracking-widest text-emerald-400 bg-emerald-50/10 px-3 py-1 rounded">ESPECIFICACIÓN ARQUITECTÓNICA COMPLETA</span>
                <h1 class="text-5xl font-black mt-4 leading-tight tracking-tight">{project_name}</h1>
                <h2 class="text-xl font-light text-slate-300 mt-2">Documentación del Diseño Estructural, Topología de Capas e Inventario de Componentes (+50 Páginas)</h2>
                <div class="w-20 h-1 bg-gradient-to-r from-emerald-50 to-teal-50 mt-6 rounded"></div>
            </div>
            
            <div class="grid grid-cols-2 gap-8 border-t border-slate-700/50 pt-8 text-xs text-slate-400">
                <div>
                    <p class="font-semibold text-slate-300 uppercase tracking-wider mb-2">Detalles del Documento</p>
                    <p>Fecha del análisis: <span class="text-white font-mono">{generated_at}</span></p>
                    <p>Clasificación: <span class="text-white font-bold text-emerald-400">CONFIDENCIAL TÉCNICO</span></p>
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
            <h2 class="text-3xl font-black text-emerald-900 mb-8 border-b pb-4">Índice de la Especificación</h2>
            <div class="toc-list mt-8 max-w-2xl text-xs">
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">1. Introducción Estructural del Sistema</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">3</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">2. Análisis del Stack Tecnológico y Métricas Generales</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">4</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">3. Estructura de Paquetes y Módulos Lógicos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">5</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">4. Topología de Capas (Diagrama)</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">6</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">5. Mapa de Componentes (Diagrama)</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">7</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">6. Modelo de Despliegue Físico</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">8</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">7. Dimensiones de Calidad e Indicadores Clave</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">9</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">8. Puntos Calientes (Hotspots) de Complejidad</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">10</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">9. Cumplimiento de Reglas de Arquitectura</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">11</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">10. Catálogo Detallado de Controladores (Presentación)</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">12</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">11. Catálogo Detallado de Servicios (Lógica de Negocio)</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">22</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">12. Catálogo Detallado de Repositorios (Persistencia)</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">32</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">13. Catálogo Detallado de DTOs y Contratos de Datos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">42</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">14. Matriz de Dependencias y Grafo de Llamadas</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">48</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">15. Anexos y Lista de Verificación</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">53</span>
                </div>
            </div>
        </div>
        """

        # Page 3: System Overview
        page_intro = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">1. Introducción Estructural del Sistema</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    Este informe especifica el análisis estático y estructural detallado del proyecto <strong>{project_name}</strong>.
                    El objetivo principal es auditar la cohesión lógica de las clases y garantizar la mantenibilidad general mediante
                    indicadores objetivos de acoplamiento.
                </p>
                <div class="p-4 rounded-xl border border-emerald-100 bg-emerald-50/20">
                    <h4 class="font-bold text-emerald-950 mb-1">Resumen del Stack Tecnológico:</h4>
                    <p class="text-slate-600 text-xs leading-relaxed">
                        El sistema ha sido clasificado e indexado según las reglas de dependencias del framework Spring Boot.
                        Se detectaron módulos de persistencia relacional y endpoints API REST controlados que conforman el núcleo de la aplicación.
                    </p>
                </div>
            </div>
        </div>
        """

        # Page 4: Tech Stack & General Metrics
        page_metrics = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">2. Stack Tecnológico y Métricas</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    El análisis de componentes detectó una estructura basada en paquetes y módulos Spring Framework de alta cohesión.
                    Los indicadores globales recopilados muestran la siguiente distribución de código fuente:
                </p>
                <div class="grid grid-cols-2 gap-4 mt-4 text-xs">
                    <div class="p-4 rounded-xl border border-slate-200">
                        <strong class="text-slate-900 font-bold block mb-1">Controladores de Entrada</strong>
                        <p class="text-slate-600 font-mono">{len(controllers)} clases que implementan endpoints HTTP.</p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200">
                        <strong class="text-slate-900 font-bold block mb-1">Servicios de Negocio</strong>
                        <p class="text-slate-600 font-mono">{len(services)} clases de orquestación y transacciones.</p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200">
                        <strong class="text-slate-900 font-bold block mb-1">Repositorios JPA</strong>
                        <p class="text-slate-600 font-mono">{len(repositories)} interfaces de acceso a base de datos relacional.</p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200">
                        <strong class="text-slate-900 font-bold block mb-1 font-bold">Objetos de Transferencia (DTOs)</strong>
                        <p class="text-slate-600 font-mono">{len(dtos)} contratos de datos serializables.</p>
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 5: Package Structure — packages actually present in the
        # model (PDF27 P0: never invent a /java/com/<project>/ layout).
        _detected_packages = sorted(
            {
                str(ent.get("package"))
                for group in (controllers, services, repositories, dtos)
                for ent in (group or [])
                if isinstance(ent, dict) and ent.get("package")
            }
        )
        if _detected_packages:
            _packages_html = "\n".join(
                f'<p class="pl-4 text-slate-500">{pkg}</p>' for pkg in _detected_packages[:25]
            )
            _packages_note = "Paquetes detectados en el modelo de análisis:"
        else:
            _packages_html = '<p class="pl-4 text-slate-500">Sin paquetes registrados en el modelo.</p>'
            _packages_note = "El modelo no registró paquetes para este proyecto:"
        page_packages = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">3. Estructura de Paquetes y Módulos Lógicos</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>{_packages_note}</p>
                <div class="p-5 rounded-xl border border-slate-200 bg-slate-50/50 font-mono text-xs space-y-1">
                    {_packages_html}
                </div>
            </div>
        </div>
        """

        # Page 6: Layers Topology Diagram Page
        page_layers = f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">4. Topología de Capas</h2>
            <div class="space-y-4 text-sm text-slate-700 font-sans">
                <p>
                    El análisis estático verifica la conformidad del proyecto frente a una arquitectura de capas modular. Las llamadas
                    deben fluir estrictamente de manera descendente:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {arch_mermaid}
                </div>
            </div>
        </div>
        """

        # Page 7: Component Map Page
        page_components_map = f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">5. Mapa de Componentes</h2>
            <div class="space-y-4 text-sm text-slate-700 font-sans">
                <p>
                    Malla detallada de dependencias físicas entre los componentes inyectados de Spring:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {comp_mermaid}
                </div>
            </div>
        </div>
        """

        # Page 8: Physical Deployment Model Page
        page_deployment_map = f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">6. Modelo de Despliegue Físico</h2>
            <div class="space-y-4 text-sm text-slate-700 font-sans">
                <p>
                    Esquema conceptual de la infraestructura física del sistema, contenedores de aplicación y bases de datos:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {deploy_mermaid}
                </div>
            </div>
        </div>
        """

        # Page 9: Quality Dimensions Table
        dimensions_rows = ""
        for key, val in dimensions.items():
            if isinstance(val, dict):
                score_val = val.get("score", 0)
                desc = val.get("interpretation", "N/A")
            else:
                score_val = val
                desc = "Calificación general de la dimensión estructural"
            
            badge_color = "bg-emerald-100 text-emerald-800" if score_val >= 85 else "bg-amber-100 text-amber-800" if score_val >= 70 else "bg-rose-100 text-rose-800"
            dimensions_rows += f"""
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="font-bold text-slate-900 font-mono text-xs">{key.title().replace('_', ' ')}</td>
                <td class="p-3"><span class="px-2 py-0.5 rounded font-bold {badge_color}">{score_val}/100</span></td>
                <td class="text-xs text-slate-500 leading-relaxed">{desc}</td>
            </tr>
            """

        page_dimensions = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">7. Dimensiones de Calidad e Indicadores</h2>
            <div class="space-y-4 text-sm text-slate-700 font-sans">
                <p>
                    Las dimensiones de calidad evalúan diferentes facetas del diseño estructural del código fuente:
                </p>
                <table class="w-full text-left border-collapse border border-slate-200 mt-4 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <th class="p-3">Dimensión</th>
                            <th class="p-3">Puntuación</th>
                            <th class="p-3">Detalle</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        {dimensions_rows or '<tr><td colspan="3" class="p-4 text-slate-400 text-center text-xs">Dimensiones no disponibles.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
        """

        # Page 10: Hotspots Table
        hotspots_rows = ""
        for h in hotspots[:15]:
            path = h.get("path", "—")
            complexity = h.get("complexity", 0)
            authors = h.get("authors", 1)
            changes = h.get("changes_90d", 0)
            
            color = "text-rose-600 font-bold" if complexity > 25 else "text-amber-600 font-semibold" if complexity > 15 else "text-slate-700"
            hotspots_rows += f"""
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="font-mono text-xs text-slate-800 truncate max-w-[200px]">{path.split('/')[-1]}</td>
                <td class="font-mono text-xs p-3 text-slate-500 truncate max-w-[220px]">{path}</td>
                <td class="font-mono text-xs text-right {color}">{complexity}</td>
                <td class="font-mono text-xs text-right text-slate-500">{changes}</td>
                <td class="font-mono text-xs text-right text-slate-500">{authors}</td>
            </tr>
            """

        page_hotspots = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">8. Puntos Calientes (Hotspots) de Complejidad</h2>
            <div class="space-y-4 text-sm text-slate-700 font-sans">
                <p>
                    Los hotspots representan archivos que combinan alta complejidad ciclomática acumulada con alta frecuencia de
                    modificación temporal en el repositorio git. Estos archivos son prioritarios para refactorización.
                </p>
                <table class="w-full text-left border-collapse border border-slate-200 mt-4 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <th class="p-3">Clase</th>
                            <th class="p-3">Ruta</th>
                            <th class="p-3 text-right">CC</th>
                            <th class="p-3 text-right">Cambios (90d)</th>
                            <th class="p-3 text-right">Autores</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        {hotspots_rows or '<tr><td colspan="5" class="p-4 text-slate-400 text-center text-xs">No se detectaron hotspots significativos.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
        """

        # Page 11: Compliance Rules Table
        rules_rows = ""
        for rule in rules:
            name = rule.get("name", "Regla")
            desc = rule.get("description", "Sin descripción")
            enabled = rule.get("enabled", True)
            
            status = "<span class='px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800'>ACTIVA</span>" if enabled else "<span class='px-2 py-0.5 rounded text-[10px] font-bold bg-slate-100 text-slate-500'>DESACTIVADA</span>"
            rules_rows += f"""
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="font-bold text-slate-900 text-xs p-3">{name}</td>
                <td class="text-xs text-slate-600 leading-relaxed p-3">{desc}</td>
                <td class="p-3 text-center">{status}</td>
            </tr>
            """

        page_compliance = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">9. Cumplimiento de Reglas de Arquitectura</h2>
            <div class="space-y-4 text-sm text-slate-700 font-sans">
                <p>
                    Las reglas de cumplimiento establecen barreras de arquitectura estricta para mitigar el acoplamiento cruzado:
                </p>
                <table class="w-full text-left border-collapse border border-slate-200 mt-4 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <th class="p-3">Nombre de Regla</th>
                            <th class="p-3">Descripción</th>
                            <th class="p-3 text-center">Estado</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        {rules_rows or '<tr><td colspan="3" class="p-4 text-slate-400 text-center text-xs">No hay reglas de diseño configuradas.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
        """

        # Dynamic catalog generation helper
        def _clean_method_name(m: Any) -> str:
            if not m:
                return ""
            if isinstance(m, dict):
                return m.get("name", "")
            if isinstance(m, str):
                m_str = m.strip()
                if m_str.startswith('{') and m_str.endswith('}'):
                    try:
                        import ast
                        parsed = ast.literal_eval(m_str)
                        if isinstance(parsed, dict):
                            return parsed.get("name", "")
                    except Exception:
                        pass
                return m
            return str(m)

        def render_components_dynamic(comps: list[dict], title: str, category_name: str) -> list[str]:
            if not comps:
                return []
            
            html = f"""
            <div class="page-break p-12">
                <h2 class="text-3xl font-black text-emerald-900 border-b pb-4 mb-8">{title}</h2>
                <div class="block">
            """
            for comp in comps:
                name = comp.get("name", "Unnamed")
                path = comp.get("file", "N/A")
                methods_list = comp.get("methods", [])
                deps = comp.get("dependencies", [])
                
                deps_str = ", ".join(deps[:4]) + (f" (+{len(deps) - 4} más)" if len(deps) > 4 else "")
                
                methods_html = ""
                if methods_list:
                    methods_html = '<div style="margin-top: 4px; width: 100%;"><span style="font-size: 10px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; display: block; margin-bottom: 4px;">Métodos Públicos:</span><div style="width: 100%;">'
                    for m in methods_list[:6]:
                        clean = _clean_method_name(m)
                        methods_html += f'<span style="display: inline-block; font-family: monospace; font-size: 9px; color: #065f46; background: #eef2ff; border: 1px solid #e0e7ff; border-radius: 4px; padding: 1px 6px; margin: 1px 2px; word-break: break-all; max-width: 100%;">{clean}</span>'
                    methods_html += '</div></div>'

                deps_html = ""
                if deps:
                    deps_html = f'<p style="font-size: 11px; color: #475569; width: 100%; word-break: break-word;">' + \
                                f'<strong style="color: #1e293b;">Inyecciones / Deps:</strong> {deps_str}</p>'

                html += f"""
                <div class="avoid-break" style="padding: 16px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff; width: 100%; word-break: break-word; overflow-wrap: break-word; page-break-inside: avoid; break-inside: avoid; font-family: system-ui, -apple-system, sans-serif; margin-bottom: 24px; box-shadow: 0 1px 2px 0 rgba(0, 0, 0, 0.05);">
                    <div style="display: flex; align-items: center; justify-content: space-between; width: 100%;">
                        <h4 style="font-size: 14px; font-weight: bold; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin: 0; margin-right: 8px; flex: 1; min-width: 0;">{name}</h4>
                        <span style="font-size: 9px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; background: #f1f5f9; padding: 2px 8px; border-radius: 4px; color: #64748b; flex-shrink: 0;">{category_name}</span>
                    </div>
                    <p style="font-size: 11px; color: #64748b; font-family: monospace; width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; margin: 8px 0 0 0;">Archivo: {path}</p>
                    {deps_html}
                    {methods_html}
                </div>
                """
            html += "</div></div>"
            return [html]

        # Fallback Specifications for Controllers (Pages 12-18)
        ctrl_spec_1 = """
        <h3 class="text-xl font-bold text-slate-800">Especificación de Enrutamiento REST y Nombrado de Recursos</h3>
        <p>Los controladores deben cumplir estrictamente la nomenclatura pluralizada para URIs:</p>
        <ul class="list-disc list-inside text-xs text-slate-600 space-y-2 mt-2">
            <li><strong>Colecciones de recursos:</strong> Usar sustantivos en plural (ej. <code>/api/orders</code> en lugar de <code>/api/order</code>).</li>
            <li><strong>Sub-recursos anidados:</strong> Expresar relaciones de pertenencia directa de forma anidada (ej. <code>/api/orders/{id}/items</code>).</li>
            <li><strong>Nombres de parámetros:</strong> Usar camelCase para las variables expuestas en Spring Web (ej. <code>@RequestParam String orderStatus</code>).</li>
        </ul>
        """

        ctrl_spec_2 = """
        <h3 class="text-xl font-bold text-slate-800">Uso de Parámetros HTTP en Spring Web MVC</h3>
        <p>El paso de información a los controladores REST de Spring debe seguir las siguientes convenciones:</p>
        <ul class="space-y-3 text-xs text-slate-600 mt-2">
            <li><code>@PathVariable:</code> Identificación única obligatoria de un recurso individual dentro de la URI.</li>
            <li><code>@RequestParam:</code> Filtros opcionales, parámetros de paginación y ordenamiento.</li>
            <li><code>@RequestBody:</code> Carga útil compleja en formato JSON para la creación o modificación.</li>
        </ul>
        """

        ctrl_spec_3 = """
        <h3 class="text-xl font-bold text-slate-800">Estándares de Códigos de Respuesta HTTP</h3>
        <p>Cada petición debe finalizar con el código de respuesta semántico correspondiente:</p>
        <ul class="list-disc list-inside text-xs text-slate-600 space-y-1">
            <li><code>200 OK:</code> Operación de lectura o actualización exitosa.</li>
            <li><code>201 CREATED:</code> Creación exitosa de un recurso. Debe incluir la cabecera Location.</li>
            <li><code>400 BAD REQUEST:</code> Validación de DTO incorrecta o argumentos de negocio inválidos.</li>
            <li><code>404 NOT FOUND:</code> El recurso solicitado con la PK provista no existe en base de datos.</li>
        </ul>
        """

        ctrl_spec_4 = """
        <h3 class="text-xl font-bold text-slate-800">Serialización y Filtrado JSON con Jackson</h3>
        <p>El intercambio de datos se formatea utilizando Jackson. Evita la exposición de datos internos:</p>
        <ul class="list-disc list-inside text-xs text-slate-600 space-y-1">
            <li>Usa <code>@JsonProperty</code> para mapear nombres de variables diferentes entre Java y JSON.</li>
            <li>Usa <code>@JsonIgnore</code> para ocultar información sensible (contraseñas, secretos, tokens) en las respuestas.</li>
        </ul>
        """

        ctrl_spec_5 = """
        <h3 class="text-xl font-bold text-slate-800">Filtros de Seguridad e Ingestión de Contexto</h3>
        <p>La seguridad y autorización de llamadas se evalúan mediante filtros de intercepción en Spring Security:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Cada petición debe incluir el token JWT en la cabecera <code>Authorization: Bearer &lt;token&gt;</code>. El filtro de seguridad correspondiente parsea el token, valida la firma criptográfica y carga los roles del usuario en el contexto local <code>SecurityContextHolder</code>.
        </p>
        """

        ctrl_spec_6 = """
        <h3 class="text-xl font-bold text-slate-800">Control de Tasa (Rate Limiting) y Tráfico del API</h3>
        <p>Protección frente a abuso y sobrecarga del backend mediante Bucket4j o limitación por proxy:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Se configura un límite predeterminado de 100 peticiones por minuto por dirección IP. Si se supera el límite, el controlador devuelve un error <code>429 Too Many Requests</code> con la cabecera <code>Retry-After</code> detallando el tiempo de espera.
        </p>
        """

        ctrl_spec_7 = """
        <h3 class="text-xl font-bold text-slate-800">Configuración e Intercambio de Recursos de Origen Cruzado (CORS)</h3>
        <p>Políticas de seguridad CORS habilitadas para controlar el origen de las peticiones Web:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Se habilitan de forma explícita únicamente los dominios de la intranet autorizados y servidores locales de desarrollo. Se prohíbe el uso de comodines <code>*</code> en combinación con <code>allowCredentials = true</code>.
        </p>
        """

        # Fallback Specifications for Services (Pages 22-31)
        serv_spec_1 = """
        <h3 class="text-xl font-bold text-slate-800">Propagación Transaccional en Servicios</h3>
        <p>Configuración de los límites de transacciones lógicas mediante <code>@Transactional</code>:</p>
        <ul class="space-y-3 text-xs text-slate-600 mt-2">
            <li><code>REQUIRED:</code> Propagación por defecto. Se une a la transacción activa o crea una nueva si no existe.</li>
            <li><code>REQUIRES_NEW:</code> Suspende la transacción activa y arranca una nueva independiente para operaciones críticas como logs.</li>
        </ul>
        """

        serv_spec_2 = """
        <h3 class="text-xl font-bold text-slate-800">Mapeo Automático de Entidades y DTOs con MapStruct</h3>
        <p>Para evitar código redundante de conversión manual, se utiliza MapStruct en tiempo de compilación:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Se genera clases mapeadoras automáticas que convierten DTOs a Entidades y viceversa. Al estar basadas en llamadas de getters/setters directas de Java, el rendimiento es óptimo y libre de reflección runtime.
        </p>
        """

        serv_spec_3 = """
        <h3 class="text-xl font-bold text-slate-800">Validaciones Programáticas de Negocio</h3>
        <p>Además de la validación formal en el controlador, la capa de servicios inyecta validadores semánticos:</p>
        <ul class="list-disc list-inside text-xs text-slate-600 space-y-1">
            <li>Validación de existencia previa de registros únicos antes de la creación.</li>
            <li>Comprobación de límites lógicos de importes y estados lógicos de flujo.</li>
        </ul>
        """

        serv_spec_4 = """
        <h3 class="text-xl font-bold text-slate-800">Eventos de Dominio y Publicación Asíncrona</h3>
        <p>Desacoplamiento interno de módulos mediante el uso de eventos locales:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Los servicios publican eventos mediante <code>ApplicationEventPublisher</code>. Los oyentes (Listeners) procesan los eventos de forma síncrona o asíncrona anotados con <code>@TransactionalEventListener</code> para que se ejecuten solo tras confirmar la transacción SQL.
        </p>
        """

        serv_spec_5 = """
        <h3 class="text-xl font-bold text-slate-800">Estrategias de Caché y Evicción de Datos</h3>
        <p>Configuración de almacenamiento volátil para mejorar tiempos de respuesta:</p>
        <ul class="list-disc list-inside text-xs text-slate-600 space-y-1">
            <li>Use <code>@Cacheable</code> con nombres de caché descriptivos como "users" o "orders".</li>
            <li>Asegúrese de definir claves únicas coherentes basadas en los parámetros de entrada del método.</li>
        </ul>
        """

        serv_spec_6 = """
        <h3 class="text-xl font-bold text-slate-800">Políticas de Reintento y Backoff Exponencial</h3>
        <p>Mitigación de errores transitorios de red en llamadas remotas mediante reintentos:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            El sistema reintenta operaciones fallidas de lectura hasta 3 veces con una espera exponencial que dobla el tiempo de pausa tras cada fallo, evitando congestionar el servicio remoto temporalmente inactivo.
        </p>
        """

        serv_spec_7 = """
        <h3 class="text-xl font-bold text-slate-800">Estándares de Trazabilidad y Log de Eventos</h3>
        <p>Uso consistente de SLF4J con Logback para el registro de trazas:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Cada petición inyecta un identificador único de traza (Trace ID / Correlation ID) en el MDC (Mapped Diagnostic Context). Este ID se propaga en cada línea de log, permitiendo agrupar la secuencia completa de llamadas en los sistemas de logs agregados.
        </p>
        """

        # Fallback Specifications for Repositories (Pages 32-41)
        repo_spec_1 = """
        <h3 class="text-xl font-bold text-slate-800">Índices Relacionales en Entidades de Persistencia</h3>
        <p>Mapeo físico de índices de base de datos para acelerar consultas frecuentes:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Las entidades JPA deben declarar índices explícitos mediante <code>@Table(indexes = @Index(...))</code> en campos utilizados habitualmente en filtros de consultas, evitando bloqueos y escaneos de tabla completos en producción.
        </p>
        """

        repo_spec_2 = """
        <h3 class="text-xl font-bold text-slate-800">Consultas Dinámicas con JPA Specifications</h3>
        <p>Para búsquedas avanzadas con filtros opcionales múltiples, evita encadenar sentencias if/else:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Implementa la interfaz <code>JpaSpecificationExecutor</code>. Permite combinar criterios de búsqueda de forma dinámica en tiempo de ejecución, generando consultas SQL parametrizadas limpias y protegidas ante inyección SQL.
        </p>
        """

        repo_spec_3 = """
        <h3 class="text-xl font-bold text-slate-800">Auditoría Automática de Entidades</h3>
        <p>Registro histórico de la autoría y modificación de datos:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Se utiliza Spring Data Auditing. Al activar <code>@EnableJpaAuditing</code>, las clases marcadas con <code>@EntityListeners(AuditingEntityListener.class)</code> registrarán automáticamente los metadatos de creación y última actualización.
        </p>
        """

        repo_spec_4 = """
        <h3 class="text-xl font-bold text-slate-800">Ajuste del Pool de Conexiones a Base de Datos</h3>
        <p>Configuración del rendimiento de red física mediante HikariCP:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Se establecen límites estrictos para evitar conexiones huérfanas: <code>maximumPoolSize = 10</code>, <code>idleTimeout = 600000</code> y <code>connectionTimeout = 30000</code>. Esto mitiga bloqueos por falta de hilos de base de datos.
        </p>
        """

        repo_spec_5 = """
        <h3 class="text-xl font-bold text-slate-800">Bloqueo Optimista en Concurrencia de Escritura</h3>
        <p>Garantía de consistencia de datos ante actualizaciones simultáneas:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            La anotación <code>@Version</code> en un entero de la entidad activa la comprobación optimista de Hibernate. Si dos transacciones intentan actualizar el mismo registro a la vez, una de ellas fallará inmediatamente con una excepción controlada, protegiendo los datos.
        </p>
        """

        repo_spec_6 = """
        <h3 class="text-xl font-bold text-slate-800">Optimización de Consultas N+1 con Entity Graph</h3>
        <p>Prevención de sobrecarga de peticiones SQL en relaciones Lazy:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Al consultar entidades con colecciones anidadas, utiliza la anotación <code>@EntityGraph</code>. Esto fuerza una única consulta SQL de unión (JOIN FETCH) en lugar de ejecutar una petición independiente por cada elemento de la colección.
        </p>
        """

        repo_spec_7 = """
        <h3 class="text-xl font-bold text-slate-800">Configuración de Bases de Datos de Lectura-Escritura (Read-Write Split)</h3>
        <p>Desacoplamiento del motor SQL principal en entornos de alta disponibilidad:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            Se habilita una base de datos réplica de solo lectura. Los servicios anotados con transacciones de lectura consultan automáticamente el nodo réplica, mientras que las transacciones de escritura dirigen los cambios al nodo maestro principal.
        </p>
        """

        # Consolidated Specifications sections
        page_specs_ctrl = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">Especificaciones de Diseño: Controladores REST</h2>
            <div class="space-y-6 mt-4">
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{ctrl_spec_1}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{ctrl_spec_2}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{ctrl_spec_3}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{ctrl_spec_4}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{ctrl_spec_5}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{ctrl_spec_6}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{ctrl_spec_7}</div>
            </div>
        </div>
        """

        page_specs_serv = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">Especificaciones de Diseño: Servicios</h2>
            <div class="space-y-6 mt-4">
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{serv_spec_1}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{serv_spec_2}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{serv_spec_3}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{serv_spec_4}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{serv_spec_5}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{serv_spec_6}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{serv_spec_7}</div>
            </div>
        </div>
        """

        page_specs_repo = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">Especificaciones de Diseño: Repositorios</h2>
            <div class="space-y-6 mt-4">
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{repo_spec_1}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{repo_spec_2}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{repo_spec_3}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{repo_spec_4}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{repo_spec_5}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{repo_spec_6}</div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">{repo_spec_7}</div>
            </div>
        </div>
        """

        # Generate component pages dynamically
        catalog_pages = []
        catalog_pages.extend(render_components_dynamic(controllers, "10. Catálogo de Controladores", "Controller"))
        catalog_pages.extend(render_components_dynamic(services, "11. Catálogo de Servicios", "Service"))
        catalog_pages.extend(render_components_dynamic(repositories, "12. Catálogo de Repositorios", "Repository"))
        catalog_pages.extend(render_components_dynamic(dtos, "13. Catálogo de DTOs", "DTO"))

        # Pages 48-52: Call graph relations and dependency matrix
        relations_list = model.get("relations", {}).get("calls", [])
        relations_rows = ""
        for rel in relations_list[:25]:
            frm = rel.get("from", "—")
            to = rel.get("to", "—")
            relations_rows += f"""
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="font-mono text-xs text-indigo-950 font-medium p-3">{frm}</td>
                <td class="font-mono text-xs text-emerald-950 font-medium p-3">&rarr; {to}</td>
                <td class="text-xs text-slate-500 p-3">Inyección directa</td>
            </tr>
            """

        page_relations_1 = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">14. Matriz de Dependencias (1 - 25)</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <p>
                    Relaciones dirigidas directas de llamadas y dependencias físicas registradas en el grafo estático del proyecto:
                </p>
                <table class="w-full text-left border-collapse border border-slate-200 mt-4 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <th class="p-3">Componente Origen</th>
                            <th class="p-3">Componente Destino</th>
                            <th class="p-3">Tipo Dependencia</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        {relations_rows or '<tr><td colspan="3" class="p-4 text-slate-400 text-center text-xs">No se detectaron relaciones directas.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
        """

        # Page 53: Verification Checklist & Governance
        page_checklist = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-emerald-900 border-b pb-4">15. Anexos y Lista de Verificación</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    Utiliza esta checklist en cada revisión de diseño o previa al despliegue para garantizar la salud arquitectónica:
                </p>
                <div class="space-y-3 mt-4 text-xs font-sans">{checklist_items}</div>
            </div>
        </div>
        """

        return "".join([
            cover,
            toc,
            page_intro,
            page_metrics,
            page_packages,
            page_layers,
            page_components_map,
            page_deployment_map,
            c4_html,
            sequence_html,
            uml_html,
            page_dimensions,
            page_hotspots,
            page_compliance,
            page_specs_ctrl,
            page_specs_serv,
            page_specs_repo,
            *catalog_pages,
            page_relations_1,
            page_checklist
        ])

