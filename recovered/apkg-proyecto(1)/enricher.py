"""
Architecture Model Enrichment.
Enriches the base model with advanced analysis: graph metrics, smells, scores, insights.
"""
from __future__ import annotations

from typing import Any

try:
    from apkg.graph.graph_engine import ArchitectureGraphEngine
    from apkg.smells.smell_detector import SmellDetector
    from apkg.scoring.architecture_scorer import ArchitectureScorer  # Corregido
    from apkg.insights.insight_generator import InsightGenerator
    from apkg.metrics.cohesion_calculator import CohesionCalculator
    from apkg.metrics.coupling_calculator import CouplingCalculator
    HAS_ADVANCED_ANALYSIS = True
except ImportError:
    HAS_ADVANCED_ANALYSIS = False


def _extract_entities_for_analysis(model: dict[str, Any]) -> list[dict[str, Any]]:
    """
    Extract all entities from model in a format suitable for advanced analysis.
    Prefers entities section (enriched by Analyzer) over universal section.
    
    Args:
        model: Base APKG model dictionary
        
    Returns:
        List of entity dictionaries with name, type, methods, dependencies
    """
    import ast

    entities = []
    
    # First: try to use the entities section (has dependencies from Analyzer)
    entities_section = model.get("entities", {})
    for category in ("controllers", "services", "repositories", "dtos", "events"):
        for entity in entities_section.get(category, []):
            if entity.get("name"):
                entities.append(entity)
    
    # If we got entities with dependencies, use them directly
    if entities and any(e.get("dependencies") for e in entities):
        return entities
    
    # Fallback: build from universal section (for richer method data)
    entities = []

    # Get universal section which has the most complete information
    universal = model.get("universal", {})
    classes = universal.get("classes", [])
    all_methods = universal.get("methods", [])
    
    # Create a map of methods by (parent_class, name) for quick lookup
    methods_map = {}
    for method in all_methods:
        parent = method.get("parent_class", "")
        name = method.get("name", "")
        key = (parent, name)
        methods_map[key] = method
    
    for cls in classes:
        class_name = cls.get("name", "")
        
        # Get full methods for this class
        # Note: methods in classes may be Python dict repr strings stored in 'name' field
        class_methods = []
        methods_refs = cls.get("methods", [])
        
        for m_ref in methods_refs:
            if isinstance(m_ref, dict):
                # Check if 'name' contains a Python dict repr string
                name_val = m_ref.get("name", "")
                if isinstance(name_val, str) and name_val.startswith("{"):
                    # It's a dict representation string, parse it with ast.literal_eval
                    try:
                        full_method = ast.literal_eval(name_val)
                        class_methods.append(full_method)
                        continue
                    except (ValueError, SyntaxError):
                        pass  # Fall through to other checks
                
                # Check if this is a wrapper with 'name' key containing full method dict
                if 'name' in m_ref and isinstance(m_ref['name'], dict):
                    # Wrapped format: {name: {full method}, description: ...}
                    full_method = m_ref['name']
                    class_methods.append(full_method)
                elif 'complexity' in m_ref:
                    # Already full method
                    class_methods.append(m_ref)
                elif isinstance(name_val, str) and name_val:
                    # Simple string name, look up in methods_map
                    key = (class_name, name_val)
                    full_method = methods_map.get(key)
                    if full_method:
                        class_methods.append(full_method)
        
        # Calculate total complexity for the entity
        total_complexity = sum(
            m.get("complexity", {}).get("cyclomatic_complexity", 0)
            for m in class_methods
        )
        avg_complexity = total_complexity / len(class_methods) if class_methods else 0
        
        # Determine entity type from kind and stereotype
        kind = cls.get("kind", "component")
        stereotype = cls.get("stereotype", "")
        entity_type = stereotype.lower() if stereotype else kind
        
        entity = {
            "name": class_name,
            "type": entity_type,  # Normalizado para SmellDetector
            "kind": kind,
            "file": cls.get("file", ""),
            "line": cls.get("line", 0),
            "methods": class_methods,  # Use full methods with complexity
            "fields": cls.get("fields", []),
            "dependencies": cls.get("dependencies", []),
            "imports": cls.get("imports", []),
            "extends": cls.get("extends", []),
            "implements": cls.get("implements", []),
            "complexity": {  # Agregado para SmellDetector
                "total_complexity": total_complexity,
                "average_complexity": avg_complexity
            }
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
        "overall": score.overall_score,
        "overall_score": score.overall_score,
        "overall_grade": score.overall_grade,
        "grade": score.overall_grade,
        "health_status": _get_health_status(score.overall_score),
        "dimensions": {
            "maintainability": score.complexity_score.score,
            "modularity": score.cohesion_score.score,
            "complexity": score.complexity_score.score,
            "layering": score.architecture_score.score,
            "coupling": score.coupling_score.score
        }
    }


