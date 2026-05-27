from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
from pathlib import Path
from typing import Any, Iterable, Mapping

from apkg.confidence import ConfidenceScorer
from apkg.complexity.complexity_calculator import analyze_class_complexity

try:
    from apkg.analyzer.call_graph_builder import CallGraphBuilder, build_call_graph
    from apkg.analyzer.call_graph_extractor import MethodCall
    from apkg.analyzer.graph_analyzer import GraphAnalyzer, analyze_graph
    from apkg.analyzer.architecture_validator import ArchitectureValidator, validate_architecture
    from apkg.analyzer.coupling_analyzer import CouplingAnalyzer, analyze_coupling_from_calls
    from apkg.analyzer.cohesion_analyzer import CohesionAnalyzer, analyze_cohesion_from_parser_output
    from apkg.analyzer.flow_analyzer import FlowAnalyzer, analyze_flows
    from apkg.smells.smell_engine import SmellEngine, detect_smells
    from apkg.scoring.architecture_scorer import ArchitectureScorer, calculate_architecture_score
    from apkg.insights.report_generator import ReportGenerator, generate_analysis_report
    from apkg.enrichment.description_generator import DescriptionGenerator, enrich_with_descriptions
    from apkg.enrichment.stack_detector import StackDetector, detect_stack
    HAS_CALL_GRAPH = True
    HAS_GRAPH_ANALYSIS = True
    HAS_COUPLING_ANALYSIS = True
    HAS_FLOW_ANALYSIS = True
    HAS_SMELL_DETECTION = True
    HAS_SCORING = True
    HAS_REPORT_GENERATION = True
    HAS_DESCRIPTION_GENERATOR = True
    HAS_STACK_DETECTOR = True
except ImportError:
    HAS_CALL_GRAPH = False
    HAS_GRAPH_ANALYSIS = False
    HAS_COUPLING_ANALYSIS = False
    HAS_FLOW_ANALYSIS = False
    HAS_SMELL_DETECTION = False
    HAS_SCORING = False
    HAS_REPORT_GENERATION = False
    HAS_DESCRIPTION_GENERATOR = False
    HAS_STACK_DETECTOR = False


ENTITY_METADATA = {
    "controller": {
        "role": "Punto de entrada HTTP",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
    },
    "service": {
        "role": "Capa de orquestación del negocio",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
    },
    "repository": {
        "role": "Borde de persistencia",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
    },
    "dto": {
        "role": "Contrato de datos",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
    },
    "event": {
        "role": "Evento de dominio",
        "responsibility": "Representa un cambio relevante del sistema o una señal consumible por otras partes.",
        "reading_hint": "Los eventos ayudan a identificar cambios y notificaciones del dominio.",
    },
}

METHOD_INTENT_RULES: list[tuple[str, tuple[str, ...], str, float]] = [
    ("Lectura / consulta", ("get", "list", "find", "fetch", "read", "load", "query", "search"), "Suele recuperar o consultar información sin modificar el estado.", 0.95),
    ("Alta / creación", ("create", "add", "save", "insert", "post", "register"), "Suele crear nuevos datos o materializar un nuevo caso de uso.", 0.93),
    ("Actualización", ("update", "edit", "set", "put", "patch", "modify"), "Suele cambiar datos existentes o actualizar una representación.", 0.92),
    ("Eliminación", ("delete", "remove", "clear", "drop"), "Suele eliminar datos o retirar una relación existente.", 0.92),
    ("Validación / decisión", ("is", "has", "can", "check", "validate", "verify", "allow", "reject"), "Suele decidir si una condición se cumple antes de continuar.", 0.90),
    ("Integración / orquestación", ("process", "handle", "execute", "orchestrate", "dispatch", "apply", "run"), "Suele coordinar varias acciones o conectar piezas del sistema.", 0.86),
    ("Transformación de datos", ("map", "convert", "transform", "to", "from", "build", "compose", "merge"), "Suele adaptar datos entre formatos o preparar un payload.", 0.80),
]


def _entity_metadata(kind: str) -> dict[str, str]:
    return ENTITY_METADATA.get(
        kind,
        {
            "role": "Componente de la aplicación",
            "responsibility": "Ayuda a explicar la estructura del código.",
            "reading_hint": "Inspecciona el archivo fuente y sigue los métodos.",
        },
    )


