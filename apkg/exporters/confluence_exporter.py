"""
APKG - Confluence Storage Format Exporter

Genera documentación en formato Confluence Storage Format (XHTML)
para importar directamente en Atlassian Confluence.
"""

from __future__ import annotations

from typing import Any


def _escape_html(text: str) -> str:
    """Escapa caracteres especiales para HTML/XML."""
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace('"', "&quot;")
        .replace("'", "&#39;")
    )


def _confluence_header(title: str, level: int = 1) -> str:
    """Genera un header de Confluence."""
    return f'<h{level}>{_escape_html(title)}</h{level}>'


def _confluence_paragraph(text: str) -> str:
    """Genera un párrafo de Confluence."""
    return f'<p>{_escape_html(text)}</p>'


def _confluence_code_block(code: str, language: str = "java") -> str:
    """Genera un bloque de código de Confluence."""
    return f'<ac:structured-macro ac:name="code"><ac:parameter ac:name="language">{language}</ac:parameter><ac:plain-text-body><![CDATA[{code}]]></ac:plain-text-body></ac:structured-macro>'


def _confluence_info_panel(title: str, content: str) -> str:
    """Genera un panel de información de Confluence."""
    return f'<ac:structured-macro ac:name="info"><ac:parameter ac:name="title">{_escape_html(title)}</ac:parameter><ac:rich-text-body><p>{_escape_html(content)}</p></ac:rich-text-body></ac:structured-macro>'


def _confluence_warning_panel(title: str, content: str) -> str:
    """Genera un panel de advertencia de Confluence."""
    return f'<ac:structured-macro ac:name="warning"><ac:parameter ac:name="title">{_escape_html(title)}</ac:parameter><ac:rich-text-body><p>{_escape_html(content)}</p></ac:rich-text-body></ac:structured-macro>'


def _confluence_success_panel(title: str, content: str) -> str:
    """Genera un panel de éxito de Confluence."""
    return f'<ac:structured-macro ac:name="tip"><ac:parameter ac:name="title">{_escape_html(title)}</ac:parameter><ac:rich-text-body><p>{_escape_html(content)}</p></ac:rich-text-body></ac:structured-macro>'


def _confluence_table(headers: list[str], rows: list[list[str]]) -> str:
    """Genera una tabla de Confluence."""
    parts = ['<table><tbody>']
    
    # Headers
    parts.append('<tr>')
    for header in headers:
        parts.append(f'<th><p><strong>{_escape_html(header)}</strong></p></th>')
    parts.append('</tr>')
    
    # Rows
    for row in rows:
        parts.append('<tr>')
        for cell in row:
            parts.append(f'<td><p>{_escape_html(str(cell))}</p></td>')
        parts.append('</tr>')
    
    parts.append('</tbody></table>')
    return ''.join(parts)


def _confluence_expand(title: str, content: str) -> str:
    """Genera un macro expand (colapsable) de Confluence."""
    return f'<ac:structured-macro ac:name="expand"><ac:parameter ac:name="title">{_escape_html(title)}</ac:parameter><ac:rich-text-body>{content}</ac:rich-text-body></ac:structured-macro>'


def _confluence_toc() -> str:
    """Genera una tabla de contenidos de Confluence."""
    return '<ac:structured-macro ac:name="toc"><ac:parameter ac:name="maxLevel">3</ac:parameter></ac:structured-macro>'


def _confluence_status(text: str, color: str = "Grey") -> str:
    """Genera un badge de estado de Confluence."""
    return f'<ac:structured-macro ac:name="status"><ac:parameter ac:name="colour">{color}</ac:parameter><ac:parameter ac:name="title">{_escape_html(text)}</ac:parameter></ac:structured-macro>'


