"""
PDF Report Exporter - Architecture Analysis Enhancement
Mejora las secciones del PDF para mostrar architecture_analysis con estilo profesional.
"""
from __future__ import annotations
from typing import Any

def enrich_pdf_with_architecture_analysis(model: dict[str, Any]) -> dict[str, Any]:
    """
    Extrae architecture_analysis y lo convierte al formato que espera el PDF.
    
    Args:
        model: Model.json completo con architecture_analysis
        
    Returns:
        Dict con datos formateados para el PDF
    """
    analysis = model.get("architecture_analysis", {})
    
    if not analysis:
        return {}
    
    # Extract components
    graph = analysis.get("graph", {})
    smells_data = analysis.get("smells", {})
    score_data = analysis.get("score", {})
    insights_data = analysis.get("insights", {})
    recommendations = analysis.get("recommendations", [])
    
    # Format for PDF
    return {
        "has_analysis": True,
        "has_enriched_analysis": True,  # Add this for PDF sections to detect
        "score": {
            "overall": score_data.get("overall", 0),
            "grade": score_data.get("grade", "F"),
            "health_status": score_data.get("health_status", "Desconocido"),
            "dimensions": score_data.get("dimensions", {}),
            "subscores": {
                "coupling": score_data.get("dimensions", {}).get("coupling", 0),
                "modularity": score_data.get("dimensions", {}).get("modularity", 0),
                "complexity": score_data.get("dimensions", {}).get("complexity", 0),
                "layering": score_data.get("dimensions", {}).get("layering", 0),
                "maintainability": score_data.get("dimensions", {}).get("maintainability", 0),
            },
            "signals": {
                "nodes": graph.get("num_nodes", 0),
                "edges": graph.get("num_edges", 0),
                "density": graph.get("density", 0.0),
                "cycles": graph.get("num_cycles", 0),
                "hotspots": len(graph.get("hotspots", [])),
                "isolated": len(graph.get("isolated_nodes", [])),
            }
        },
        "graph": {
            "num_nodes": graph.get("num_nodes", 0),
            "num_edges": graph.get("num_edges", 0),
            "num_cycles": graph.get("num_cycles", 0),
            "cycles": graph.get("cycles", []),
            "hotspots": graph.get("hotspots", [])[:10],  # Top 10
            "clusters": graph.get("clusters", []),
            "isolated_nodes": graph.get("isolated_nodes", []),
            "average_degree": graph.get("average_degree", 0.0),
            "density": graph.get("density", 0.0),
        },
        "smells": {
            "total": smells_data.get("summary", {}).get("total_smells", 0),
            "by_severity": smells_data.get("summary", {}).get("by_severity", {}),
            "by_type": smells_data.get("summary", {}).get("by_type", {}),
            "detected": smells_data.get("detected", []),
            "critical_count": smells_data.get("summary", {}).get("by_severity", {}).get("critical", 0),
            "high_count": smells_data.get("summary", {}).get("by_severity", {}).get("high", 0),
        },
        "insights": {
            "all": insights_data.get("all", []),
            "top": insights_data.get("top_insights", [])[:10],  # Top 10
            "summary": {
                "total": insights_data.get("summary", {}).get("total_insights", 0),
                "by_type": insights_data.get("summary", {}).get("by_type", {}),
                "by_priority": insights_data.get("summary", {}).get("by_priority", {}),
                "by_category": insights_data.get("summary", {}).get("by_category", {}),
            },
        },
        "recommendations": recommendations[:10],  # Top 10
    }


def format_smell_for_pdf(smell: dict[str, Any]) -> dict[str, Any]:
    """Formatea un smell para presentación en PDF."""
    return {
        "type": smell.get("type", "unknown"),
        "severity": smell.get("severity", "low"),
        "entity": smell.get("entity", ""),
        "description": smell.get("description", ""),
        "recommendation": smell.get("recommendation", ""),
        "confidence": smell.get("confidence", 0.0),
        "evidence": smell.get("evidence", {})
    }


def format_insight_for_pdf(insight: dict[str, Any]) -> dict[str, Any]:
    """Formatea un insight para presentación en PDF."""
    priority_icons = {
        "critical": "🔴",
        "high": "🟠",
        "medium": "🟡",
        "low": "🟢"
    }
    
    type_icons = {
        "risk": "⚠️",
        "observation": "👁️",
        "recommendation": "💡",
        "strength": "✨"
    }
    
    return {
        "icon": type_icons.get(insight.get("type", ""), "•"),
        "priority_icon": priority_icons.get(insight.get("priority", "low"), "•"),
        "type": insight.get("type", "observation"),
        "category": insight.get("category", "general"),
        "title": insight.get("title", ""),
        "description": insight.get("description", ""),
        "priority": insight.get("priority", "low"),
        "confidence": insight.get("confidence", 0.0),
        "affected_entities": insight.get("affected_entities", []),
    }


def get_severity_color(severity: str) -> tuple[int, int, int]:
    """Retorna color RGB para severidad."""
    colors = {
        "critical": (239, 68, 68),    # red
        "high": (245, 158, 11),        # orange
        "medium": (234, 179, 8),       # yellow
        "low": (34, 197, 94),          # green
    }
    return colors.get(severity.lower(), (100, 116, 139))  # slate


def get_priority_color(priority: str) -> tuple[int, int, int]:
    """Retorna color RGB para prioridad."""
    return get_severity_color(priority)


__all__ = [
    "enrich_pdf_with_architecture_analysis",
    "format_smell_for_pdf",
    "format_insight_for_pdf",
    "get_severity_color",
    "get_priority_color",
]