def _as_list(value: Any) -> list[Any]:
    return [] if value is None else list(value)


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


def _method_intent(name: str) -> dict[str, Any]:
    lowered = name.strip().lower()
    if not lowered:
        return {
            "name": name,
            "intent": "Desconocido",
            "explanation": "El nombre del método no aporta suficiente señal semántica.",
            "score": 0.5,
        }
    for intent, prefixes, explanation, score in METHOD_INTENT_RULES:
        if lowered.startswith(prefixes):
            return {
                "name": name,
                "intent": intent,
                "explanation": explanation,
                "score": score,
            }
    return {
        "name": name,
        "intent": "Lógica de negocio",
        "explanation": "No coincide con un patrón fuerte, así que probablemente represente una acción de dominio.",
        "score": 0.72,
    }


def _confidence_payload(entity: Any) -> dict[str, Any]:
    scored = ConfidenceScorer().score(entity)
    confidence = float(scored.get("confidence", 0.0) or 0.0)
    if confidence >= 0.85:
        level = "alta"
    elif confidence >= 0.65:
        level = "media"
    else:
        level = "baja"
    return {
        "confidence": confidence,
        "confidence_level": level,
        "confidence_breakdown": scored.get("breakdown", {}),
        "confidence_factors": scored.get("factors", {}),
    }


def _method_profiles(methods: list[str]) -> list[dict[str, Any]]:
    return [_method_intent(method) for method in methods]


def _method_summary(method_profiles: list[dict[str, Any]]) -> dict[str, Any]:
    counts: dict[str, int] = {}
    for profile in method_profiles:
        intent = str(profile.get("intent", "Desconocido"))
        counts[intent] = counts.get(intent, 0) + 1
    ranked = sorted(method_profiles, key=lambda profile: (float(profile.get("score", 0.0) or 0.0), profile.get("name", "")), reverse=True)
    top_methods = [profile.get("name", "") for profile in ranked[:3] if profile.get("name")]
    primary_intent = ranked[0].get("intent", "Desconocido") if ranked else "Desconocido"
    return {
        "primary_intent": primary_intent,
        "intent_counts": counts,
        "top_methods": top_methods,
        "ranked_methods": ranked,
    }


def _entity_importance_weight(kind: str) -> float:
    if kind == "controller":
        return 0.10
    if kind == "service":
        return 0.08
    if kind == "repository":
        return 0.06
    if kind == "event":
        return 0.07
    return 0.04


def _entity_to_dict(e) -> dict[str, Any]:
    # Convert methods to dictionaries if they're objects
    methods_list = list(e.methods)
    methods = []
    for method in methods_list:
        if hasattr(method, '__dict__'):
            # It's a Method object, convert to dict
            methods.append(vars(method))
        elif isinstance(method, dict):
            # Already a dict
            methods.append(method)
        else:
            # It's something else (string?), skip or log
            continue
    
    # Convert fields to dictionaries if they're objects
    fields_list = list(getattr(e, 'fields', []) or [])
    fields = []
    for field in fields_list:
        if hasattr(field, '__dict__'):
            fields.append(vars(field))
        elif isinstance(field, dict):
            fields.append(field)
        else:
            continue
    
    kind = str(getattr(e, "type", "") or "")
    meta = _entity_metadata(kind)
    method_profiles = _method_profiles([str(method.get("name", method)) if isinstance(method, dict) else str(method) for method in methods])
    confidence = _confidence_payload(e)
    importance_score = round(min(0.98, 0.45 + (0.08 * len(method_profiles)) + _entity_importance_weight(kind)), 2)
    summary = f"{e.name} es {meta['role'].lower()} que {meta['responsibility'].lower()}"
    if method_profiles:
        primary_intent = method_profiles[0]["intent"]
        summary = f"{e.name} actúa como {meta['role'].lower()} y su intención dominante es {primary_intent.lower()}."
    method_focus = _method_summary(method_profiles)
    return {
        "name": e.name,
        "type": e.type,
        "file": e.file,
        "line": e.line,
        "methods": methods,
        "fields": fields,
        "field_count": len(fields),
        "annotations": list(e.annotations),
        "role": meta["role"],
        "responsibility": meta["responsibility"],
        "reading_hint": meta["reading_hint"],
        "summary": summary,
        "method_profiles": method_profiles,
        "method_summary": method_focus,
        "primary_intent": method_focus["primary_intent"],
        "top_methods": method_focus["top_methods"],
        "importance_score": importance_score,
        "lines_of_code": getattr(e, "lines_of_code", len(methods) * 10),  # Estimate if not available
        "num_methods": len(methods),
        **confidence,
    }


