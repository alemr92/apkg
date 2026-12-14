"""
PDF Onboarding Report Exporter - Modern HTML-to-PDF via Playwright

Focused handbook (~30 pages) for new developers joining the team.
Explains system topology, UML class diagrams, layers, and project guidelines.
"""
from __future__ import annotations

import json
import logging
from typing import Any

from apkg.exporters.pdf_modern_selection import modern_pdf_requested
from apkg.exporters.pdf_playwright_exporter import (
    render_html_to_pdf,
    sanitize_for_html,
    wrap_report_html,
)
from apkg.exporters.report_locale import (
    current_report_language,
    pdf_language_context,
)
from apkg.exporters.summary_json_exporter import SummaryJSONExporter

logger = logging.getLogger(__name__)


class PDFOnboardingReportExporter:
    """Generates a professional onboarding PDF guide for developers."""

    def export(
        self,
        model: dict[str, Any],
        *,
        language: str | None = None,
        template: dict[str, Any] | str | None = None,
    ) -> bytes:
        """Generate the onboarding PDF, using Playwright only when requested."""
        lang = language or current_report_language()
        with pdf_language_context(lang):
            # EXP-04: an explicit template selects sections/cover copy that
            # only the ReportLab story implements; the HTML handbook cannot
            # honor it, so force ReportLab (logged) instead of ignoring it.
            if template is not None and modern_pdf_requested():
                logger.warning(
                    "report template requested with the modern PDF renderer active; "
                    "using the ReportLab renderer instead"
                )
                from .pdf_report_exporter import PDFReportExporter

                return PDFReportExporter().export(model, language=lang, template=template)
            # EXP-02b: the Playwright HTML handbook is Spanish-only; under
            # lang=en force the translated ReportLab path (logged) instead
            # of labeling Spanish HTML as English.
            if lang == "en" and modern_pdf_requested():
                logger.warning(
                    "lang=en requested with the modern PDF renderer active; "
                    "using the translated ReportLab renderer instead"
                )
                from .pdf_report_exporter import PDFReportExporter

                return PDFReportExporter().export(model, language=lang, template=template)
            if modern_pdf_requested():
                try:
                    summary = json.loads(SummaryJSONExporter().export(model))
                    safe_model = sanitize_for_html(model)
                    safe_summary = sanitize_for_html(summary)
                    html_content = self._build_html(safe_model, safe_summary)
                    wrapped_html = wrap_report_html(
                        f"Guía de Onboarding - {safe_summary.get('overview', {}).get('project_name', 'APKG Project')}",
                        html_content,
                    )
                    return render_html_to_pdf(wrapped_html)
                except Exception as exc:  # pragma: no cover - depends on browser/runtime
                    logger.warning(
                        "Modern onboarding PDF renderer unavailable (%s); falling back to ReportLab",
                        exc,
                    )

            from .pdf_report_exporter import PDFReportExporter

            return PDFReportExporter().export(model, language=lang, template=template)

    def _build_html(self, model: dict[str, Any], summary: dict[str, Any]) -> str:
        overview = summary.get("overview", {})
        project_name = overview.get("project_name", "APKG Project")
        version = summary.get("traceability", {}).get("apkg_version", "2.4.0")
        generated_at = summary.get("traceability", {}).get("generated_at", "N/A")
        
        entities = summary.get("entities", {})
        controllers = entities.get("controllers", [])
        services = entities.get("services", [])
        repositories = entities.get("repositories", [])
        dtos = entities.get("dtos", [])

        endpoints = summary.get("communications", {}).get("endpoints", [])

        # PDF27 P0 (grounded onboarding): prerequisites and run steps come
        # only from detection evidence in the summary — never from a
        # hard-coded Spring/JDK/Docker/Flyway template.
        _overview = summary.get("overview", {}) or {}
        _language = (_overview.get("language") or "Desconocido").strip()
        _build_tool = (_overview.get("build_tool") or "Desconocido").strip()
        _frameworks = [
            str(f).strip()
            for f in (_overview.get("frameworks") or [])
            if str(f).strip()
        ]
        _prereq_rows: list[tuple[str, str, str]] = []
        if _language and _language != "Desconocido":
            _prereq_rows.append(("Lenguaje detectado", _language, "Lenguaje principal del proyecto según la detección"))
        if _build_tool and _build_tool != "Desconocido":
            _prereq_rows.append(("Herramienta de build detectada", _build_tool, "Gestor de build registrado en la detección"))
        for _fw in _frameworks[:6]:
            _prereq_rows.append(("Framework detectado", _fw, "Detectado en los ficheros de build del proyecto"))
        if not _prereq_rows:
            _prereq_rows.append(("Sin datos", "—", "La detección no registró lenguaje ni build tool para este proyecto"))
        _prereq_html = "\n".join(
            f"<tr><td class=\"p-3 font-semibold\">{sanitize_for_html(a)}</td>"
            f"<td class=\"p-3\">{sanitize_for_html(b)}</td>"
            f"<td class=\"p-3\">{sanitize_for_html(c)}</td></tr>"
            for a, b, c in _prereq_rows
        )
        _run_steps_html = "\n".join(
            f"<li>{step}</li>"
            for step in (
                [
                    f"Confirma el lenguaje detectado ({_language}) y la herramienta de build ({_build_tool}) en la documentación del propio repositorio.",
                    "Ejecuta el comando de build/test que el proyecto declare en sus ficheros de build (si los hay).",
                    "Levanta solo los servicios auxiliares que el proyecto declare explícitamente (compose, perfiles o scripts propios).",
                ]
                if _build_tool != "Desconocido"
                else [
                    "La detección no registró una herramienta de build: sigue el README o los scripts propios del repositorio.",
                    "No se asume ningún runtime concreto sin evidencia en el proyecto.",
                ]
            )
        )

        # PDF27-01: first safe change = least-coupled real component
        # (dependencies + coupling from the model; ties → first with file).
        def _coupling_of(entity: dict[str, Any]) -> int:
            metrics = entity.get("coupling_metrics") or {}
            try:
                total = int(metrics.get("cbo") or 0)
            except (TypeError, ValueError):
                total = 0
            total += len(entity.get("dependencies") or [])
            total += len(entity.get("fields") or [])
            return total

        _candidates = [
            ent
            for group in (controllers, services, repositories, dtos)
            for ent in (group or [])
            if isinstance(ent, dict) and ent.get("name") and ent.get("file")
        ]
        if _candidates:
            _safest = min(_candidates, key=lambda e: (_coupling_of(e), str(e.get("name"))))
            _safe_file = sanitize_for_html(str(_safest.get("file")))
            _safe_line = _safest.get("line") or "—"
            _safe_name = sanitize_for_html(str(_safest.get("name")))
            _first_change_html = (
                f'<p class="text-xs">Componente sugerido: <strong>{_safe_name}</strong> '
                f'(<code class="font-mono">{_safe_file}:{_safe_line}</code>).</p>'
            )
        else:
            _first_change_html = (
                '<p class="text-xs">Sin datos: el modelo no registró componentes con fichero.</p>'
            )

        # Load dynamic diagrams
        from apkg.exporters.mermaid_exporter import _architecture_diagram, _class_diagram, _entity_relationship_diagram
        arch_lines = _architecture_diagram(model)
        arch_mermaid = "\n".join(arch_lines[3:-2])

        class_lines = _class_diagram(model)
        class_mermaid = "\n".join(class_lines[3:-2])

        er_lines = _entity_relationship_diagram(model)
        er_mermaid = "\n".join(er_lines[3:-2])

        # Page 1: Cover Page
        cover = f"""
        <div class="page-break flex flex-col justify-between min-h-[920px] p-12 bg-gradient-to-br from-indigo-950 via-slate-900 to-blue-950 text-white">
            <div class="flex items-center justify-between border-b border-indigo-500/30 pb-6">
                <div class="text-xl font-bold tracking-wider">APKG PLATFORM</div>
                <div class="text-xs bg-indigo-500/20 px-3 py-1 rounded border border-indigo-500/30">v{version}</div>
            </div>
            
            <div class="my-auto py-12">
                <span class="text-xs font-bold uppercase tracking-widest text-indigo-400 bg-indigo-50/10 px-3 py-1 rounded">GUÍA DE ONBOARDING</span>
                <h1 class="text-5xl font-black mt-4 leading-tight tracking-tight">{project_name}</h1>
                <h2 class="text-xl font-light text-slate-300 mt-2">Manual Técnico y Arquitectura del Sistema para Nuevos Desarrolladores</h2>
                <div class="w-20 h-1 bg-gradient-to-r from-indigo-50 to-blue-50 mt-6 rounded"></div>
            </div>
            
            <div class="grid grid-cols-2 gap-8 border-t border-slate-700/50 pt-8 text-xs text-slate-400">
                <div>
                    <p class="font-semibold text-slate-300 uppercase tracking-wider mb-2">Detalles del Documento</p>
                    <p>Fecha del análisis: <span class="text-white font-mono">{generated_at}</span></p>
                    <p>Audiencia: <span class="text-white">Desarrolladores & Arquitectos</span></p>
                    <p>Tipo: <span class="text-white">Onboarding e Inducción Técnica</span></p>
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
            <h2 class="text-3xl font-black text-indigo-900 mb-8 border-b pb-4">Índice del Documento</h2>
            <div class="toc-list mt-8 max-w-2xl text-xs">
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">1. Bienvenido al Proyecto y Primeros Pasos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">3</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">2. Configuración del Entorno de Desarrollo</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">4</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">3. Ejecución del Proyecto en Local</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">5</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">4. Estructura de Directorios del Código Fuente</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">6</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">5. Patrón de Capas y Modularidad</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">7</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">6. Diagrama de Arquitectura de Capas</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">8</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">7. Modelo de Dominio y Datos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">9</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">8. Diagrama UML de Clases</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">10</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">9. Diagrama de Relación Entidad-Relación (ER)</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">11</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">10. Catálogo de APIs y Endpoints</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">12</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">11. Catálogo Completo de Componentes: Controladores</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">13</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">12. Catálogo Completo de Componentes: Servicios</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">18</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">13. Catálogo Completo de Componentes: Repositorios</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">23</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">14. Tutorial: Cómo Añadir un Nuevo Endpoint</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">26</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">15. Estándares de Codificación, Calidad y Limpieza</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">27</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">16. Guía de Pruebas Unitarias y de Integración</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">28</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">17. Glosario Técnico de la Plataforma</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">29</span>
                </div>
                <div class="toc-item">
                    <span class="toc-title font-semibold text-slate-700">18. FAQ y Respuestas Rápidas</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">30</span>
                </div>
            </div>
        </div>
        """

        # Page 3: Welcome & First Steps
        page_welcome = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">1. Bienvenido al Proyecto y Primeros Pasos</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    ¡Te damos la bienvenida al equipo de desarrollo de <strong>{project_name}</strong>! Este documento ha sido diseñado
                    para ayudarte a entender la arquitectura del sistema, los patrones de comunicación y las reglas de diseño para que
                    puedas empezar a programar con confianza desde tu primer día.
                </p>
                <div class="p-4 rounded-xl border border-indigo-100 bg-indigo-50/30">
                    <h4 class="font-bold text-indigo-950 mb-1">Objetivos de esta Guía:</h4>
                    <ul class="list-disc list-inside space-y-1 text-slate-600 text-xs">
                        <li>Familiarizarte con la estructura de directorios y organización de paquetes.</li>
                        <li>Proporcionar diagramas visuales UML y de flujo de datos del sistema actual.</li>
                        <li>Mostrar un catálogo interactivo de los servicios y endpoints activos.</li>
                        <li>Explicar las métricas de acoplamiento, cohesión y SonarLint a respetar.</li>
                    </ul>
                </div>
                <h3 class="text-xl font-bold text-slate-800 mt-6">Primer cambio seguro</h3>
                <p>
                    Empieza por el componente menos acoplado del modelo: es el cambio con menor superficie de
                    regresión y el que mejor enseña el flujo real del sistema antes de tocar piezas centrales.
                </p>
                {_first_change_html}
                <ul class="space-y-2 text-xs">
                    <li><strong>1.</strong> Revisa el resumen ejecutivo y el mapa de componentes de esta guía.</li>
                    <li><strong>2.</strong> Abre el fichero indicado arriba y sigue una llamada real hasta su servicio/repositorio.</li>
                    <li><strong>3.</strong> Haz un cambio acotado allí y re-ejecuta el análisis para verificar el delta.</li>
                </ul>
            </div>
        </div>
        """

        # Page 4: Dev Environment Setup (evidence-based, PDF27 P0)
        page_env_setup = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">2. Configuración del Entorno de Desarrollo</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans block pb-12">
                <p>
                    Los prerrequisitos siguientes se derivan únicamente de la detección realizada sobre este
                    repositorio (lenguaje, herramienta de build y frameworks registrados). Si algo no aparece,
                    la detección no lo evidenció y esta guía no lo asume.
                </p>

                <h3 class="text-xl font-bold text-slate-800 mt-6">Prerrequisitos detectados</h3>
                <table class="w-full text-left border-collapse border border-slate-200 mt-6 mb-12 rounded-lg overflow-hidden">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold text-xs border-b border-slate-200">
                            <th class="p-3">Concepto</th>
                            <th class="p-3">Detectado</th>
                            <th class="p-3">Evidencia</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100 text-xs">
                        {_prereq_html}
                    </tbody>
                </table>
            </div>
        </div>
        """

        # Page 5: Local Execution (evidence-based steps only)
        page_local_exec = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">3. Ejecución del Proyecto en Local</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    Pasos derivados de la detección de este repositorio. Los servicios auxiliares se levantan
                    únicamente si el propio proyecto los declara (compose, perfiles o scripts).
                </p>
                <ol class="list-decimal list-inside space-y-2 text-xs">
                    {_run_steps_html}
                </ol>
            </div>
        </div>
        """

        # Page 6: Folder Structure — directories actually present in the
        # model (PDF27 P0: no invented /src/main/java/.../Flyway layout).
        _detected_dirs = sorted(
            {
                str(ent.get("file")).replace("\\", "/").rsplit("/", 1)[0]
                for group in (controllers, services, repositories, dtos)
                for ent in (group or [])
                if isinstance(ent, dict) and ent.get("file") and "/" in str(ent.get("file"))
            }
        )
        if _detected_dirs:
            _folders_html = "\n".join(
                f'<p class="pl-4 text-slate-500">{sanitize_for_html(d)}</p>'
                for d in _detected_dirs[:30]
            )
            _folders_note = "Directorios donde el análisis encontró componentes de este proyecto:"
        else:
            _folders_html = '<p class="pl-4 text-slate-500">Sin directorios registrados en el modelo.</p>'
            _folders_note = "El modelo no registró ficheros de componentes para este proyecto."
        page_folders = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">4. Estructura de Directorios</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>{_folders_note}</p>
                <div class="p-5 rounded-xl border border-slate-200 bg-slate-50/50 font-mono text-xs space-y-1">
                    {_folders_html}
                </div>
                <p class="text-xs text-slate-500 mt-4">
                    *Nota: respeta la organización existente del repositorio; esta guía no impone una jerarquía nueva.
                </p>
            </div>
        </div>
        """

        # Page 7: Layers Pattern
        page_layers_desc = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">5. Patrón de Capas y Modularidad</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    El proyecto sigue un patrón de <strong>Capas Estrictas</strong>. Las llamadas y dependencias sólo
                    pueden fluir de arriba hacia abajo (Presentation -> Application -> Domain -> Infrastructure).
                </p>
                <div class="space-y-4 text-xs font-sans">
                    <div class="p-4 rounded-xl border border-blue-100 bg-blue-50/20">
                        <h4 class="font-bold text-blue-950 mb-1">Capa 1: Presentation (Controladores)</h4>
                        <p class="text-slate-600 leading-relaxed">
                            Su única función es recibir la petición HTTP, validar que los contratos cumplan los requisitos formales (usando javax.validation.constraints), llamar al servicio adecuado y mapear la respuesta al DTO de salida. Nunca ejecutes consultas SQL ni realices cálculos matemáticos complejos aquí.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl border border-purple-100 bg-purple-50/20">
                        <h4 class="font-bold text-purple-950 mb-1">Capa 2: Application (Servicios)</h4>
                        <p class="text-slate-600 leading-relaxed">
                            Contiene la lógica de negocio pura. Orquesta llamadas a repositorios u otros microservicios. Debe estar libre de dependencias HTTP para que pueda ser invocada desde otros adaptadores (como consumidores de eventos o tareas cron) de forma transparente.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl border border-green-100 bg-green-50/20">
                        <h4 class="font-bold text-green-950 mb-1">Capa 3: Infrastructure (Repositorios)</h4>
                        <p class="text-slate-600 leading-relaxed">
                            Adaptadores que implementan el acceso físico a las tecnologías de datos (Postgres, Kafka, APIs de terceros). La inyección de dependencias en Spring permite que los servicios consuman estas implementaciones de forma desacoplada.
                        </p>
                    </div>
                </div>
                
                <div class="mt-4 border border-slate-200 rounded-xl p-4 bg-slate-50/30 flex justify-center">
                    <div class="mermaid">
                    graph LR
                        A[Cliente / HTTP Request] --> B[Capa de Presentación<br>Controlador REST]
                        B --> C[Capa de Aplicación<br>Servicio de Negocio]
                        C --> D[Capa de Infraestructura<br>Repositorio / Base de Datos]
                        classDef cap1 fill:#dbeafe,stroke:#3b82f6,stroke-width:2px;
                        classDef cap2 fill:#f3e8ff,stroke:#a855f7,stroke-width:2px;
                        classDef cap3 fill:#dcfce7,stroke:#22c55e,stroke-width:2px;
                        class B cap1;
                        class C cap2;
                        class D cap3;
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 8: Architecture Diagram Page
        page_topology = f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">6. Diagrama de Arquitectura de Capas</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <p>
                    A continuación se presenta el mapa dinámico de la arquitectura del proyecto detectado por APKG:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {arch_mermaid}
                </div>
            </div>
        </div>
        """

        # Page 9: Domain Model
        page_domain = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">7. Modelo de Dominio y Datos</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    El dominio de la aplicación encapsula las reglas de datos fundamentales del negocio. Al programar entidades, sigue estas directrices estrictas:
                </p>
                <ul class="list-disc list-inside space-y-2 text-xs pl-2 text-slate-600">
                    <li><strong>Inmutabilidad en DTOs:</strong> Define los DTOs usando registros (<code class="font-mono text-xs">record</code>) de Java para evitar modificaciones accidentales del estado una vez creado.</li>
                    <li><strong>Validaciones Declarativas:</strong> Utiliza anotaciones como <code class="font-mono text-xs">@NotNull</code>, <code class="font-mono text-xs">@Size</code>, y <code class="font-mono text-xs">@Email</code> para que el framework de validación capture automáticamente problemas antes de llamar al servicio.</li>
                    <li><strong>Evita el Anemismo de Dominio:</strong> Las entidades no deben ser simples sacos de getters y setters. Si hay reglas lógicas (ej. calcular el total con tasas), añádelas como métodos lógicos en la propia entidad.</li>
                </ul>
            </div>
        </div>
        """

        # Page 10: UML Class Diagram Page
        page_uml = f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">8. Diagrama UML de Clases</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <p>
                    Mapa de relaciones de clases fundamentales y estereotipos de componentes:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {class_mermaid}
                </div>
            </div>
        </div>
        """

        # Page 11: ER Diagram Page
        page_er = f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">9. Diagrama de Relación Entidad-Relación (ER)</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <p>
                    A continuación se presenta el modelo lógico relacional y llaves primarias/foráneas del dominio del proyecto:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {er_mermaid}
                </div>
            </div>
        </div>
        """

        # Page 11.5: C4 Architecture Views
        from apkg.architecture_views.c4_views_exporter import generate_c4_views_mermaid
        c4_views = generate_c4_views_mermaid(model)
        c4_sections = ""
        for c4_idx, (c4_title, c4_mermaid) in enumerate(c4_views.items(), start=1):
            c4_sections += f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">{c4_idx}. {c4_title}</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {c4_mermaid}
                </div>
            </div>
        </div>
        """

        # Page 12: APIs Catalog
        endpoints_rows = ""
        for ep in endpoints[:15]:
            method = ep.get("method", "GET").upper()
            route = ep.get("route", "/")
            ctrl = ep.get("controller", "—")
            
            color = "bg-emerald-100 text-emerald-800" if method == "GET" else "bg-blue-100 text-blue-800" if method == "POST" else "bg-amber-100 text-amber-800" if method == "PUT" else "bg-rose-100 text-rose-800"
            endpoints_rows += f"""
            <tr class="hover:bg-slate-50 transition-colors">
                <td class="font-mono text-xs p-3"><span class="px-2 py-0.5 rounded font-bold {color}">{method}</span></td>
                <td class="font-mono text-xs text-indigo-950 font-medium p-3">{route}</td>
                <td class="text-xs text-slate-600 truncate max-w-[200px] p-3">{ctrl}</td>
            </tr>
            """
            
        page_apis = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">10. Catálogo de APIs y Endpoints</h2>
            <div class="space-y-4 text-sm text-slate-700 block pb-12">
                <p>
                    A continuación se listan las rutas y endpoints REST principales detectados en el análisis estático de este proyecto:
                </p>
                
                <table class="w-full text-left border-collapse border border-slate-200 mt-6 mb-12 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <th class="p-3">Método</th>
                            <th class="p-3">Ruta / Path</th>
                            <th class="p-3">Controlador</th>
                        </tr>
                    </thead>
                    <tbody>
                        {endpoints_rows}
                    </tbody>
                </table>
            </div>
        </div>
        """
                
          # Dynamic catalog generation helper
        def _method_dict(m: Any) -> dict:
            if isinstance(m, dict):
                return m
            if isinstance(m, str):
                m_str = m.strip()
                if m_str.startswith('{') and m_str.endswith('}'):
                    try:
                        import ast
                        parsed = ast.literal_eval(m_str)
                        if isinstance(parsed, dict):
                            return parsed
                    except Exception:
                        pass
                return {"name": m_str}
            return {"name": str(m)}

        def _clean_method_name(m: Any) -> str:
            return _method_dict(m).get("name", "")

        def _get_method_type(m: Any) -> str:
            d = _method_dict(m)
            rt = d.get("return_type", "")
            if rt:
                return rt.split(".")[-1] if "." in rt else rt
            return "void"

        def _get_method_risk(m: Any) -> str:
            d = _method_dict(m)
            comp = d.get("complexity", {}) or {}
            return comp.get("risk_level", "low") if isinstance(comp, dict) else "low"

        def render_components_dynamic(comps: list[dict], title: str, category_name: str) -> list[str]:
            if not comps:
                return []
            
            html = f"""
            <div class="page-break p-12">
                <h2 class="text-3xl font-black text-indigo-900 border-b pb-4 mb-8">{title}</h2>
                <div class="block">
            """
            for comp in comps:
                name = comp.get("name", "Unnamed")
                path = comp.get("file", "N/A")
                methods_list = comp.get("methods", [])
                deps = comp.get("dependencies", [])
                deps_str = ", ".join(deps[:4]) + (f" (+{len(deps) - 4} más)" if len(deps) > 4 else "")
                
                methods_rows = ""
                if methods_list:
                    for m in methods_list[:6]:
                        m_name = _clean_method_name(m)
                        m_type = _get_method_type(m)
                        m_risk = _get_method_risk(m)
                        bg_class = 'bg-emerald-500' if m_risk == 'low' else 'bg-amber-500' if m_risk == 'medium' else 'bg-red-500'
                        methods_rows += f"""
                        <tr class="border-b border-slate-100 font-mono">
                            <td class="px-3 py-2 text-indigo-800 border border-slate-200" style="page-break-inside: avoid;">{m_name}</td>
                            <td class="px-3 py-2 text-slate-500 border border-slate-200" style="page-break-inside: avoid;">{m_type}</td>
                            <td class="px-3 py-2 border border-slate-200 text-center" style="page-break-inside: avoid;"><span class="px-2 py-1 rounded text-white {bg_class} text-[10px]">{m_risk}</span></td>
                        </tr>
                        """

                html += f"""
                <div class="avoid-break" style="padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px; background: #ffffff; width: 100%; word-break: break-word; overflow-wrap: break-word; page-break-inside: avoid; break-inside: avoid; margin-bottom: 32px; box-shadow: 0 1px 3px 0 rgba(0, 0, 0, 0.1);">
                    <div style="display: flex; align-items: center; justify-content: space-between; width: 100%; margin-bottom: 12px;">
                        <h4 style="font-size: 18px; font-weight: bold; color: #0f172a; margin: 0;">{name}</h4>
                        <span style="font-size: 10px; font-weight: bold; text-transform: uppercase; background: #f1f5f9; padding: 4px 8px; border-radius: 4px; color: #64748b;">{category_name}</span>
                    </div>
                    <p style="font-size: 12px; color: #64748b; font-family: monospace; margin: 0 0 12px 0;">Archivo: {path}</p>
                    {f'<p style="font-size: 13px; color: #334155; margin: 0 0 16px 0;"><strong style="color: #0f172a;">Inyecciones / Deps:</strong> {deps_str}</p>' if deps else ''}
                    {f'''<div style="margin-top: 16px; display: block;">
                        <span style="font-size: 11px; font-weight: bold; text-transform: uppercase; letter-spacing: 0.05em; color: #94a3b8; display: block; margin-bottom: 8px;">Métodos Públicos:</span>
                        <table style="width: 100%; border-collapse: collapse; font-size: 11px; table-layout: fixed;">
                            <thead>
                                <tr style="background-color: #f8fafc; text-align: left; color: #475569;">
                                    <th style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: 600; width: 50%;">Método</th>
                                    <th style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: 600; width: 30%;">Tipo</th>
                                    <th style="padding: 8px 12px; border: 1px solid #e2e8f0; font-weight: 600; width: 20%; text-align: center;">Complejidad</th>
                                </tr>
                            </thead>
                            <tbody>
                                {methods_rows}
                            </tbody>
                        </table>
                    </div>''' if methods_rows else ''}
                </div>
                """
            html += "</div></div>"
            return [html]

        # Fallback Guides for Controllers (Pages 13-17)
        controller_guide_1 = """
        <h3 class="text-xl font-bold text-slate-800">Diseño de Controladores con Spring Boot REST</h3>
        <p>Los controladores REST actúan como el primer punto de contacto de la aplicación para las peticiones externas. En nuestra plataforma, cada controlador debe estar anotado con <code>@RestController</code> y un prefijo de ruta semántico a través de <code>@RequestMapping</code>.</p>
        <h4 class="font-bold text-slate-800 mt-4">Pautas Clave de Validación:</h4>
        <ul class="list-disc list-inside space-y-1 text-xs text-slate-600">
            <li>Siempre añade la anotación <code>@Valid</code> en los parámetros de entrada del método (como el cuerpo DTO) para activar la validación automática de javax.validation.</li>
            <li>Nunca captures excepciones de validación directamente en el controlador. Deja que el GlobalExceptionHandler las capture y devuelva una respuesta estandarizada al cliente.</li>
        </ul>
        """
        
        controller_guide_2 = """
        <h3 class="text-xl font-bold text-slate-800">Selección de Métodos HTTP y Semántica REST</h3>
        <p>La correcta selección del método HTTP garantiza la claridad e interoperabilidad del API:</p>
        <ul class="space-y-3 text-xs text-slate-600 mt-2">
            <li><strong>GET:</strong> Consultas seguras e idempotentes. Nunca deben modificar el estado de la base de datos ni provocar efectos colaterales.</li>
            <li><strong>POST:</strong> Creación de recursos nuevos. No es idempotente y genera un nuevo identificador (PK) en el sistema.</li>
            <li><strong>PUT:</strong> Reemplazo completo de un recurso existente. Es idempotente.</li>
            <li><strong>DELETE:</strong> Eliminación lógica o física del recurso.</li>
        </ul>
        """

        controller_guide_3 = """
        <h3 class="text-xl font-bold text-slate-800">Estrategias de Versionado de APIs</h3>
        <p>Mantener contratos estables para aplicaciones cliente exige versionar los endpoints expuestos:</p>
        <div class="p-4 rounded-xl border bg-slate-50 text-xs font-sans">
            <strong>Versionado en Ruta (Recomendado):</strong><br>
            Exponer las rutas prefijadas con la versión correspondiente, por ejemplo: <code>/api/v1/users</code> o <code>/api/v2/orders</code>. Esto simplifica el enrutamiento a través de proxies y cortafuegos.
        </div>
        """

        controller_guide_4 = """
        <h3 class="text-xl font-bold text-slate-800">Manejo Global de Excepciones en Capa de Entrada</h3>
        <p>Nuestra plataforma captura fallos de ejecución a través de controladores de soporte globales anotados con <code>@ControllerAdvice</code>:</p>
        <pre class="bg-slate-900 text-slate-100 rounded-lg p-3 text-[10px] font-mono leading-relaxed">
@ExceptionHandler(EntityNotFoundException.class)
public ResponseEntity&lt;ErrorDTO&gt; handleNotFound(EntityNotFoundException ex) {
    return ResponseEntity.status(HttpStatus.NOT_FOUND)
        .body(new ErrorDTO("NOT_FOUND", ex.getMessage()));
}</pre>
        """

        controller_guide_5 = """
        <h3 class="text-xl font-bold text-slate-800">Carga de Archivos y Renderizado de Streams</h3>
        <p>Para peticiones binarias (cargas de fotos, documentos PDF) o respuestas en streaming, utiliza <code>MultipartFile</code> de Spring:</p>
        <ul class="list-disc list-inside text-xs text-slate-600 space-y-1">
            <li>Configura límites estrictos de tamaño en <code>application.yml</code> para prevenir ataques de denegación de servicio.</li>
            <li>Usa <code>StreamingResponseBody</code> para descargas grandes, evitando cargar el archivo completo en memoria Heap.</li>
        </ul>
        """

        # Fallback Guides for Services (Pages 18-22)
        service_guide_1 = """
        <h3 class="text-xl font-bold text-slate-800">Gestión de Transacciones y Límites del Negocio</h3>
        <p>La capa de servicios representa el motor de negocio. Aquí se coordinan las transacciones lógicas mediante la anotación <code>@Transactional</code> de Spring.</p>
        <h4 class="font-bold text-slate-800 mt-4">Optimización de Lecturas:</h4>
        <p class="text-xs text-slate-600 leading-relaxed">
            Para métodos que solo realicen consultas, utiliza <code>@Transactional(readOnly = true)</code>. Esto permite que Hibernate deshabilite el "dirty checking" y optimice las conexiones, reduciendo drásticamente el uso de CPU y base de datos.
        </p>
        """

        service_guide_2 = """
        <h3 class="text-xl font-bold text-slate-800">Domain-Driven Design (DDD) y Servicios de Aplicación</h3>
        <p>Cuando la lógica de negocio se vuelve compleja, la arquitectura promueve aislar las entidades de dominio y delegar en el Servicio de Aplicación la coordinación de flujos:</p>
        <ul class="list-disc list-inside space-y-1 text-xs text-slate-600">
            <li><strong>Command Service:</strong> Servicios mutadores que ejecutan validaciones complejas de negocio y persisten cambios en base de datos.</li>
            <li><strong>Query Service:</strong> Servicios rápidos de consulta enfocados en la recuperación de datos optimizada para las vistas.</li>
        </ul>
        """

        service_guide_3 = """
        <h3 class="text-xl font-bold text-slate-800">Ejecución Asíncrona y Hilos en Servicios</h3>
        <p>Para tareas secundarias que no alteran el resultado de la petición HTTP principal (como enviar correos o auditorías), utiliza <code>@Async</code>:</p>
        <pre class="bg-slate-900 text-slate-100 rounded-lg p-3 text-[10px] font-mono leading-relaxed">
@Async("taskExecutor")
public CompletableFuture&lt;Void&gt; sendWelcomeEmail(User user) {
    emailService.send(user.getEmail(), "Bienvenido!");
    return CompletableFuture.completedFuture(null);
}</pre>
        """

        service_guide_4 = """
        <h3 class="text-xl font-bold text-slate-800">Estrategias de Caché con Redis</h3>
        <p>Para mejorar la latencia del API en endpoints con alta tasa de lectura y bajo cambio, implementa caché declarativo:</p>
        <ul class="list-disc list-inside space-y-2 text-xs text-slate-600">
            <li><code>@Cacheable:</code> Almacena el resultado en Redis la primera vez que se ejecuta el método.</li>
            <li><code>@CacheEvict:</code> Elimina los datos obsoletos de la caché al ejecutar una mutación de datos.</li>
        </ul>
        """

        service_guide_5 = """
        <h3 class="text-xl font-bold text-slate-800">Integración con APIs Externas y Patrón Circuit Breaker</h3>
        <p>Al consumir microservicios de terceros, utiliza clientes reactivos (como <code>WebClient</code>) protegidos con disyuntores:</p>
        <p class="text-xs text-slate-600 leading-relaxed">
            El disyuntor (Circuit Breaker) de **Resilience4j** detendrá el tráfico temporalmente hacia el servicio externo si la tasa de fallos supera el 50%, evitando la saturación de conexiones y garantizando la resiliencia del sistema.
        </p>
        """

        # Fallback Guides for Repositories (Pages 23-25)
        repo_guide_1 = """
        <h3 class="text-xl font-bold text-slate-800">Acceso a Datos Declarativo con Spring Data JPA</h3>
        <p>Spring Data JPA permite generar consultas complejas mediante la declaración de firmas en la interfaz sin escribir SQL:</p>
        <div class="p-4 rounded-xl border bg-slate-50 text-xs font-sans">
            <strong>Derivación por Nombre de Método:</strong><br>
            Un método llamado <code>findByEmailAndStatus(String email, String status)</code> se traducirá automáticamente en la consulta SQL correspondiente con parámetros tipados.
        </div>
        """

        repo_guide_2 = """
        <h3 class="text-xl font-bold text-slate-800">Paginación y Consultas Dinámicas Optimistas</h3>
        <p>Al listar grandes volúmenes de datos, siempre utiliza parámetros de paginación para proteger la memoria:</p>
        <pre class="bg-slate-900 text-slate-100 rounded-lg p-3 text-[10px] font-mono leading-relaxed">
Page&lt;User&gt; findAllByStatus(String status, Pageable pageable);</pre>
        <p class="text-xs text-slate-600 leading-relaxed mt-2">
            Pasa objetos <code>PageRequest.of(page, size, Sort.by("name"))</code> desde el controlador para paginar dinámicamente.
        </p>
        """

        repo_guide_3 = """
        <h3 class="text-xl font-bold text-slate-800">Bloqueo de Transacciones y Auditoría de Datos</h3>
        <p>Para prevenir problemas de concurrencia al actualizar registros sensibles (como balances o stocks), implementa bloqueos:</p>
        <ul class="list-disc list-inside space-y-1 text-xs text-slate-600">
            <li><strong>Bloqueo Optimista:</strong> Utiliza la anotación <code>@Version</code> en un entero de la entidad para detectar modificaciones simultáneas en base de datos.</li>
            <li><strong>Auditoría Automática:</strong> Usa <code>@CreatedDate</code> y <code>@LastModifiedDate</code> para registrar tiempos de modificación sin intervención manual.</li>
        </ul>
        """

        # Page 26: Tutorial: Add Endpoint
        page_tutorial = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">14. Tutorial: Cómo Añadir un Nuevo Endpoint</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    Sigue esta secuencia estándar para exponer una nueva API en el dominio de la aplicación:
                </p>
                <div class="space-y-4 text-xs">
                    <div>
                        <strong class="text-slate-900">Paso 1: Crea el DTO de Solicitud/Respuesta</strong>
                        <p class="text-slate-500 mt-0.5">
                            Define un Java record en <code class="font-mono font-bold">domain/dto</code> con las validaciones de datos requeridas (usando javax.validation.constraints).
                        </p>
                    </div>
                    <div>
                        <strong class="text-slate-900">Paso 2: Crea el Repositorio JPA</strong>
                        <p class="text-slate-500 mt-0.5">
                            Declara la interfaz en <code class="font-mono font-bold">repository/</code> extendiendo <code class="font-mono font-bold">JpaRepository&lt;Entidad, Long&gt;</code> para acceso automático.
                        </p>
                    </div>
                    <div>
                        <strong class="text-slate-900">Paso 3: Implementa la Lógica en un Servicio</strong>
                        <p class="text-slate-500 mt-0.5">
                            Crea una clase en <code class="font-mono font-bold">service/</code> marcada con <code class="font-mono font-bold">@Service</code> e inyecta el repositorio mediante constructor. Utiliza <code class="font-mono font-bold">@Transactional</code> en métodos de escritura.
                        </p>
                    </div>
                    <div>
                        <strong class="text-slate-950">Paso 4: Expón el Endpoint en un Controlador</strong>
                        <p class="text-slate-500 mt-0.5">
                            Crea una clase en <code class="font-mono font-bold">controller/</code> con <code class="font-mono font-bold">@RestController</code> y define los métodos HTTP correspondientes, inyectando el servicio.
                        </p>
                    </div>
                </div>
                
                <div class="mt-4 border border-slate-200 rounded-xl p-4 bg-slate-50/30 flex justify-center">
                    <div class="mermaid">
                    graph TD
                        Step1[Paso 1: Definir DTO Record] --> Step2[Paso 2: Declarar JpaRepository]
                        Step2 --> Step3[Paso 3: Crear @Service de Negocio]
                        Step3 --> Step4[Paso 4: Declarar @RestController REST]
                        classDef paso fill:#e0f2fe,stroke:#0284c7,stroke-width:2px;
                        class Step1,Step2,Step3,Step4 paso;
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 27: Coding Standards & Quality
        page_guidelines = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">15. Estándares de Codificación, Calidad y Limpieza</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    Para asegurar que la arquitectura se mantenga sana y libre de deuda técnica, los desarrolladores deben acatar los siguientes estándares:
                </p>
                <div class="grid grid-cols-2 gap-4 mt-4 text-xs font-sans">
                    <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                        <h4 class="font-bold text-slate-900 mb-1">Métricas de Complejidad</h4>
                        <p class="text-slate-600 leading-relaxed">
                            Ningún método debe superar una **Complejidad Ciclomática de 10**. Si un método requiere múltiples condiciones, sepáralo en métodos privados.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200 bg-slate-50/50">
                        <h4 class="font-bold text-slate-900 mb-1">Tamaño de Clases</h4>
                        <p class="text-slate-600 leading-relaxed">
                            Las clases de servicios no deben exceder las **400 líneas de código (LOC)**. Fragmenta responsabilidades complejas en submódulos o fábricas.
                        </p>
                    </div>
                </div>
            </div>
        </div>
        """

        # Page 28: Testing Guidelines
        page_testing = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">16. Guía de Pruebas Unitarias y de Integración</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans">
                <p>
                    El proyecto cuenta con un umbral de cobertura mínimo del **80%**. Sigue estos patrones de pruebas:
                </p>
                <div class="space-y-4 mt-4 text-xs font-sans">
                    <div>
                        <strong class="text-slate-900">1. Pruebas Unitarias (Mocking)</strong>
                        <p class="text-slate-500 mt-1">
                            Usa **JUnit 5** y **Mockito** para aislar la clase bajo prueba. Mapea comportamientos simulados de repositorios en servicios sin requerir base de datos activa.
                        </p>
                    </div>
                    <div>
                        <strong class="text-slate-900">2. Pruebas de Integración (Testcontainers)</strong>
                        <p class="text-slate-500 mt-1">
                            Para repositorios y controladores, usa controladores reales de Docker cargados por Testcontainers en JUnit para asegurar que las consultas SQL y migraciones corran correctamente frente a un Postgres real.
                        </p>
                    </div>
                </div>
            </div>
        </div>
        """

        # Consolidated guides pages
        page_guides_ctrl = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">Guías de Diseño: Controladores REST</h2>
            <div class="space-y-6 mt-4">
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {controller_guide_1}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {controller_guide_2}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {controller_guide_3}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {controller_guide_4}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {controller_guide_5}
                </div>
            </div>
        </div>
        """

        page_guides_serv = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">Guías de Diseño: Servicios de Negocio</h2>
            <div class="space-y-6 mt-4">
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {service_guide_1}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {service_guide_2}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {service_guide_3}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {service_guide_4}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {service_guide_5}
                </div>
            </div>
        </div>
        """

        page_guides_repo = f"""
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">Guías de Diseño: Acceso a Datos (Repositorios)</h2>
            <div class="space-y-6 mt-4">
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {repo_guide_1}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {repo_guide_2}
                </div>
                <div class="avoid-break p-5 rounded-xl border border-slate-200 bg-slate-50/50">
                    {repo_guide_3}
                </div>
            </div>
        </div>
        """

        # Generate component pages dynamically
        catalog_pages = []
        catalog_pages.extend(render_components_dynamic(controllers, "11. Catálogo de Controladores", "Controller"))
        catalog_pages.extend(render_components_dynamic(services, "12. Catálogo de Servicios", "Service"))
        catalog_pages.extend(render_components_dynamic(repositories, "13. Catálogo de Repositorios", "Repository"))

        # Page 29: Glossary
        page_glossary = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">17. Glosario Técnico</h2>
            <div class="space-y-4 text-xs text-slate-700 leading-relaxed font-sans block pb-12">
                <dl class="divide-y divide-slate-100">
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono">Controller</dt>
                        <dd class="col-span-2 text-slate-600">Componente encargado de gestionar peticiones HTTP, parsear parámetros y delegar en el servicio de negocio.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono">Service</dt>
                        <dd class="col-span-2 text-slate-600">Clase contenedora de las reglas de negocio primarias. Orquesta accesos a bases de datos y llamadas externas.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono">Repository</dt>
                        <dd class="col-span-2 text-slate-600">Interface que gestiona consultas directas y operaciones CRUD de persistencia con el motor SQL.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono">DTO</dt>
                        <dd class="col-span-2 text-slate-600">Objeto utilizado para encapsular los datos que viajan entre la capa de presentación y la capa de servicios.</dd>
                    </div>
                </dl>
            </div>
        </div>
        """

        # Page 30: FAQ
        page_faq = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">18. FAQ y Respuestas Rápidas</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed font-sans block pb-12">
                <div class="space-y-4 text-xs">
                    <div>
                        <h4 class="font-bold text-indigo-950">&iquest;D&oacute;nde encuentro las credenciales de base de datos?</h4>
                        <p class="text-slate-600 mt-1">
                            Esta guía no afirma credenciales concretas: el análisis estático no las inventa.
                            Busca los ficheros de configuración y variables de entorno declarados por el propio
                            proyecto (por ejemplo, su README o sus ficheros de entorno de ejemplo).
                        </p>
                    </div>
                    <div>
                        <h4 class="font-bold text-indigo-950">&iquest;C&oacute;mo ejecuto las pruebas en local?</h4>
                        <p class="text-slate-600 mt-1">
                            Usa el comando de test que declare la herramienta de build detectada para este
                            repositorio, o el test-runner de tu IDE sobre los tests presentes en el árbol.
                        </p>
                    </div>
                    <div>
                        <h4 class="font-bold text-indigo-950">&iquest;Qu&eacute; hago si obtengo un error de dependencias circulares al arrancar?</h4>
                        <p class="text-slate-600 mt-1">
                            Spring Boot deshabilita las dependencias circulares por defecto en versiones recientes. Revisa qué servicios se están inyectando recíprocamente y desacóplalos usando eventos.
                        </p>
                    </div>
                </div>
            </div>
        </div>
        """

        return "".join([
            cover,
            toc,
            page_welcome,
            page_env_setup,
            page_local_exec,
            page_folders,
            page_layers_desc,
            page_topology,
            page_domain,
            page_uml,
            page_er,
            c4_sections,
            page_apis,
            *catalog_pages,
            page_guides_ctrl,
            page_guides_serv,
            page_guides_repo,
            page_tutorial,
            page_guidelines,
            page_testing,
            page_glossary,
            page_faq
        ])
