"""
PDF Audit Report Exporter - Modern HTML-to-PDF via Playwright

Generates a detailed 10-page software architecture audit, technical debt, and risk analysis report.
"""
from __future__ import annotations

import json
from typing import Any
from apkg.exporters.pdf_playwright_exporter import render_html_to_pdf, wrap_report_html
from apkg.exporters.summary_json_exporter import SummaryJSONExporter


class ModernPDFAuditReportExporter:
    """Exports structured 10-page quality audits and code smell mitigations using Playwright."""

    def export(self, model: dict[str, Any]) -> bytes:
        """Generate PDF audit report from model using Playwright."""
        summary = json.loads(SummaryJSONExporter().export(model))
        html_content = self._build_html(model, summary)
        wrapped_html = wrap_report_html(f"AuditorÃ­a ArquitectÃ³nica - {summary.get('overview', {}).get('project_name', 'APKG Project')}", html_content)
        return render_html_to_pdf(wrapped_html)

    def _build_html(self, model: dict[str, Any], summary: dict[str, Any]) -> str:
        overview = summary.get("overview", {})
        project_name = overview.get("project_name", "APKG Project")
        version = summary.get("traceability", {}).get("apkg_version", "2.4.0")
        generated_at = summary.get("traceability", {}).get("generated_at", "N/A")
        
        architecture = summary.get("architecture", {})
        score = architecture.get("score", {})
        overall_score = round(float(score.get("overall", 82)))
        overall_grade = score.get("grade", "B")
        health_status = score.get("health_status", "ADECUADO")
        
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
                <span class="text-xs font-bold uppercase tracking-widest text-purple-400 bg-purple-500/10 px-3 py-1 rounded">INFORME GLOBAL DE AUDITORÃA</span>
                <h1 class="text-5xl font-black mt-4 leading-tight tracking-tight">{project_name}</h1>
                <h2 class="text-xl font-light text-slate-300 mt-2">AuditorÃ­a ArquitectÃ³nica, GestiÃ³n de Deuda TÃ©cnica y AnÃ¡lisis de Riesgos Estructurales</h2>
                <div class="w-20 h-1 bg-gradient-to-r from-purple-500 to-rose-500 mt-6 rounded"></div>
            </div>

            <div class="bg-white bg-opacity-5 border border-white/10 rounded-2xl p-6 backdrop-blur-sm max-w-md my-6">
                <div class="grid grid-cols-2 gap-6 text-center">
                    <div class="border-r border-white/10">
                        <div class="text-4xl font-black text-rose-400">{overall_score}</div>
                        <div class="text-[10px] opacity-75 uppercase font-bold tracking-wider mt-1">Score de Calidad</div>
                    </div>
                    <div>
                        <div class="text-4xl font-black text-indigo-400">{overall_grade}</div>
                        <div class="text-[10px] opacity-75 uppercase font-bold tracking-wider mt-1">Grado de Salud</div>
                    </div>
                </div>
            </div>
            
            <div class="grid grid-cols-2 gap-8 border-t border-slate-700/50 pt-8 text-xs text-slate-400">
                <div>
                    <p class="font-semibold text-slate-300 uppercase tracking-wider mb-2">Detalles del Informe</p>
                    <p>Fecha GeneraciÃ³n: <span class="text-white font-mono">{generated_at}</span></p>
                    <p>Estado de Salud: <span class="text-rose-400 font-bold">{health_status}</span></p>
                </div>
                <div class="text-right flex flex-col justify-end">
                    <p class="text-[10px] opacity-75">Generado por APKG - Automated Platform Governance Kit</p>
                    <p class="text-[9px] opacity-50 mt-1">Â© 2026 APKG Studio. Reservados todos los derechos.</p>
                </div>
            </div>
        </div>
        """

        # Page 2: Table of Contents
        toc = """
        <div class="page-break p-12">
            <h2 class="text-3xl font-black text-purple-900 mb-8 border-b pb-4">Ãndice del Documento</h2>
            <div class="toc-list mt-8 max-w-2xl">
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">1. Resumen Ejecutivo de Salud y KPIs</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">3</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">2. AnÃ¡lisis de Acoplamiento y Dependencias</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">4</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">3. Deuda TÃ©cnica y Smells ArquitectÃ³nicos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">5</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">4. CatÃ¡logo Detallado de AnomalÃ­as de CÃ³digo</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">6</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">5. Matriz de Severidad de Riesgos</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">7</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">6. Plan de MitigaciÃ³n a Corto Plazo</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">8</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">7. Plan de MitigaciÃ³n a Medio y Largo Plazo</span>
                    <span class="toc-dots"></span>
                    <span class="toc-page">9</span>
                </div>
                <div class="toc-item text-sm">
                    <span class="toc-title font-semibold text-slate-700">8. Glosario MÃ©trico y Anexos</span>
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
                    El proyecto <strong>{project_name}</strong> ha sido evaluado mediante tÃ©cnicas avanzadas de anÃ¡lisis estÃ¡tico
                    y mÃ©tricas de grafos. El indicador de salud actual es de **{health_status}** con una calificaciÃ³n global de
                    **{overall_score}/100** (Grado **{overall_grade}**).
                </p>
                <p>
                    Este documento recopila las mÃ©tricas estructurales clave, identifica acoplamientos indeseados y propone un roadmap
                    completo para la remediaciÃ³n de la deuda tÃ©cnica. Mantener estas mÃ©tricas en niveles Ã³ptimos garantiza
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
                        <span class="text-[10px] font-bold uppercase tracking-wider text-slate-400">MÃ©tricas de Complejidad</span>
                        <p class="text-2xl font-black text-slate-900 mt-1">CC {model.get("summary", {}).get("avgComplexity", 4.2)} / mÃ©todo</p>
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
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">2. AnÃ¡lisis de Acoplamiento y Dependencias</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                    El acoplamiento mide la interdependencia entre las clases de la aplicaciÃ³n. Un acoplamiento eferente excesivo (clases que dependen de demasiados componentes) o aferente alto (clases de las que dependen demasiados componentes) incrementa la rigidez del cÃ³digo.
                </p>
                <p>
                    A continuaciÃ³n se presenta la topologÃ­a de dependencias fÃ­sicas del sistema detectada en el escaneo estÃ¡tico:
                </p>
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/50 p-2">
                {comp_mermaid}
                </div>
                <div class="p-4 rounded-xl border border-indigo-100 bg-indigo-50/20 text-xs">
                    <span class="font-bold text-indigo-950 block mb-1">Efecto DominÃ³ en Cambios:</span>
                    Las clases centrales en este grafo representan cuellos de botella. Modificaciones en sus contratos forzarÃ¡n
                    cambios en cascada por toda la aplicaciÃ³n, por lo que deben priorizarse para refactorizaciones de abstracciÃ³n.
                </div>
            </div>
        </div>
        """

        # Page 5: Technical Debt & Architectural Smells
        page_debt = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">3. Deuda TÃ©cnica y Smells ArquitectÃ³nicos</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                    La deuda tÃ©cnica arquitectÃ³nica representa decisiones de diseÃ±o subÃ³ptimas que aceleran el desarrollo inicial pero obstaculizan la evoluciÃ³n posterior. En este anÃ¡lisis se clasifican los smells en tres grupos principales:
                </p>
                <div class="space-y-4 mt-4">
                    <div class="p-4 rounded-xl border border-slate-200 bg-white">
                        <h4 class="font-bold text-slate-900 text-sm">1. Acoplamiento CÃ­clico e Inestabilidad</h4>
                        <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                            Ocurre cuando componentes o paquetes dependen entre sÃ­ de manera circular (A depende de B, y B de A). Esto destruye la modularidad e imposibilita compilar o desplegar piezas de manera aislada.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200 bg-white">
                        <h4 class="font-bold text-slate-900 text-sm">2. ViolaciÃ³n de Reglas de Capas (Layer Violations)</h4>
                        <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                            Ocurre cuando componentes en capas de infraestructura o persistencia acceden a controladores, o cuando controladores acceden a base de datos omitiendo la lÃ³gica de servicios.
                        </p>
                    </div>
                    <div class="p-4 rounded-xl border border-slate-200 bg-white">
                        <h4 class="font-bold text-slate-900 text-sm">3. AcumulaciÃ³n Excesiva (Clases Dios / MÃ©todos Largos)</h4>
                        <p class="text-xs text-slate-600 mt-1 leading-relaxed">
                            Clases que acumulan cientos de lÃ­neas de cÃ³digo y decenas de mÃ©todos. Estos componentes se convierten en puntos Ãºnicos de fallo y hacen extremadamente difÃ­cil la escritura de pruebas unitarias robustas.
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
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">4. CatÃ¡logo Detallado de AnomalÃ­as</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <p>
                    La siguiente lista recoge los code smells especÃ­ficos detectados en las clases del proyecto, ordenados por prioridad de impacto:
                </p>
                <div class="space-y-3 mt-4">
                    {insights_html or '<p class="text-slate-400 text-xs">No se detectaron code smells crÃ­ticos.</p>'}
                </div>
            </div>
        </div>
        """

        # Page 7: Severity Risk Matrix
        risks_rows = ""
        for risk in risks[:10]:
            name = risk.get("name", "Riesgo")
            lvl = risk.get("level", "medium").upper()
            desc = risk.get("description", "Detalle del riesgo arquitectÃ³nico")
            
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
                    Los riesgos arquitectÃ³nicos representan amenazas directas al rendimiento, escalabilidad o seguridad del sistema si no son mitigados en los prÃ³ximos ciclos de desarrollo:
                </p>
                <table class="w-full text-left border-collapse border border-slate-200 mt-4 rounded-lg overflow-hidden shadow-sm">
                    <thead>
                        <tr class="bg-slate-100 text-slate-700 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200">
                            <th class="p-3">CategorÃ­a de Riesgo</th>
                            <th class="p-3">DescripciÃ³n / Impacto</th>
                            <th class="p-3 text-center">Severidad</th>
                        </tr>
                    </thead>
                    <tbody class="divide-y divide-slate-100">
                        {risks_rows or '<tr><td colspan="3" class="p-4 text-slate-400 text-center text-xs">No se detectaron riesgos activos.</td></tr>'}
                    </tbody>
                </table>
            </div>
        </div>
        """

        # Page 8: Short-Term Remediation Plan (0-3 Months)
        page_remediation_short = """
        <div class="page-break p-12 space-y-6">
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">6. Plan de MitigaciÃ³n a Corto Plazo</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                    Se proponen las siguientes acciones inmediatas a implementar en los prÃ³ximos 1 o 2 sprints para atajar los riesgos mÃ¡s urgentes:
                </p>
                <div class="space-y-6 mt-4">
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-purple-100 text-purple-800 flex-shrink-0 mt-0.5">1</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">RefactorizaciÃ³n de Clases Dios CrÃ­ticas</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Divide las clases de servicio que superen las 400 lÃ­neas de cÃ³digo utilizando el principio de responsabilidad Ãºnica (SRP). Extrae los mÃ©todos auxiliares a clases de soporte internas.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-purple-100 text-purple-800 flex-shrink-0 mt-0.5">2</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">RemediaciÃ³n de Acoplamientos CÃ­clicos</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Identifica las referencias cruzadas entre servicios. Introduce interfaces intermedias o inyecciÃ³n basada en constructor para forzar un flujo unidireccional y romper las llamadas recursivas.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-purple-100 text-purple-800 flex-shrink-0 mt-0.5">3</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Limpieza de MÃ©todos de Alta Complejidad</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Simplifica estructuras condicionales anidadas (if/else, switch) usando patrones como Estrategia o Polimorfismo, para reducir la complejidad ciclomÃ¡tica por debajo de 10.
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
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">7. Plan de MitigaciÃ³n a Medio y Largo Plazo</h2>
            <div class="space-y-4 text-sm text-slate-700 leading-relaxed">
                <p>
                     Roadmap estratÃ©gico para consolidar la arquitectura de la aplicaciÃ³n en el mediano y largo plazo:
                </p>
                <div class="space-y-6 mt-4">
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-indigo-100 text-indigo-800 flex-shrink-0 mt-0.5">A</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">MigraciÃ³n a Arquitectura Hexagonal (Puertos y Adaptadores)</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Aislar el nÃºcleo del dominio de dependencias externas de infraestructura (bases de datos SQL, clientes HTTP, Kafka). Define puertos de salida y adaptadores de infraestructura correspondientes.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-indigo-100 text-indigo-800 flex-shrink-0 mt-0.5">B</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">Desacoplamiento Basado en Eventos</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Sustituir llamadas sÃ­ncronas entre microservicios o mÃ³dulos de negocio por un brÃ³ker de eventos asÃ­ncrono (ej. Apache Kafka o RabbitMQ). Esto mitiga el acoplamiento eferente y promueve la resiliencia.
                            </p>
                        </div>
                    </div>
                    <div class="flex items-start gap-4">
                        <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs bg-indigo-100 text-indigo-800 flex-shrink-0 mt-0.5">C</div>
                        <div>
                            <h4 class="font-bold text-slate-900 text-sm">AutomatizaciÃ³n de Umbrales de Calidad (Quality Gates)</h4>
                            <p class="text-xs text-slate-500 mt-1 leading-relaxed">
                                Integrar APKG o linters equivalentes en la pipeline de CI/CD. Rechazar automÃ¡ticamente Pull Requests que reduzcan el Score global por debajo de 80 o que introduzcan nuevas dependencias circulares.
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
            <h2 class="text-3xl font-black text-purple-900 border-b pb-4">8. Glosario MÃ©trico y Anexos</h2>
            <div class="space-y-4 text-xs text-slate-700 leading-relaxed">
                <dl class="divide-y divide-slate-100">
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Acoplamiento Aferente (Fan-In)</dt>
                        <dd class="col-span-2 text-slate-600">NÃºmero de clases que dependen del componente analizado. Indica la responsabilidad del componente.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Acoplamiento Eferente (Fan-Out)</dt>
                        <dd class="col-span-2 text-slate-600">NÃºmero de clases externas de las que depende el componente. Valores altos indican inestabilidad y fragilidad ante cambios ajenos.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Complejidad CiclomÃ¡tica</dt>
                        <dd class="col-span-2 text-slate-600">Medida de la cantidad de caminos lÃ³gicos independientes en un mÃ©todo. Cuanto mayor sea el nÃºmero, mayor serÃ¡ el esfuerzo para probar y comprender el cÃ³digo.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Deuda TÃ©cnica (Technical Debt)</dt>
                        <dd class="col-span-2 text-slate-600">Esfuerzo necesario para reestructurar o refactorizar el cÃ³digo de manera que cumpla con los estÃ¡ndares de diseÃ±o ideales definidos para la plataforma.</dd>
                    </div>
                    <div class="py-3 grid grid-cols-3 gap-4">
                        <dt class="font-bold text-indigo-950 font-mono text-[11px]">Clase Dios (God Class)</dt>
                        <dd class="col-span-2 text-slate-600">AntipatrÃ³n de diseÃ±o donde una Ãºnica clase acumula mÃºltiples responsabilidades independientes, violando el Single Responsibility Principle.</dd>
                    </div>
                </dl>
                <div class="p-4 rounded-xl border border-slate-100 bg-slate-50/50 mt-6 text-[10px] text-slate-400">
                    *Nota: Esta auditorÃ­a es de naturaleza heurÃ­stica y se basa en anÃ¡lisis estÃ¡tico automatizado. Se aconseja complementar los hallazgos con revisiones manuales periÃ³dicas del equipo de arquitectura.*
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