def _legacy_entity_kind(entity: Any) -> str:
    kind = str(getattr(entity, "type", "") or "")
    return kind if kind in {"controller", "service", "repository", "dto", "event"} else "component"


def _legacy_universal_class(entity: Any) -> dict[str, Any]:
    methods = [str(method) for method in getattr(entity, "methods", []) or [] if str(method).strip()]
    file_path = str(getattr(entity, "file", "") or "")
    return {
        "name": getattr(entity, "name", ""),
        "kind": _legacy_entity_kind(entity),
        "file": file_path,
        "line": int(getattr(entity, "line", 0) or 0),
        "visibility": "public",
        "methods": [{"name": method_name, "parent_class": getattr(entity, "name", ""), "file": file_path} for method_name in methods],
        "fields": [],
        "annotations": list(getattr(entity, "annotations", []) or []),
        "imports": [],
        "dependencies": [],
        "package": "",
        "module": Path(file_path).stem if file_path else "",
        "source_span": {
            "start_line": int(getattr(entity, "line", 0) or 0),
            "start_column": 1,
            "end_line": int(getattr(entity, "line", 0) or 0),
            "end_column": 1,
        },
    }


def _ensure_list_of_dicts(value: Any) -> list[dict[str, Any]]:
    items: list[dict[str, Any]] = []
    for item in value or []:
        if isinstance(item, dict):
            items.append(dict(item))
    return items

def _span_value(span: Mapping[str, Any] | None, key: str) -> int:
    if not isinstance(span, Mapping):
        return 0
    value = span.get(key)
    return int(value or 0)


def _source_range(span: Mapping[str, Any] | None) -> dict[str, int]:
    return {
        "start_line": _span_value(span, "start_line"),
        "start_column": _span_value(span, "start_column"),
        "end_line": _span_value(span, "end_line"),
        "end_column": _span_value(span, "end_column"),
    }


def _estimate_method_complexity(method: Mapping[str, Any]) -> float:
    parameter_count = len(_as_list(method.get("parameters", [])))
    annotation_count = len(_as_list(method.get("annotations", [])))
    visibility = _text(method.get("visibility"), "public")
    base = 1.0 + (0.3 * parameter_count) + (0.2 * annotation_count)
    if visibility != "public":
        base += 0.1
    return round(min(5.0, base), 2)


def _method_contract(method: Mapping[str, Any]) -> dict[str, Any]:
    parameters = _as_list(method.get("parameters", []))
    span = method.get("source_span", {})
    
    # Get real complexity if available, otherwise estimate
    complexity_info = method.get("complexity", {})
    if isinstance(complexity_info, Mapping) and complexity_info:
        complexity_data = dict(complexity_info)
    else:
        # Fallback to estimate
        complexity_data = {
            "cyclomatic_complexity": 1,
            "cognitive_complexity": 0,
            "nesting_depth": 0,
            "num_branches": 0,
            "num_loops": 0,
            "complexity_level": "low",
            "risk_score": 0.0
        }
    
    contract = {
        "name": _text(method.get("name"), "Desconocido"),
        "file": _text(method.get("file"), ""),
        "line": int(method.get("line", 0) or 0),
        "parent_class": _text(method.get("parent_class"), ""),
        "visibility": _text(method.get("visibility"), "public"),
        "return_type": _text(method.get("return_type"), ""),
        "parameters": [str(parameter) for parameter in parameters],
        "parameter_count": len(parameters),
        "annotations": [str(annotation) for annotation in _as_list(method.get("annotations", []))],
        "annotations_raw": [str(annotation) for annotation in _as_list(method.get("annotations_raw", []))],
        "source_span": _source_range(span if isinstance(span, Mapping) else None),
        "complexity": complexity_data,
        "complexity_estimate": _estimate_method_complexity(method),
        "method_calls": list(method.get("method_calls", [])),
        "num_method_calls": int(method.get("num_method_calls", 0))
    }
    return contract


