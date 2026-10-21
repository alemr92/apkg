"""
Advanced Metrics Section for PDF Report.

This module adds cohesion and coupling metrics visualization to the PDF export.
"""

from __future__ import annotations

from typing import Any


def render_advanced_metrics_section(model: dict[str, Any]) -> list[Any]:
    """
    Renderiza la sección de métricas avanzadas (cohesión y acoplamiento).
    
    Args:
        model: Modelo APKG completo
        
    Returns:
        Lista de elementos para agregar al story del PDF
    """
    from reportlab.lib import colors
    from reportlab.platypus import Paragraph, Spacer, Table, TableStyle, PageBreak
    
    # Import PDF styles from main exporter
    try:
        from apkg.exporters.pdf_report_exporter import STYLES, _heading, _escape, DARK, MID, CARD
    except ImportError:
        return []
    
    story = []
    
    # Título de sección
    story.extend(_heading("Métricas Avanzadas de Calidad", "Cohesión y Acoplamiento por Componente", level=0))
    story.append(Spacer(1, 6))
    
    # Descripción
    story.append(Paragraph(
        _escape("Esta sección presenta métricas avanzadas que miden la calidad interna del código:"),
        STYLES["body"]
    ))
    story.append(Spacer(1, 4))
    
    # Explicación de métricas
    metrics_explanation = [
        ("LCOM4", "Lack of Cohesion in Methods 4. Mide cuántos grupos desconectados de métodos hay en una clase. Ideal: 1 (todos los métodos están relacionados)."),
        ("TCC", "Tight Class Cohesion. Porcentaje de pares de métodos que comparten acceso a campos. Ideal: > 0.5"),
        ("Fan-in", "Número de clases que dependen de esta clase. Valores altos indican estabilidad."),
        ("Fan-out", "Número de clases de las que esta clase depende. Valores altos indican inestabilidad."),
        ("Instability", "I = Fan-out / (Fan-in + Fan-out). Rango 0-1. 0 = muy estable, 1 = muy inestable."),
    ]
    
    for metric_name, metric_desc in metrics_explanation:
        story.append(Paragraph(
            f"<b>{_escape(metric_name)}</b>: {_escape(metric_desc)}",
            STYLES["small"]
        ))
        story.append(Spacer(1, 2))
    
    story.append(Spacer(1, 6))
    
    # Obtener clases con métricas
    universal = model.get("universal", {})
    classes = universal.get("classes", [])
    
    classes_with_metrics = []
    for cls in classes:
        if not isinstance(cls, dict):
            continue
        
        cohesion = cls.get("cohesion_metrics", {})
        coupling = cls.get("coupling_metrics", {})
        
        if cohesion or coupling:
            classes_with_metrics.append({
                "name": cls.get("name", "Unknown"),
                "kind": cls.get("kind", "component"),
                "cohesion": cohesion,
                "coupling": coupling
            })
    
    if not classes_with_metrics:
        story.append(Paragraph(
            _escape("No se encontraron métricas avanzadas en el análisis. Asegúrese de ejecutar el análisis con las métricas habilitadas."),
            STYLES["note"]
        ))
        story.append(PageBreak())
        return story
    
    # Tabla de métricas de cohesión
    story.append(Paragraph("<b>Métricas de Cohesión</b>", STYLES["subsection"]))
    story.append(Spacer(1, 4))
    
    cohesion_headers = ["Componente", "Tipo", "LCOM4", "TCC", "Nivel"]
    cohesion_rows = []
    
    for cls_data in classes_with_metrics[:20]:  # Limit to 20 to avoid huge tables
        cohesion = cls_data.get("cohesion", {})
        if cohesion:
            cohesion_rows.append([
                cls_data["name"],
                cls_data["kind"],
                str(cohesion.get("lcom4", "N/A")),
                f"{cohesion.get('tcc', 0):.3f}",
                cohesion.get("cohesion_level", "unknown")
            ])
    
    if cohesion_rows:
        cohesion_table_data = [[Paragraph(_escape(h), STYLES["table_header"]) for h in cohesion_headers]]
        for row in cohesion_rows:
            cohesion_table_data.append([Paragraph(_escape(str(cell)), STYLES["small"]) for cell in row])
        
        cohesion_table = Table(cohesion_table_data, colWidths=[60, 35, 20, 25, 35])
        cohesion_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("GRID", (0, 0), (-1, -1), 0.5, CARD),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))
        story.append(cohesion_table)
        story.append(Spacer(1, 8))
    
    # Tabla de métricas de acoplamiento
    story.append(Paragraph("<b>Métricas de Acoplamiento</b>", STYLES["subsection"]))
    story.append(Spacer(1, 4))
    
    coupling_headers = ["Componente", "Fan-in", "Fan-out", "Instability", "Estabilidad"]
    coupling_rows = []
    
    for cls_data in classes_with_metrics[:20]:
        coupling = cls_data.get("coupling", {})
        if coupling:
            coupling_rows.append([
                cls_data["name"],
                str(coupling.get("fan_in", "N/A")),
                str(coupling.get("fan_out", "N/A")),
                f"{coupling.get('instability', 0):.3f}",
                coupling.get("stability_level", "unknown")
            ])
    
    if coupling_rows:
        coupling_table_data = [[Paragraph(_escape(h), STYLES["table_header"]) for h in coupling_headers]]
        for row in coupling_rows:
            coupling_table_data.append([Paragraph(_escape(str(cell)), STYLES["small"]) for cell in row])
        
        coupling_table = Table(coupling_table_data, colWidths=[60, 25, 25, 30, 35])
        coupling_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("GRID", (0, 0), (-1, -1), 0.5, CARD),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))
        story.append(coupling_table)
        story.append(Spacer(1, 8))
    
    # Análisis de Main Sequence
    story.append(Paragraph("<b>Análisis de Secuencia Principal</b>", STYLES["subsection"]))
    story.append(Spacer(1, 4))
    story.append(Paragraph(
        _escape("La Main Sequence es la línea ideal donde Abstractness + Instability = 1. Componentes cercanos a esta línea tienen buen balance."),
        STYLES["note"]
    ))
    story.append(Spacer(1, 4))
    
    distance_headers = ["Componente", "Abstractness", "Instability", "Distance", "Estado"]
    distance_rows = []
    
    for cls_data in classes_with_metrics[:15]:
        coupling = cls_data.get("coupling", {})
        if coupling and "abstractness" in coupling:
            distance = coupling.get("distance_from_main", 0)
            status = "✓ Bien balanceado" if distance < 0.3 else "⚠ Revisar" if distance < 0.6 else "❌ Crítico"
            
            distance_rows.append([
                cls_data["name"],
                f"{coupling.get('abstractness', 0):.3f}",
                f"{coupling.get('instability', 0):.3f}",
                f"{distance:.3f}",
                status
            ])
    
    if distance_rows:
        distance_table_data = [[Paragraph(_escape(h), STYLES["table_header"]) for h in distance_headers]]
        for row in distance_rows:
            distance_table_data.append([Paragraph(_escape(str(cell)), STYLES["small"]) for cell in row])
        
        distance_table = Table(distance_table_data, colWidths=[55, 30, 30, 25, 35])
        distance_table.setStyle(TableStyle([
            ("BACKGROUND", (0, 0), (-1, 0), DARK),
            ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
            ("ALIGN", (0, 0), (-1, -1), "LEFT"),
            ("GRID", (0, 0), (-1, -1), 0.5, CARD),
            ("LEFTPADDING", (0, 0), (-1, -1), 4),
            ("RIGHTPADDING", (0, 0), (-1, -1), 4),
            ("TOPPADDING", (0, 0), (-1, -1), 3),
            ("BOTTOMPADDING", (0, 0), (-1, -1), 3),
        ]))
        story.append(distance_table)
    
    story.append(PageBreak())
    
    return story


__all__ = ["render_advanced_metrics_section"]
