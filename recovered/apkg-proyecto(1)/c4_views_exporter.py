"""
C4 Views PDF Export Helper - Añade diagramas C4 a informes PDF.

Genera todas las vistas C4 en formato Mermaid para incluirlas
en los informes PDF generados con Playwright.
"""

from __future__ import annotations

from typing import Any

from apkg.architecture_views import (
    discover_generators,
    get_registry,
    ViewExportEngine,
)


def generate_c4_views_mermaid(model: dict[str, Any]) -> dict[str, str]:
    """
    Genera todas las vistas C4 en formato Mermaid.

    Returns:
        Dict con {nombre_vista: mermaid_string}
    """
    discover_generators()
    registry = get_registry()
    engine = ViewExportEngine()

    views: dict[str, str] = {}
    for view_gen in registry.get_all():
        try:
            view = view_gen.generate(model)
            mermaid_code = engine.to_mermaid(view)
            views[view_gen.get_title()] = mermaid_code
        except Exception:
            views[view_gen.get_title()] = "graph TB\n    A[Error generando vista]"
    return views


def build_c4_views_html(model: dict[str, Any]) -> str:
    """
    Construye el HTML de las vistas C4 para incrustar en PDF.

    Returns:
        String HTML con todas las vistas
    """
    views = generate_c4_views_mermaid(model)

    html_parts = []
    for idx, (title, mermaid_code) in enumerate(views.items()):
        html_parts.append(f"""
        <div class="page-break landscape-page p-12 space-y-6">
            <h2 class="text-3xl font-black text-indigo-900 border-b pb-4">{idx + 1}. {title}</h2>
            <div class="space-y-4 text-sm text-slate-700">
                <div class="mermaid justify-center flex py-4 border rounded-xl bg-slate-50/30">
                {mermaid_code}
                </div>
            </div>
        </div>
        """)

    return "\n".join(html_parts)