def _class_contract(class_item: Mapping[str, Any]) -> dict[str, Any]:
    fields = _ensure_list_of_dicts(class_item.get("fields", []))
    methods = _ensure_list_of_dicts(class_item.get("methods", []))
    span = class_item.get("source_span", {})
    
    # Process methods and calculate class complexity
    method_contracts = [_method_contract(method) for method in methods]
    
    # Calculate aggregate complexity from methods
    complexity = analyze_class_complexity(method_contracts)
    
    contract = {
        "name": _text(class_item.get("name"), "Desconocido"),
        "kind": _text(class_item.get("kind"), "component"),
        "file": _text(class_item.get("file"), ""),
        "line": int(class_item.get("line", 0) or 0),
        "visibility": _text(class_item.get("visibility"), "public"),
        "package": _text(class_item.get("package"), ""),
        "module": _text(class_item.get("module"), ""),
        "extends": [str(item) for item in _as_list(class_item.get("extends", []))],
        "implements": [str(item) for item in _as_list(class_item.get("implements", []))],
        "imports": [str(item) for item in _as_list(class_item.get("imports", []))],
        "dependencies": [str(item) for item in _as_list(class_item.get("dependencies", []))],
        "field_count": len(fields),
        "method_count": len(methods),
        "source_span": _source_range(span if isinstance(span, Mapping) else None),
        "fields": fields,
        "methods": method_contracts,
        "complexity": complexity
    }
    
    # Keep estimate for backwards compatibility
    contract["complexity_estimate"] = round(min(5.0, 1.0 + (0.4 * contract["field_count"]) + (0.5 * contract["method_count"])), 2)
    
    return contract


def _universal_contracts(universal: Mapping[str, Any]) -> dict[str, Any]:
    classes = _ensure_list_of_dicts(universal.get("classes", []))
    methods = _ensure_list_of_dicts(universal.get("methods", []))
    class_contracts = [_class_contract(class_item) for class_item in classes]
    method_contracts = [_method_contract(method) for method in methods]
    field_contracts = _ensure_list_of_dicts(universal.get("fields", []))
    return {
        "classes": class_contracts,
        "methods": method_contracts,
        "fields": field_contracts,
    }


def _normalize_universal_section(parser_output: Mapping[str, Any] | None, entities_in: Iterable[Any]) -> dict[str, Any]:  # NOSONAR
    parser_output = parser_output or {}
    universal_source = parser_output.get("universal", {}) if isinstance(parser_output, Mapping) else {}
    if isinstance(universal_source, Mapping) and universal_source:
        section = {
            "language": universal_source.get("language", ""),
            "package": universal_source.get("package", ""),
            "module": universal_source.get("module", ""),
            "imports": list(universal_source.get("imports", []) or []),
            "classes": _ensure_list_of_dicts(universal_source.get("classes", [])),
            "methods": _ensure_list_of_dicts(universal_source.get("methods", [])),
            "fields": _ensure_list_of_dicts(universal_source.get("fields", [])),
            "packages": _ensure_list_of_dicts(universal_source.get("packages", [])),
            "modules": _ensure_list_of_dicts(universal_source.get("modules", [])),
            "endpoints": _ensure_list_of_dicts(universal_source.get("endpoints", [])),
            "dependencies": _ensure_list_of_dicts(universal_source.get("dependencies", [])),
        }
    else:
        classes = [_legacy_universal_class(entity) for entity in entities_in if getattr(entity, "type", None) in {"controller", "service", "repository", "dto", "event"}]
        methods: list[dict[str, Any]] = []
        for class_item in classes:
            class_name = str(class_item.get("name", ""))
            file_path = str(class_item.get("file", "") or "")
            for method_name in class_item.get("methods", []) or []:
                if isinstance(method_name, dict):
                    methods.append(dict(method_name))
                elif method_name:
                    methods.append({"name": method_name, "parent_class": class_name, "file": file_path})
        section = {
            "language": "",
            "package": "",
            "module": "",
            "imports": [],
            "classes": classes,
            "methods": methods,
            "fields": [],
            "packages": [],
            "modules": [],
            "endpoints": [],
            "dependencies": [],
        }

    if not section["classes"]:
        section["classes"] = [_legacy_universal_class(entity) for entity in entities_in if getattr(entity, "type", None) in {"controller", "service", "repository", "dto", "event"}]
    if not section["methods"]:
        collected_methods: list[dict[str, Any]] = []
        for class_item in section["classes"]:
            class_name = str(class_item.get("name", ""))
            file_path = str(class_item.get("file", "") or "")
            for method_item in _as_list(class_item.get("methods", [])):
                if isinstance(method_item, dict):
                    collected_methods.append(dict(method_item))
                elif method_item:
                    collected_methods.append({"name": str(method_item), "parent_class": class_name, "file": file_path})
        section["methods"] = collected_methods
    section.setdefault("fields", [])
    section.setdefault("packages", [])
    section.setdefault("modules", [])
    section.setdefault("endpoints", [])
    section.setdefault("dependencies", [])
    return section


