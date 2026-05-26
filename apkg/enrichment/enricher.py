"""
Architecture Model Enrichment.
Enriches the base model with advanced analysis: graph metrics, smells, scores, insights.
"""
from __future__ import annotations

from typing import Any

try:
    from apkg.graph.graph_engine import ArchitectureGraphEngine
    from apkg.smells.smell_detector import SmellDetector
    from apkg.scoring.architecture_scorer import ArchitectureScoringEngine
    from apkg.insights.insight_generator import InsightGenerator
    HAS_ADVANCED_ANALYSIS = True
except ImportError:
    HAS_ADVANCED_ANALYSIS = False


def _extract_entities_for_analysis(model: dict[str, Any]) -> list[dict[str, Any]]:
    """
    Extract all entities from model in a format suitable for advanced analysis.
    
    Args:
        model: Base APKG model dictionary
        
    Returns:
        List of entity dictionaries with name, type, methods, dependencies
    """
    entities = []
    
    # Get universal section which has the most complete information
    universal = model.get("universal", {})
    classes = universal.get("classes", [])
    
    for cls in classes:
        entity = {
            "name": cls.get("name", ""),
            "type": cls.get("kind", "component"),
            "file": cls.get("file", ""),
            "line": cls.get("line", 0),
            "methods": cls.get("methods", []),
            "fields": cls.get("fields", []),
            "dependencies": cls.get("dependencies", []),
            "imports": cls.get("imports", []),
            "complexity": cls.get("complexity", {}),
            "extends": cls.get("extends", []),
            "implements": cls.get("implements", [])
        }
        entities.append(entity)
    
    return entities


def _serialize_smell(smell) -> dict[str, Any]:
    """Convert Smell dataclass to dict."""
    return {
        "type": smell.type,
        "severity": smell.severity,
        "entity": smell.entity,
        "description": smell.description,
        "recommendation": smell.recommendation,
        "confidence": smell.confidence,
        "evidence": smell.evidence
    }


def _serialize_insight(insight) -> dict[str, Any]:
    """Convert Insight dataclass to dict."""
    return {
        "type": insight.type,
        "category": insight.category,
        "title": insight.title,
        "description": insight.description,
        "priority": insight.priority,
        "confidence": insight.confidence,
        "affected_entities": insight.affected_entities,
        "evidence": insight.evidence
    }


def _serialize_score(score) -> dict[str, Any]:
    """Convert ArchitectureScore dataclass to dict."""
    return {
        "overall": score.overall,
        "grade": score.grade,
        "health_status": score.health_status,
        "dimensions": {
            "maintainability": score.maintainability,
            "modularity": score.modularity,
            "complexity": score.complexity,
            "layering": score.layering,
            "coupling": score.coupling
        }
    }


