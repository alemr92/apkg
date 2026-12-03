"""Per-application / bounded-context architectural dossier exporter."""

from __future__ import annotations

from dataclasses import dataclass
from html import escape
from typing import Any


@dataclass(frozen=True, slots=True)
class ApplicationDossierExporter:
    """Generate a focused architectural dossier for a single application or context."""

    def _collect_entities(self, model: dict[str, Any], app_name: str) -> list[dict[str, Any]]:
        needle = app_name.strip().lower()
        entities = model.get("entities") or {}
        matched: list[dict[str, Any]] = []
        for bucket in ("controllers", "services", "repositories", "dtos", "classes", "components"):
            items = entities.get(bucket) or []
            if not isinstance(items, list):
                continue
            for item in items:
                if not isinstance(item, dict):
                    continue
                haystack = " ".join(
                    str(item.get(k) or "")
                    for k in ("application", "bounded_context", "module", "package", "file_path", "name")
                ).lower()
                if not needle or needle in haystack:
                    matched.append({**item, "_bucket": bucket})
        return matched

    def _collect_smells(self, model: dict[str, Any], entity_names: set[str]) -> list[dict[str, Any]]:
        smells = (model.get("smell_analysis") or {}).get("smells")
        if not isinstance(smells, list):
            smells = ((model.get("architecture_analysis") or {}).get("smells_new") or {}).get("detected") or []
        out: list[dict[str, Any]] = []
        for smell in smells:
            if not isinstance(smell, dict):
                continue
            ent = str(smell.get("entity") or "").split(".")[0]
            if not entity_names or ent in entity_names:
                out.append(smell)
        return out

    def export_markdown(self, model: dict[str, Any], app_name: str) -> str:
        project_name = (model.get("metadata") or {}).get("project_name") or model.get("project_name") or "APKG"
        entities = self._collect_entities(model, app_name)
        names = {str(e.get("name") or "") for e in entities if e.get("name")}
        smells = self._collect_smells(model, names)

        lines = [
            f"# Dossier de Arquitectura · {app_name}",
            "",
            f"- **Proyecto:** {project_name}",
            f"- **Componentes analizados:** {len(entities)}",
            f"- **Hallazgos / Smells asociados:** {len(smells)}",
            "",
            "## 1. Inventario de componentes",
            "",
            "| Componente | Capa | Paquete / Módulo | Dependencias |",
            "| --- | --- | --- | --- |",
        ]
        for ent in entities:
            deps = ent.get("dependencies") or []
            lines.append(
                f"| `{ent.get('name', 'Unknown')}` | {ent.get('stereotype') or ent.get('_bucket')} | "
                f"`{ent.get('package') or '—'}` | {len(deps)} |"
            )

        lines.extend(["", "## 2. Hallazgos y puntos de mejora", ""])
        if smells:
            for smell in smells:
                sev = str(smell.get("severity") or "medium").upper()
                lines.append(
                    f"- **[{sev}] `{smell.get('type', 'finding')}` en `{smell.get('entity', '')}`**: "
                    f"{smell.get('description', '')}"
                )
        else:
            lines.append("- Sin hallazgos críticos registrados para esta aplicación.")

        return "\n".join(lines) + "\n"

    def export_html(self, model: dict[str, Any], app_name: str) -> str:
        entities = self._collect_entities(model, app_name)
        names = {str(e.get("name") or "") for e in entities if e.get("name")}
        smells = self._collect_smells(model, names)

        rows = "\n".join(
            f"<tr><td><code>{escape(str(e.get('name', '')))}</code></td>"
            f"<td>{escape(str(e.get('stereotype') or e.get('_bucket')))}</td>"
            f"<td><code>{escape(str(e.get('package') or '—'))}</code></td>"
            f"<td>{len(e.get('dependencies') or [])}</td></tr>"
            for e in entities
        )
        smell_items = "\n".join(
            f"<li><strong>[{escape(str(s.get('severity', 'medium')).upper())}]</strong> "
            f"<code>{escape(str(s.get('type', 'finding')))}</code> en "
            f"<code>{escape(str(s.get('entity', '')))}</code>: {escape(str(s.get('description', '')))}</li>"
            for s in smells
        ) or "<li>Sin hallazgos registrados.</li>"

        return f"""<!doctype html>
<html lang="es">
<head>
  <meta charset="utf-8" />
  <title>Dossier · {escape(app_name)}</title>
  <style>
    body {{ font-family: system-ui, sans-serif; margin: 2rem auto; max-width: 960px; color: #0f172a; background: #f8fafc; }}
    h1, h2 {{ color: #0f172a; }}
    table {{ width: 100%; border-collapse: collapse; margin: 1rem 0; background: #fff; }}
    th, td {{ border: 1px solid #e2e8f0; padding: 0.5rem 0.75rem; text-align: left; font-size: 0.9rem; }}
    th {{ background: #f1f5f9; }}
  </style>
</head>
<body>
  <h1>Dossier de Arquitectura · {escape(app_name)}</h1>
  <p>Componentes: <strong>{len(entities)}</strong> · Hallazgos: <strong>{len(smells)}</strong></p>
  <h2>Componentes</h2>
  <table>
    <thead><tr><th>Nombre</th><th>Capa</th><th>Paquete</th><th>Dependencias</th></tr></thead>
    <tbody>{rows}</tbody>
  </table>
  <h2>Hallazgos y mejoras</h2>
  <ul>{smell_items}</ul>
</body>
</html>
"""