def _entity_to_universal_kind(kind: str) -> str:
    return kind if kind in {"controller", "service", "repository", "dto", "event"} else "component"


MODEL_SCHEMA_V1: dict[str, Any] = {
    "type": "object",
    "additionalProperties": True,  # Allow new analysis properties (smell_analysis, architecture_score, flow_analysis, etc.)
    "required": ["schema_version", "metadata", "entities", "relations"],
    "properties": {
        "schema_version": {"type": "string", "const": "1.0"},
        "metadata": {
            "type": "object",
            "additionalProperties": True,
            "required": ["generated_at", "apkg_version"],
            "properties": {
                "generated_at": {"type": "string"},
                "apkg_version": {"type": "string"},
            },
        },
        "entities": {
            "type": "object",
            "additionalProperties": False,
            "required": ["controllers", "services", "repositories", "dtos", "events"],
            "properties": {
                "controllers": {"type": "array", "items": {"type": "object"}},
                "services": {"type": "array", "items": {"type": "object"}},
                "repositories": {"type": "array", "items": {"type": "object"}},
                "dtos": {"type": "array", "items": {"type": "object"}},
                "events": {"type": "array", "items": {"type": "object"}},
            },
        },
        "relations": {
            "type": "object",
            "additionalProperties": False,
            "required": ["calls", "dependencies"],
            "properties": {
                "calls": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "additionalProperties": False,
                        "required": ["from", "to"],
                        "properties": {"from": {"type": "string"}, "to": {"type": "string"}},
                    },
                },
                "dependencies": {"type": "array", "items": {"type": "object"}},
            },
        },
        "universal": {
            "type": "object",
            "additionalProperties": True,
            "properties": {
                "language": {"type": "string"},
                "package": {"type": "string"},
                "module": {"type": "string"},
                "imports": {"type": "array", "items": {"type": "string"}},
                "classes": {"type": "array", "items": {"type": "object"}},
                "methods": {"type": "array", "items": {"type": "object"}},
                "fields": {"type": "array", "items": {"type": "object"}},
                "packages": {"type": "array", "items": {"type": "object"}},
                "modules": {"type": "array", "items": {"type": "object"}},
                "endpoints": {"type": "array", "items": {"type": "object"}},
                "dependencies": {"type": "array", "items": {"type": "object"}},
            },
        },
    },
}