class ConfluenceExporter:
    """
    Exportador a formato Confluence Storage Format (XHTML).
    
    Genera documentación compatible con Atlassian Confluence que puede
    ser importada directamente o pegada en el editor.
    """

    def export(self, model: dict[str, Any]) -> str:
        """
        Exporta el modelo a formato Confluence Storage Format.
        
        Args:
            model: Modelo de análisis de APKG
            
        Returns:
            String en formato Confluence Storage Format (XHTML)
        """
        metadata = model.get("metadata", {})
        entities = model.get("entities", {})
        statistics = model.get("statistics", {})
        architecture = model.get("architecture_analysis", {})
        
        parts = []
        
        # Título principal
        project_name = metadata.get("project_name", "Proyecto")
        parts.append(_confluence_header(f"Análisis de Arquitectura: {project_name}", 1))
        
        # Panel de información general
        summary = f"Proyecto analizado con APKG el {metadata.get('timestamp', 'fecha desconocida')}. "
        summary += f"Contiene {statistics.get('total_entities', 0)} entidades en {statistics.get('total_files', 0)} archivos."
        parts.append(_confluence_info_panel("Resumen del Análisis", summary))
        
        # Tabla de contenidos
        parts.append(_confluence_toc())
        
        # Sección de overview
        parts.append(self._export_overview(metadata, statistics, architecture))
        
        # Sección de arquitectura
        if architecture:
            parts.append(self._export_architecture_score(architecture))
        
        # Sección de entidades por tipo
        parts.append(self._export_controllers(entities.get("controllers", [])))
        parts.append(self._export_services(entities.get("services", [])))
        parts.append(self._export_repositories(entities.get("repositories", [])))
        parts.append(self._export_dtos(entities.get("dtos", [])))
        
        # Sección de insights y recomendaciones
        if architecture:
            parts.append(self._export_insights(architecture))
        
        return '\n\n'.join(parts)

    def _export_overview(self, metadata: dict[str, Any], statistics: dict[str, Any], architecture: dict[str, Any]) -> str:
        """Exporta la sección de overview."""
        parts = [_confluence_header("Overview del Proyecto", 2)]
        
        # Información del proyecto
        rows = [
            ["Nombre", metadata.get("project_name", "—")],
            ["Lenguaje", metadata.get("language", "—")],
            ["Framework", ", ".join(metadata.get("frameworks", []))],
            ["Build Tool", metadata.get("build_tool", "—")],
            ["Total Archivos", str(statistics.get("total_files", 0))],
            ["Total Líneas", str(statistics.get("total_lines", 0))],
            ["Total Entidades", str(statistics.get("total_entities", 0))],
        ]
        
        if architecture.get("has_enriched_analysis"):
            score = architecture.get("score", {})
            rows.append(["Score de Arquitectura", f"{score.get('overall', 0)}/100 {_confluence_status(score.get('grade', 'N/A'), self._grade_color(score.get('grade')))}"])
        
        parts.append(_confluence_table(["Propiedad", "Valor"], rows))
        
        return '\n'.join(parts)

    def _export_architecture_score(self, architecture: dict[str, Any]) -> str:
        """Exporta el score de arquitectura."""
        parts = [_confluence_header("Análisis de Arquitectura", 2)]
        
        if not architecture.get("has_enriched_analysis"):
            parts.append(_confluence_paragraph("No hay análisis enriquecido disponible."))
            return '\n'.join(parts)
        
        score = architecture.get("score", {})
        
        # Panel con el score general
        score_text = f"Score General: {score.get('overall', 0)}/100 - Grade {score.get('grade', 'N/A')}"
        parts.append(_confluence_success_panel("Score de Arquitectura", score_text))
        
        # Tabla de dimensiones
        dimensions = score.get("dimensions", {})
        dim_rows = [
            ["Maintainability", f"{dimensions.get('maintainability', 0)}/100"],
            ["Modularity", f"{dimensions.get('modularity', 0)}/100"],
            ["Complexity", f"{dimensions.get('complexity', 0)}/100"],
            ["Layering", f"{dimensions.get('layering', 0)}/100"],
            ["Coupling", f"{dimensions.get('coupling', 0)}/100"],
        ]
        
        parts.append(_confluence_header("Dimensiones del Score", 3))
        parts.append(_confluence_table(["Dimensión", "Score"], dim_rows))
        
        # Smells detectados
        smells = architecture.get("smells", {})
        all_smells = smells.get("all_detected", [])
        
        if all_smells:
            parts.append(self._export_smells(all_smells))
        
        return '\n'.join(parts)

    def _export_smells(self, smells: list[dict[str, Any]]) -> str:
        """Exporta los smells detectados."""
        parts = [_confluence_header("Architecture Smells Detectados", 3)]
        
        # Agrupar por severidad
        by_severity = {"critical": [], "high": [], "medium": [], "low": []}
        for smell in smells:
            severity = smell.get("severity", "low")
            by_severity.get(severity, []).append(smell)
        
        for severity in ["critical", "high", "medium", "low"]:
            severity_smells = by_severity.get(severity, [])
            if not severity_smells:
                continue
            
            title = f"{severity.upper()} ({len(severity_smells)})"
            
            smell_rows = []
            for smell in severity_smells[:10]:  # Limitar a 10 por severidad
                smell_rows.append([
                    smell.get("type", "Unknown"),
                    ", ".join(smell.get("entities", [])[:3]),
                    smell.get("description", "—")
                ])
            
            content = _confluence_table(["Tipo", "Entidades Afectadas", "Descripción"], smell_rows)
            parts.append(_confluence_expand(title, content))
        
        return '\n'.join(parts)

    def _export_controllers(self, controllers: list[dict[str, Any]]) -> str:
        """Exporta la sección de controllers."""
        if not controllers:
            return ""
        
        parts = [_confluence_header(f"Controllers ({len(controllers)})", 2)]
        
        rows = []
        for ctrl in controllers:
            methods = ctrl.get("methods", [])
            # Asegurar que methods es una lista de dicts
            if not isinstance(methods, list):
                methods = []
            
            methods_count = len(methods)
            endpoints_count = sum(1 for m in methods if isinstance(m, dict) and m.get("httpMethod"))
            
            rows.append([
                ctrl.get("name", "Unknown"),
                ctrl.get("annotation", "—"),
                str(methods_count),
                str(endpoints_count),
                ctrl.get("file", "—")
            ])
        
        parts.append(_confluence_table(
            ["Nombre", "Anotación", "Métodos", "Endpoints", "Archivo"],
            rows
        ))
        
        return '\n'.join(parts)

    def _export_services(self, services: list[dict[str, Any]]) -> str:
        """Exporta la sección de services."""
        if not services:
            return ""
        
        parts = [_confluence_header(f"Services ({len(services)})", 2)]
        
        rows = []
        for svc in services:
            methods = svc.get("methods", [])
            if not isinstance(methods, list):
                methods = []
            
            methods_count = len(methods)
            deps_count = len(svc.get("dependencies", []))
            
            rows.append([
                svc.get("name", "Unknown"),
                svc.get("annotation", "—"),
                str(methods_count),
                str(deps_count),
                "Sí" if svc.get("transactional") else "No"
            ])
        
        parts.append(_confluence_table(
            ["Nombre", "Anotación", "Métodos", "Dependencias", "Transactional"],
            rows
        ))
        
        return '\n'.join(parts)

    def _export_repositories(self, repositories: list[dict[str, Any]]) -> str:
        """Exporta la sección de repositories."""
        if not repositories:
            return ""
        
        parts = [_confluence_header(f"Repositories ({len(repositories)})", 2)]
        
        rows = []
        for repo in repositories:
            custom_methods = len(repo.get("customMethods", []))
            
            rows.append([
                repo.get("name", "Unknown"),
                repo.get("entity", "—"),
                str(custom_methods),
                repo.get("file", "—")
            ])
        
        parts.append(_confluence_table(
            ["Nombre", "Entidad", "Custom Methods", "Archivo"],
            rows
        ))
        
        return '\n'.join(parts)

    def _export_dtos(self, dtos: list[dict[str, Any]]) -> str:
        """Exporta la sección de DTOs."""
        if not dtos:
            return ""
        
        parts = [_confluence_header(f"DTOs ({len(dtos)})", 2)]
        
        rows = []
        for dto in dtos:
            fields_count = len(dto.get("fields", []))
            
            rows.append([
                dto.get("name", "Unknown"),
                str(fields_count),
                dto.get("file", "—")
            ])
        
        parts.append(_confluence_table(
            ["Nombre", "Campos", "Archivo"],
            rows
        ))
        
        return '\n'.join(parts)

    def _export_insights(self, architecture: dict[str, Any]) -> str:
        """Exporta insights y recomendaciones."""
        insights = architecture.get("insights", [])
        if not insights or not isinstance(insights, list):
            return ""
        
        # Filtrar solo dicts válidos
        valid_insights = [i for i in insights if isinstance(i, dict)]
        if not valid_insights:
            return ""
        
        parts = [_confluence_header("Insights y Recomendaciones", 2)]
        
        # Agrupar por prioridad
        high_priority = [i for i in valid_insights if i.get("priority") == "high"]
        medium_priority = [i for i in valid_insights if i.get("priority") == "medium"]
        low_priority = [i for i in valid_insights if i.get("priority") == "low"]
        
        for priority_label, priority_insights in [
            ("Alta Prioridad", high_priority),
            ("Prioridad Media", medium_priority),
            ("Baja Prioridad", low_priority)
        ]:
            if not priority_insights:
                continue
            
            parts.append(_confluence_header(priority_label, 3))
            
            for insight in priority_insights[:5]:  # Limitar a 5 por prioridad
                title = insight.get("category", "Insight")
                content_parts = [
                    f"<p><strong>Descripción:</strong> {_escape_html(insight.get('description', '—'))}</p>",
                    f"<p><strong>Recomendación:</strong> {_escape_html(insight.get('recommendation', '—'))}</p>",
                    f"<p><strong>Confianza:</strong> {insight.get('confidence', 0)}%</p>"
                ]
                
                affected = insight.get("affected_entities", [])
                if affected:
                    content_parts.append(f"<p><strong>Entidades afectadas:</strong> {_escape_html(', '.join(affected[:5]))}</p>")
                
                parts.append(_confluence_info_panel(title, '\n'.join(content_parts)))
        
        return '\n'.join(parts)

    def _grade_color(self, grade: str) -> str:
        """Devuelve el color de Confluence para un grade."""
        colors = {
            "A": "Green",
            "B": "Blue",
            "C": "Yellow",
            "D": "Red",
            "F": "Red"
        }
        return colors.get(grade, "Grey")
