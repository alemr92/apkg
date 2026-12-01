"""Interactive self-contained HTML architecture report with dark/light toggle."""

from __future__ import annotations

from dataclasses import dataclass
from html import escape
from typing import Any


@dataclass(frozen=True, slots=True)
class InteractiveHTMLExporter:
    """Export a standalone filterable HTML report with dark/light theme support."""

    def export(self, model: dict[str, Any]) -> str:
        project_name = str(
            (model.get("metadata") or {}).get("project_name")
            or model.get("project_name")
            or "APKG"
        )
        arch = model.get("architecture_analysis") or {}
        score = (arch.get("score") or {}).get("overall") or 0
        grade = (arch.get("score") or {}).get("grade") or "—"
        smells = (model.get("smell_analysis") or {}).get("smells") or []

        entities_obj = model.get("entities") or {}
        entity_rows: list[str] = []
        for bucket in ("controllers", "services", "repositories", "dtos", "classes"):
            for ent in entities_obj.get(bucket) or []:
                if not isinstance(ent, dict):
                    continue
                name = escape(str(ent.get("name") or ""))
                pkg = escape(str(ent.get("package") or "—"))
                deps = len(ent.get("dependencies") or [])
                entity_rows.append(
                    f'<tr data-search="{name.lower()} {bucket} {pkg.lower()}">'
                    f"<td><code>{name}</code></td><td>{escape(bucket)}</td>"
                    f"<td><code>{pkg}</code></td><td>{deps}</td></tr>"
                )

        smell_rows: list[str] = []
        for s in smells:
            if not isinstance(s, dict):
                continue
            sev = escape(str(s.get("severity") or "medium").upper())
            rule = escape(str(s.get("type") or "finding"))
            ent = escape(str(s.get("entity") or ""))
            desc = escape(str(s.get("description") or ""))
            smell_rows.append(
                f"<tr><td><strong>{sev}</strong></td><td><code>{rule}</code></td>"
                f"<td><code>{ent}</code></td><td>{desc}</td></tr>"
            )

        return f"""<!doctype html>
<html lang="es" data-theme="dark">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>APKG Report · {escape(project_name)}</title>
  <style>
    :root {{ --bg: #0b1210; --card: #121d1a; --fg: #edf2f0; --muted: #93a39d; --border: #23332d; --accent: #e9c46a; }}
    html[data-theme="light"] {{ --bg: #f8fafc; --card: #ffffff; --fg: #0f172a; --muted: #475569; --border: #e2e8f0; --accent: #9a6f13; }}
    body {{ font-family: system-ui, -apple-system, sans-serif; background: var(--bg); color: var(--fg); margin: 0; padding: 2rem; }}
    .wrap {{ max-width: 1100px; margin: 0 auto; }}
    header {{ display: flex; justify-content: space-between; align-items: center; gap: 1rem; flex-wrap: wrap; margin-bottom: 1.5rem; }}
    .card {{ background: var(--card); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem; margin-bottom: 1.25rem; }}
    .btn {{ background: var(--card); color: var(--fg); border: 1px solid var(--border); padding: 0.5rem 0.9rem; border-radius: 8px; cursor: pointer; font-weight: 600; }}
    input {{ width: 100%; max-width: 360px; padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid var(--border); background: var(--bg); color: var(--fg); margin-bottom: 0.75rem; }}
    table {{ width: 100%; border-collapse: collapse; font-size: 0.9rem; }}
    th, td {{ border-bottom: 1px solid var(--border); padding: 0.55rem 0.65rem; text-align: left; }}
    th {{ color: var(--muted); font-size: 0.78rem; text-transform: uppercase; letter-spacing: 0.05em; }}
  </style>
</head>
<body>
  <div class="wrap">
    <header>
      <div>
        <h1 style="margin:0">{escape(project_name)}</h1>
        <p style="margin:0.25rem 0 0;color:var(--muted)">Score: <strong style="color:var(--accent)">{escape(str(score))}</strong> ({escape(str(grade))}) · Hallazgos: <strong>{len(smell_rows)}</strong></p>
      </div>
      <button class="btn" id="theme-toggle" type="button">Cambiar tema</button>
    </header>

    <section class="card">
      <h2 style="margin-top:0">Inventario de componentes ({len(entity_rows)})</h2>
      <input id="filter-input" type="search" placeholder="Filtrar componentes por nombre, capa o paquete..." />
      <table>
        <thead><tr><th>Nombre</th><th>Capa</th><th>Paquete</th><th>Dependencias</th></tr></thead>
        <tbody id="entity-body">{"".join(entity_rows) or "<tr><td colspan='4'>Sin entidades</td></tr>"}</tbody>
      </table>
    </section>

    <section class="card">
      <h2 style="margin-top:0">Hallazgos y Smells ({len(smell_rows)})</h2>
      <table>
        <thead><tr><th>Severidad</th><th>Regla</th><th>Entidad</th><th>Descripción</th></tr></thead>
        <tbody>{"".join(smell_rows) or "<tr><td colspan='4'>Sin hallazgos</td></tr>"}</tbody>
      </table>
    </section>
  </div>
  <script>
    const root = document.documentElement;
    document.getElementById('theme-toggle').addEventListener('click', () => {{
      root.setAttribute('data-theme', root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark');
    }});
    document.getElementById('filter-input').addEventListener('input', (e) => {{
      const q = e.target.value.trim().toLowerCase();
      document.querySelectorAll('#entity-body tr[data-search]').forEach((row) => {{
        row.style.display = !q || row.getAttribute('data-search').includes(q) ? '' : 'none';
      }});
    }});
  </script>
</body>
</html>
"""