def _get_health_status(score: float) -> str:
    """Get health status from score."""
    if score >= 80:
        return "Excellent"
    elif score >= 60:
        return "Good"
    elif score >= 40:
        return "Needs Improvement"
    else:
        return "Critical"


def _generate_improvements_from_score(score) -> list[str]:
    """Generate improvement suggestions from architecture score."""
    suggestions = []
    
    if score.complexity_score.score < 60:
        suggestions.append("Reducir complejidad ciclomática en métodos complejos")
    
    if score.coupling_score.score < 60:
        suggestions.append("Reducir acoplamiento entre clases")
    
    if score.cohesion_score.score < 60:
        suggestions.append("Mejorar cohesión interna de clases")
    
    if score.smells_score.score < 60:
        suggestions.append("Corregir code smells detectados")
    
    if score.architecture_score.score < 60:
        suggestions.append("Resolver violaciones arquitectónicas")
    
    return suggestions


def _run_doctor_v2(model: dict[str, Any]) -> list[dict[str, Any]]:
    """Run Architecture Doctor V2 on the model."""
    try:
        from apkg.analyzer.architecture_doctor_v2 import ArchitectureDoctorV2
        doctor = ArchitectureDoctorV2(model)
        return [f.to_dict() for f in doctor.diagnose()]
    except Exception as e:
        return []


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
        
        # === ENRICH INDIVIDUAL ENTITIES WITH GRAPH METRICS ===
        # Add per-node metrics and cohesion/coupling to each entity
        cohesion_calc = CohesionCalculator()
        coupling_calc = CouplingCalculator()
        
        for entity in entities:
            entity_name = entity.get("name", "")
            if not entity_name:
                continue
            
            # Graph metrics per node
            try:
                node_metrics = graph_engine.get_node_metrics(entity_name)
                if node_metrics:
                    entity["graph_metrics"] = {
                        "in_degree": node_metrics.in_degree,
                        "out_degree": node_metrics.out_degree,
                        "degree_centrality": round(node_metrics.degree_centrality, 3),
                        "betweenness_centrality": round(node_metrics.betweenness_centrality, 3),
                        "closeness_centrality": round(node_metrics.closeness_centrality, 3),
                        "clustering_coefficient": round(node_metrics.clustering_coefficient, 3),
                        "is_hotspot": node_metrics.is_hotspot,
                        "is_isolated": node_metrics.is_isolated
                    }
                    
                    # Instability metric
                    instability = graph_engine.calculate_instability(entity_name)
                    entity["instability"] = round(instability, 3)
            except Exception:
                pass
            
            # Cohesion metrics
            try:
                lcom4 = cohesion_calc.calculate_lcom4(entity)
                entity["cohesion_metrics"] = {
                    "lcom4": lcom4,
                    "interpretation": "low" if lcom4 <= 1 else "medium" if lcom4 <= 3 else "high"
                }
            except Exception:
                pass
            
            # Coupling metrics
            try:
                # Build class-to-class dependencies from entity dependencies
                class_dependencies = []
                for ent in entities:
                    src = ent.get("name", "")
                    for dep_name in ent.get("dependencies", []):
                        if isinstance(dep_name, str) and dep_name:
                            class_dependencies.append({"from": src, "to": dep_name})
                
                fan_in, fan_out = coupling_calc.calculate_fan_metrics(
                    entity_name,
                    entities,
                    class_dependencies
                )
                
                instability_metric = coupling_calc.calculate_instability(fan_in, fan_out)
                
                entity["coupling_metrics"] = {
                    "fan_in": fan_in,
                    "fan_out": fan_out,
                    "instability": round(instability_metric, 3),
                    "stability_level": "stable" if instability_metric < 0.5 else "unstable"
                }
            except Exception:
                pass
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

    # Append Semgrep architectural findings as smells
    from pathlib import Path
    for f in model.get("semgrep_findings", []):
        rule_id = f.get("rule_id", "semgrep-rule")
        file = f.get("file", "")
        line = f.get("line", 1)
        msg = f.get("message", "")
        sev = str(f.get("severity", "WARNING")).lower()
        
        mapped_sev = "critical" if sev == "error" else "medium"
        entity_name = Path(file).stem if file else "Unknown"
        
        semgrep_smell = {
            "type": rule_id,
            "severity": mapped_sev,
            "entity": entity_name,
            "description": msg,
            "recommendation": "Modify the code pattern according to the architectural guidelines.",
            "confidence": 0.9,
            "evidence": f"Line {line}: {f.get('code_snippet', '')}"
        }
        smells.append(semgrep_smell)
        
        # Update summary counts
        smell_summary["total_smells"] = smell_summary.get("total_smells", 0) + 1
        by_sev = smell_summary.setdefault("by_severity", {})
        by_sev[mapped_sev] = by_sev.get(mapped_sev, 0) + 1
        by_type = smell_summary.setdefault("by_type", {})
        by_type[rule_id] = by_type.get(rule_id, 0) + 1
    
    # === ARCHITECTURE SCORING ===
    try:
        scorer = ArchitectureScorer()
        # Pasar el modelo completo con las entities enriquecidas
        model_for_scoring = model.copy()
        model_for_scoring["entities"] = {
            "controllers": [e for e in entities if e.get("type") in ("controller", "restcontroller")],
            "services": [e for e in entities if e.get("type") == "service"],
            "repositories": [e for e in entities if e.get("type") == "repository"],
            "dtos": [e for e in entities if e.get("type") in ("component", "dto")],
        }
        score_obj = scorer.calculate_score(model_for_scoring)
        score = _serialize_score(score_obj)
        # Generate improvement suggestions from score
        improvement_suggestions = _generate_improvements_from_score(score_obj)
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
        "entities": entities,  # Add enriched entities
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
        "recommendations": improvement_suggestions,
        "doctor_findings": _run_doctor_v2(model)
    }
    
    # === UPDATE ENTITIES IN MODEL WITH ENRICHED METRICS ===
    # Copy graph_metrics, instability, cohesion_metrics, coupling_metrics back to model classes
    universal = model.get("universal", {})
    classes = universal.get("classes", [])
    
    for cls in classes:
        class_name = cls.get("name", "")
        # Find matching entity
        for entity in entities:
            if entity.get("name") == class_name:
                # Copy enriched metrics
                if "graph_metrics" in entity:
                    cls["graph_metrics"] = entity["graph_metrics"]
                if "instability" in entity:
                    cls["instability"] = entity["instability"]
                if "cohesion_metrics" in entity:
                    cls["cohesion_metrics"] = entity["cohesion_metrics"]
                if "coupling_metrics" in entity:
                    cls["coupling_metrics"] = entity["coupling_metrics"]
                break
    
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