def enrich_model(model: dict[str, Any]) -> dict[str, Any]:
    """
    Enrich the base APKG model with advanced architectural analysis.
    
    Adds:
    - Graph analysis (cycles, hotspots, centrality, clustering)
    - Architectural smells detection
    - Architecture quality scoring
    - Automatic insights and recommendations
    
    Args:
        model: Base APKG model from ModelBuilder
        
    Returns:
        Enriched model with 'architecture_analysis' section
    """
    if not HAS_ADVANCED_ANALYSIS:
        # NetworkX or other dependencies not available, return model as-is
        return model
    
    # Extract entities for analysis
    entities = _extract_entities_for_analysis(model)
    
    if not entities:
        # No entities to analyze
        return model
    
    # === GRAPH ANALYSIS ===
    try:
        graph_engine = ArchitectureGraphEngine()
        graph_engine.build_from_entities(entities)
        graph_metrics_obj = graph_engine.analyze()
        
        # Convert to dict
        graph_metrics = {
            "num_nodes": graph_metrics_obj.num_nodes,
            "num_edges": graph_metrics_obj.num_edges,
            "num_cycles": graph_metrics_obj.num_cycles,
            "cycles": graph_metrics_obj.cycles,
            "hotspots": graph_metrics_obj.hotspots,
            "clusters": graph_metrics_obj.clusters,
            "isolated_nodes": graph_metrics_obj.isolated_nodes,
            "average_degree": graph_metrics_obj.average_degree,
            "density": graph_metrics_obj.density
        }
    except Exception as e:
        graph_metrics = {
            "num_nodes": len(entities),
            "num_edges": 0,
            "num_cycles": 0,
            "cycles": [],
            "hotspots": [],
            "clusters": [],
            "isolated_nodes": [],
            "average_degree": 0.0,
            "density": 0.0,
            "error": str(e)
        }
    
    # === SMELL DETECTION ===
    try:
        smell_detector = SmellDetector()
        smells_obj = smell_detector.detect_all(entities)
        smells = [_serialize_smell(s) for s in smells_obj]
        smell_summary = smell_detector.get_smell_summary()
    except Exception as e:
        smells = []
        smell_summary = {
            "total_smells": 0,
            "by_severity": {},
            "by_type": {},
            "error": str(e)
        }
    
    # === ARCHITECTURE SCORING ===
    try:
        scorer = ArchitectureScoringEngine()
        score_obj = scorer.calculate_score(entities, smells_obj if 'smells_obj' in locals() else [], graph_metrics)
        score = _serialize_score(score_obj)
        improvement_suggestions = scorer.get_improvement_suggestions(score_obj)
    except Exception as e:
        score = {
            "overall": 0,
            "grade": "F",
            "health_status": "Desconocido",
            "dimensions": {},
            "error": str(e)
        }
        improvement_suggestions = []
    
    # === INSIGHT GENERATION ===
    try:
        insight_generator = InsightGenerator()
        insights_obj = insight_generator.generate_all(
            entities,
            smells_obj if 'smells_obj' in locals() else [],
            graph_metrics,
            score_obj if 'score_obj' in locals() else None
        )
        insights = [_serialize_insight(i) for i in insights_obj]
        insight_summary = insight_generator.get_insight_summary()
        top_insights = [_serialize_insight(i) for i in insight_generator.get_top_insights(10)]
    except Exception as e:
        insights = []
        insight_summary = {
            "total_insights": 0,
            "error": str(e)
        }
        top_insights = []
    
    # Add enrichment to model
    model["architecture_analysis"] = {
        "graph": graph_metrics,
        "smells": {
            "detected": smells,
            "summary": smell_summary
        },
        "score": score,
        "insights": {
            "all": insights,
            "top_insights": top_insights,
            "summary": insight_summary
        },
        "recommendations": improvement_suggestions
    }
    
    return model


def get_architecture_summary(model: dict[str, Any]) -> dict[str, Any]:
    """
    Extract a high-level summary of architecture analysis.
    
    Args:
        model: Enriched APKG model
        
    Returns:
        Dictionary with key metrics and findings
    """
    analysis = model.get("architecture_analysis", {})
    
    if not analysis:
        return {
            "status": "not_analyzed",
            "message": "Model has not been enriched with advanced analysis"
        }
    
    graph = analysis.get("graph", {})
    smells = analysis.get("smells", {}).get("summary", {})
    score = analysis.get("score", {})
    insights = analysis.get("insights", {}).get("summary", {})
    
    return {
        "status": "analyzed",
        "score": {
            "overall": score.get("overall", 0),
            "grade": score.get("grade", "F"),
            "health": score.get("health_status", "Unknown")
        },
        "graph": {
            "nodes": graph.get("num_nodes", 0),
            "edges": graph.get("num_edges", 0),
            "cycles": graph.get("num_cycles", 0),
            "hotspots": len(graph.get("hotspots", []))
        },
        "quality": {
            "total_smells": smells.get("total_smells", 0),
            "critical_smells": smells.get("by_severity", {}).get("critical", 0),
            "high_smells": smells.get("by_severity", {}).get("high", 0)
        },
        "insights": {
            "total": insights.get("total_insights", 0),
            "risks": insights.get("by_type", {}).get("risk", 0),
            "strengths": insights.get("by_type", {}).get("strength", 0),
            "recommendations": insights.get("by_type", {}).get("recommendation", 0)
        }
    }