@dataclass(frozen=True, slots=True)
class ModelBuilder:
    metadata: dict[str, Any] | None = None

    def build(self, analyzer_output: Iterable[Any] | Mapping[str, Any]) -> dict[str, Any]:  # NOSONAR
        """
        Build APKG knowledge model JSON from Analyzer output.

        Accepts either:
        - An iterable of Entity-like objects, OR
        - A mapping with an `entities` key containing that iterable.
        """
        parser_output: Mapping[str, Any] | None = None
        if isinstance(analyzer_output, Mapping):
            entities_in = analyzer_output.get("entities", [])
            parser_output = analyzer_output.get("parser_output") if isinstance(analyzer_output.get("parser_output"), Mapping) else None
            if parser_output is None and isinstance(analyzer_output.get("universal"), Mapping):
                parser_output = {"universal": analyzer_output.get("universal")}
        else:
            entities_in = analyzer_output

        controllers: list[dict[str, Any]] = []
        services: list[dict[str, Any]] = []
        repositories: list[dict[str, Any]] = []
        dtos: list[dict[str, Any]] = []
        events: list[dict[str, Any]] = []

        calls: list[dict[str, Any]] = []
        dependencies: list[dict[str, Any]] = []

        for e in entities_in:
            if getattr(e, "type", None) == "controller":
                controllers.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "service":
                services.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "repository":
                repositories.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "dto":
                dtos.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "event":
                events.append(_entity_to_dict(e))
            elif getattr(e, "type", None) == "relationship":
                # Analyzer stores relationship payload as first element in `methods`.
                rels = list(getattr(e, "methods", []) or [])
                if rels and isinstance(rels[0], dict) and "from" in rels[0] and "to" in rels[0]:
                    calls.append({"from": rels[0]["from"], "to": rels[0]["to"]})

        from apkg import __version__ as apkg_version

        merged_metadata: dict[str, Any] = dict(self.metadata or {})
        merged_metadata.setdefault("generated_at", datetime.now(timezone.utc).isoformat())
        merged_metadata.setdefault("apkg_version", apkg_version)

        universal = _normalize_universal_section(parser_output, entities_in)
        universal["contracts"] = _universal_contracts(universal)

        # Build call graph analysis if available
        call_graph_analysis = None
        if HAS_CALL_GRAPH and parser_output and "call_graph_data" in parser_output:
            try:
                call_graph_data = parser_output["call_graph_data"]
                if call_graph_data and isinstance(call_graph_data, list):
                    # Convert to MethodCall objects if they're dicts
                    method_calls = []
                    for call_data in call_graph_data:
                        if hasattr(call_data, "caller_class"):
                            # Already a MethodCall object
                            method_calls.append(call_data)
                        elif isinstance(call_data, dict):
                            # Create MethodCall from dict (for compatibility)
                            method_calls.append(MethodCall(
                                caller_class=call_data.get("caller_class", ""),
                                caller_method=call_data.get("caller_method", ""),
                                callee=call_data.get("callee", ""),
                                call_type=call_data.get("call_type", "external"),
                                line=call_data.get("line", 0),
                                qualifier=call_data.get("qualifier")
                            ))
                    
                    if method_calls:
                        builder = build_call_graph(method_calls)
                        call_graph_analysis = {
                            "metrics": builder.get_metrics(),
                            "cycles": builder.find_cycles(),
                            "strongly_connected_components": builder.get_strongly_connected_components()
                        }
                        
                        # Advanced graph analysis with NetworkX
                        if HAS_GRAPH_ANALYSIS:
                            try:
                                # Analyze graph structure
                                graph_analysis = analyze_graph(builder.graph)
                                call_graph_analysis["graph_analysis"] = {
                                    "global_metrics": graph_analysis.get("metrics", {}),
                                    "hotspots": graph_analysis.get("hotspots", []),
                                    "communities": graph_analysis.get("communities", []),
                                    "centrality_summary": self._summarize_centrality(graph_analysis.get("centrality", {}))
                                }
                                
                                # Validate architecture
                                arch_validation = validate_architecture(builder.graph)
                                call_graph_analysis["architecture_validation"] = {
                                    "violations": arch_validation.get("violations", []),
                                    "summary": arch_validation.get("summary", {})
                                }
                                
                                # Coupling analysis
                                if HAS_COUPLING_ANALYSIS and call_graph_data:
                                    coupling_analysis = analyze_coupling_from_calls(call_graph_data)
                                    call_graph_analysis["coupling_analysis"] = coupling_analysis
                            except Exception:
                                # Si falla el análisis avanzado, continuar sin él
                                pass
            except Exception:
                # Si falla el análisis del call graph, continuar sin él
                pass
        
        # Cohesion analysis (independent from call graph)
        cohesion_analysis = None
        if HAS_COUPLING_ANALYSIS and parser_output:
            try:
                cohesion_analysis = analyze_cohesion_from_parser_output(parser_output)
            except Exception:
                # Si falla el análisis de cohesión, continuar sin él
                pass

        model = {
            "schema_version": "1.0",
            "metadata": merged_metadata,
            "entities": {
                "controllers": controllers,
                "services": services,
                "repositories": repositories,
                "dtos": dtos,
                "events": events,
            },
            "relations": {"calls": calls, "dependencies": dependencies},
            "universal": universal,
        }
        
        # Add call graph analysis to model if available
        if call_graph_analysis:
            model["call_graph"] = call_graph_analysis
        
        # Add cohesion analysis to model if available
        if cohesion_analysis:
            model["cohesion_analysis"] = cohesion_analysis
        
        # Smell detection (requires model to be built first)
        smell_analysis = None
        if HAS_SMELL_DETECTION:
            try:
                smell_analysis = detect_smells(model)
            except Exception:
                # Si falla la detección de smells, continuar sin ella
                pass
        
        # Add smell analysis to model if available
        if smell_analysis:
            model["smell_analysis"] = smell_analysis
        
        # Flow analysis (requires call_graph to be available)
        flow_analysis = None
        if HAS_FLOW_ANALYSIS and call_graph_analysis:
            try:
                flows, flow_summary = analyze_flows(model)
                flow_analysis = {
                    "flows": [flow.to_dict() for flow in flows],
                    "summary": flow_summary,
                    "critical_flows": []
                }
                # Get critical flows (top 10)
                analyzer = FlowAnalyzer()
                analyzer.flows = flows
                critical_flows = analyzer.get_critical_flows(limit=10)
                flow_analysis["critical_flows"] = [flow.to_dict() for flow in critical_flows]
            except Exception:
                # Si falla el análisis de flows, continuar sin él
                pass
        
        # Add flow analysis to model if available
        if flow_analysis:
            model["flow_analysis"] = flow_analysis
        
        # Architecture scoring (requires all analyses to be complete)
        architecture_score = None
        if HAS_SCORING:
            try:
                architecture_score = calculate_architecture_score(model)
            except Exception:
                # Si falla el scoring, continuar sin él
                pass
        
        # Add architecture score to model if available
        if architecture_score:
            model["architecture_score"] = architecture_score
        
        # Generate analysis report (requires all analyses to be complete)
        analysis_report = None
        if HAS_REPORT_GENERATION:
            try:
                project_name = model.get("project_name", "Unknown Project")
                analysis_report = generate_analysis_report(model, project_name)
            except Exception:
                # Si falla la generación del reporte, continuar sin él
                pass
        
        # Add analysis report to model if available
        if analysis_report:
            model["analysis_report"] = analysis_report
        
        # Generate automatic descriptions (requires model to be complete)
        if HAS_DESCRIPTION_GENERATOR:
            try:
                model = enrich_with_descriptions(model)
            except Exception:
                # Si falla la generación de descripciones, continuar sin ellas
                pass
        
        # Detect technology stack (requires complete model)
        if HAS_STACK_DETECTOR:
            try:
                stack = detect_stack(model)
                model["technology_stack"] = stack.to_dict()
            except Exception:
                # Si falla la detección de stack, continuar sin ella
                pass

        self._validate(model)
        return model

    def _summarize_centrality(self, centrality_data: dict[str, dict[str, float]]) -> dict[str, Any]:
        """Crea un resumen de las métricas de centralidad."""
        if not centrality_data:
            return {}
        
        # Top 10 por PageRank
        by_pagerank = sorted(
            centrality_data.items(),
            key=lambda x: x[1].get("pagerank", 0.0),
            reverse=True
        )[:10]
        
        # Top 10 por Betweenness
        by_betweenness = sorted(
            centrality_data.items(),
            key=lambda x: x[1].get("betweenness_centrality", 0.0),
            reverse=True
        )[:10]
        
        return {
            "top_by_pagerank": [
                {"node": node, "score": metrics.get("pagerank", 0.0)}
                for node, metrics in by_pagerank
            ],
            "top_by_betweenness": [
                {"node": node, "score": metrics.get("betweenness_centrality", 0.0)}
                for node, metrics in by_betweenness
            ]
        }
    
    def _validate(self, model: dict[str, Any]) -> None:
        """Validate the model against the embedded JSON Schema."""
        from jsonschema import Draft202012Validator  # type: ignore

        Draft202012Validator(MODEL_SCHEMA_V1).validate(model)
