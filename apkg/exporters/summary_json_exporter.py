from __future__ import annotations

import json
from dataclasses import dataclass
from pathlib import Path
from typing import Any

from .markdown_exporter import (
    _analysis_confidence,
    _analysis_duration_seconds,
    _format_duration,
    _generated_at_label,
    _project_display_name,
)


NOT_CAPTURED = "No capturado"

ENTITY_METADATA = {
    "controllers": {
        "role": "Punto de entrada HTTP",
        "responsibility": "Recibe peticiones, las enruta al servicio adecuado y define la superficie de la API.",
        "reading_hint": "Empieza aquí si quieres entender cómo entra el tráfico y qué expone la aplicación.",
    },
    "services": {
        "role": "Capa de orquestación del negocio",
        "responsibility": "Coordina casos de uso, aplica reglas de negocio y separa el flujo del transporte.",
        "reading_hint": "Lee los servicios después para entender qué hace realmente la aplicación.",
    },
    "repositories": {
        "role": "Borde de persistencia",
        "responsibility": "Encapsula el acceso a datos y a la persistencia.",
        "reading_hint": "Los repositorios te ayudan a localizar dónde entra o sale la información de la base de datos.",
    },
    "dtos": {
        "role": "Contrato de datos",
        "responsibility": "Representa datos de transporte entre capas o expuestos al cliente.",
        "reading_hint": "Los DTOs aclaran qué información sale de forma intencional fuera del dominio.",
    },
    "events": {
        "role": "Evento de dominio",
        "responsibility": "Representa un cambio relevante del sistema o una señal consumible por otras partes.",
        "reading_hint": "Los eventos ayudan a identificar cambios y notificaciones del dominio.",
    },
}

DOCUMENT_MAP = [
    {
        "section": "Resumen ejecutivo",
        "purpose": "Explica qué es la aplicación, cómo está estructurada y por qué importa el análisis.",
    },
    {
        "section": "Mapa de arquitectura",
        "purpose": "Muestra las capas y el recorrido principal de una petición.",
    },
    {
        "section": "Flujo de comunicación",
        "purpose": "Explica cómo viajan las peticiones entre controlador, servicio, repositorio y persistencia.",
    },
    {
        "section": "Inventario de entidades",
        "purpose": "Lista las clases más importantes con archivo, línea, rol y confianza.",
    },
    {
        "section": "Catálogo de endpoints",
        "purpose": "Resume la superficie pública de la API y la enlaza con el código fuente.",
    },
    {
        "section": "Glosario",
        "purpose": "Define los términos que necesita un nuevo miembro del equipo para leer el informe sin dudas.",
    },
    {
        "section": "Riesgos y límites",
        "purpose": "Muestra dónde el análisis estático puede ser incompleto o heurístico.",
    },
]

GLOSSARY = [
    {
        "term": "Controlador",
        "definition": "Clase que recibe peticiones HTTP y decide qué método de servicio debe atenderlas.",
        "why_it_matters": "Es el primer lugar que revisar para entender cómo responde la aplicación.",
    },
    {
        "term": "Servicio",
        "definition": "Clase que contiene el flujo de negocio y la lógica de orquestación.",
        "why_it_matters": "Aquí suele vivir el caso de uso real.",
    },
    {
        "term": "Repositorio",
        "definition": "Objeto de borde que oculta los detalles del acceso a datos o almacenamiento.",
        "why_it_matters": "Te indica dónde se persiste la información y cómo se recupera.",
    },
    {
        "term": "DTO",
        "definition": "Objeto de transferencia de datos para mover información entre capas o exponerla en una API.",
        "why_it_matters": "Evita que los modelos internos se filtren directamente al contrato externo.",
    },
    {
        "term": "Confianza",
        "definition": "Puntuación heurística que describe cuán seguro está el analizador de una entidad o endpoint.",
        "why_it_matters": "Ayuda a priorizar qué confiar y qué revisar manualmente.",
    },
    {
        "term": "Trazabilidad",
        "definition": "Capacidad de ir desde un hallazgo generado hasta el archivo y la línea exacta en el código fuente.",
        "why_it_matters": "Mantiene la documentación auditable.",
    },
    {
        "term": "Huella",
        "definition": "Hash determinista para detectar estabilidad o deriva en el código analizado.",
        "why_it_matters": "Permite comparar resultados entre ejecuciones con confianza.",
    },
]

HEAVY_CLASS_METHOD_THRESHOLD = 6
FAT_CONTROLLER_METHOD_THRESHOLD = 5
FAT_SERVICE_METHOD_THRESHOLD = 8
GOD_CLASS_METHOD_THRESHOLD = 12
INSTABILITY_THRESHOLD = 0.75
INSTABILITY_MIN_EFFERENT = 3
LAYER_ISSUE_TOPIC = "Capas mal definidas"
LAYER_ACCESS_TOPIC = "Acceso directo a persistencia"
DTO_OUTGOING_TOPIC = "DTO con dependencias salientes"
REPOSITORY_OUTGOING_TOPIC = "Repositorio con dependencias salientes"
CONTEXT_ISSUE_TOPIC = "Contextos mal delimitados"
MODULE_ISSUE_TOPIC = "Módulos mal delimitados"
MODULE_ROOT_SEGMENTS = {"src", "main", "java", "kotlin", "test", "tests", "resources"}
MODULE_GENERIC_SEGMENTS = {"com", "org", "net", "io", "app", "apps", "common", "shared", "core"}
MODULE_LAYER_SEGMENTS = {
    "controller",
    "controllers",
    "service",
    "services",
    "repository",
    "repositories",
    "dto",
    "dtos",
    "entity",
    "entities",
    "model",
    "models",
    "domain",
    "config",
    "configs",
    "exception",
    "exceptions",
    "mapper",
    "mappers",
    "util",
    "utils",
    "utility",
    "client",
    "clients",
    "adapter",
    "adapters",
    "api",
    "infrastructure",
    "infra",
}


def _as_list(value: Any) -> list[Any]:
    return [] if value is None else list(value)


def _ensure_list_of_dicts(value: Any) -> list[dict[str, Any]]:
    return [item for item in _as_list(value) if isinstance(item, dict)]


def _text(value: Any, default: str = "") -> str:
    return default if value is None else str(value)


def _detection_metadata(model: dict[str, Any]) -> dict[str, Any]:
    metadata = model.get("metadata", {}) or {}
    detection = metadata.get("detection", {}) or {}
    return detection if isinstance(detection, dict) else {}


def _unique_java_files(model: dict[str, Any]) -> int:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    if not project_path:
        return 0
    root = Path(project_path)
    if not root.is_dir():
        return 0
    try:
        return sum(1 for _ in root.rglob("*.java"))
    except OSError:
        return 0


def _code_line_count(model: dict[str, Any]) -> int:
    metadata = model.get("metadata", {}) or {}
    project_path = _text(metadata.get("project_path"), "").strip()
    if not project_path:
        return 0
    root = Path(project_path)
    if not root.is_dir():
        return 0
    total = 0
    try:
        for java_file in root.rglob("*.java"):
            try:
                total += len(java_file.read_text(encoding="utf-8", errors="ignore").splitlines())
            except OSError:
                continue
    except OSError:
        return 0
    return total


def _kind_metadata(kind: str) -> dict[str, str]:
    from apkg.exporters.report_locale import t as _t

    meta = ENTITY_METADATA.get(
        kind,
        {
            "role": "Componente de la aplicación",
            "responsibility": "Ayuda a explicar la estructura del código.",
            "reading_hint": "Inspecciona el archivo fuente y sigue los métodos.",
        },
    )
    # PDF27-06: entity role prose translates with the report language.
    return {key: _t(value) for key, value in meta.items()}


def _entity_methods(item: dict[str, Any]) -> list[str]:
    def _method_name(m: Any) -> str:
        if isinstance(m, dict):
            return _text(m.get("name"), "")
        return _text(m, "")
    return [
        _method_name(method).strip()
        for method in _as_list(item.get("methods", []))
        if _method_name(method).strip()
    ]


def _entity_endpoints(model: dict[str, Any], item: dict[str, Any]) -> list[dict[str, Any]]:
    controller_name = _text(item.get("name"), "")
    file_name = _text(item.get("file"), "")
    stem = Path(file_name).stem if file_name else ""
    endpoints: list[dict[str, Any]] = []
    for endpoint in _as_list(model.get("endpoints", [])):
        if not isinstance(endpoint, dict):
            continue
        controller = _text(endpoint.get("controller"), "")
        if controller and controller in {controller_name, stem}:
            method = _text(endpoint.get("method"), "DESCONOCIDO")
            route = _text(endpoint.get("route"), "/")
            endpoints.append(
                {
                    "method": method,
                    "route": route,
                    "description": f"Gestiona {method} {route}",
                }
            )
    return endpoints


def _entity_summary_item(model: dict[str, Any], item: dict[str, Any], kind: str) -> dict[str, Any]:
    meta = _kind_metadata(kind)
    name = _text(item.get("name"), "Desconocido")
    methods = _entity_methods(item)
    method_profiles = _as_list(item.get("method_profiles", []))
    method_summary = item.get("method_summary", {}) or {}
    endpoints = _entity_endpoints(model, item) if kind == "controllers" else []
    summary = {
        "kind": kind,
        "name": name,
        "file": _text(item.get("file"), NOT_CAPTURED),
        "line": item.get("line", 0),
        "role": meta["role"],
        "responsibility": meta["responsibility"],
        "reading_hint": meta["reading_hint"],
        "methods": methods,
        "method_profiles": method_profiles,
        "method_summary": method_summary,
        "confidence": item.get("confidence"),
        "confidence_level": item.get("confidence_level"),
        "confidence_breakdown": item.get("confidence_breakdown"),
        "confidence_factors": item.get("confidence_factors"),
        "importance_score": item.get("importance_score"),
        "source": {
            "file": _text(item.get("file"), NOT_CAPTURED),
            "line": item.get("line", 0),
        },
        "summary": f"{name} es {meta['role'].lower()} que {meta['responsibility'].lower()}",
    }
    if method_summary:
        summary["primary_intent"] = method_summary.get("primary_intent")
        summary["top_methods"] = method_summary.get("top_methods", [])
    if kind == "controllers":
        summary["endpoints"] = endpoints
        summary["endpoint_count"] = len(endpoints)
    return summary


def _entity_summary(model: dict[str, Any], kind: str) -> list[dict[str, Any]]:
    entities = model.get("entities", {}) or {}
    return [
        _entity_summary_item(model, item, kind)
        for item in _as_list(entities.get(kind, []))
        if isinstance(item, dict)
    ]


def _endpoint_summary(model: dict[str, Any]) -> list[dict[str, Any]]:
    summaries: list[dict[str, Any]] = []
    for endpoint in _as_list(model.get("endpoints", [])):
        if not isinstance(endpoint, dict):
            continue
        method = _text(endpoint.get("method"), "DESCONOCIDO")
        route = _text(endpoint.get("route"), "/")
        controller = _text(endpoint.get("controller"), "Desconocido")
        summaries.append(
            {
                "method": method,
                "route": route,
                "controller": controller,
                "file": _text(endpoint.get("file"), NOT_CAPTURED),
                "description": f"{method} {route} es atendido por {controller}.",
            }
        )
    return summaries


def _entity_inventory(model: dict[str, Any]) -> dict[str, list[dict[str, Any]]]:
    return {
        "controllers": _entity_summary(model, "controllers"),
        "services": _entity_summary(model, "services"),
        "repositories": _entity_summary(model, "repositories"),
        "dtos": _entity_summary(model, "dtos"),
        "events": _entity_summary(model, "events"),
    }


def _file_context_key(file_name: str) -> str:
    path = Path(_text(file_name, "").replace("\\", "/"))
    parts = [part for part in path.parts if part not in {"src", "main", "java", "kotlin", "test", "tests", "generated", "com", "org", "net", "io"}]
    if len(parts) >= 2:
        return ".".join(parts[:-1]).lower()
    if len(parts) == 1:
        return parts[0].lower()
    return "default"


def _context_label(context_key: str) -> str:
    return context_key if context_key != "default" else "contexto global"


def _context_entity_summary(item: dict[str, Any]) -> dict[str, Any]:
    return {
        "name": item.get("name", "Desconocido"),
        "kind": item.get("kind", "desconocido"),
        "file": item.get("source", {}).get("file", NOT_CAPTURED),
    }


def _context_map(model: dict[str, Any], inventory: dict[str, list[dict[str, Any]]] | None = None) -> list[dict[str, Any]]:
    inventory = inventory or _entity_inventory(model)
    contexts: dict[str, dict[str, Any]] = {}
    for kind, items in inventory.items():
        for item in items:
            context_key = _file_context_key(_text(item.get("file"), ""))
            context = contexts.setdefault(
                context_key,
                {
                    "context": _context_label(context_key),
                    "key": context_key,
                    "entity_count": 0,
                    "kinds": set(),
                    "entities": [],
                },
            )
            context["entity_count"] += 1
            context["kinds"].add(kind)
            context["entities"].append(_context_entity_summary(item))

    rows: list[dict[str, Any]] = []
    for context in contexts.values():
        entities = context["entities"]
        dominant_kind = min(context["kinds"]) if context["kinds"] else "desconocido"
        rows.append(
            {
                "context": context["context"],
                "key": context["key"],
                "entity_count": context["entity_count"],
                "dominant_kind": dominant_kind,
                "kinds": sorted(context["kinds"]),
                "entities": sorted(entities, key=lambda item: (item["kind"], item["name"])),
                "summary": f"{context['context']} agrupa {context['entity_count']} entidad(es) y combina {', '.join(sorted(context['kinds'])) or 'sin tipos'}.",
            }
        )
    rows.sort(key=lambda item: (item["entity_count"], item["context"]), reverse=True)
    return rows


def _context_map_index(context_map: list[dict[str, Any]]) -> dict[str, str]:
    index: dict[str, str] = {}
    for context in context_map:
        key = _text(context.get("key"), "default")
        for entity in _as_list(context.get("entities", [])):
            if isinstance(entity, dict):
                name = _text(entity.get("name"), "").strip()
                if name:
                    index[name] = key
    return index


def _context_boundary_health(model: dict[str, Any], inventory: dict[str, list[dict[str, Any]]] | None = None) -> dict[str, Any]:
    inventory = inventory or _entity_inventory(model)
    context_map = _context_map(model, inventory)
    index = _context_map_index(context_map)
    relations = model.get("relations", {}) or {}
    relation_edges = [
        rel
        for kind in ("calls", "dependencies")
        for rel in _as_list(relations.get(kind, []))
        if isinstance(rel, dict)
    ]

    cross_context_relations: list[str] = []
    internal_relations: list[str] = []
    for relation in relation_edges:
        source = _text(relation.get("from"), "").strip()
        target = _text(relation.get("to"), "").strip()
        source_context = index.get(source, "default")
        target_context = index.get(target, "default")
        label = f"{source} -> {target}"
        if source_context != target_context and source_context != "default" and target_context != "default":
            cross_context_relations.append(label)
        elif source_context == target_context and source_context != "default":
            internal_relations.append(label)

    issues: list[dict[str, str]] = []
    if len(context_map) > 1 and not cross_context_relations:
        issues.append({"topic": CONTEXT_ISSUE_TOPIC, "detail": "Existen varios contextos detectados, pero no se observan relaciones entre ellos; conviene verificar si el split real es correcto."})
    if cross_context_relations:
        issues.append({"topic": CONTEXT_ISSUE_TOPIC, "detail": f"Se detectaron relaciones cruzando contextos: {', '.join(cross_context_relations[:3])}."})

    return {
        "status": "alerta" if issues else "sana",
        "context_count": len(context_map),
        "contexts": [
            {
                "context": row["context"],
                "key": row["key"],
                "entity_count": row["entity_count"],
                "kinds": row["kinds"],
                "dominant_kind": row["dominant_kind"],
                "summary": row["summary"],
            }
            for row in context_map
        ],
        "cross_context_relations": cross_context_relations,
        "internal_relations": internal_relations,
        "issue_count": len(issues),
        "issues": issues,
    }


def _module_key_from_file(file_name: str) -> str:
    file_path = Path(_text(file_name, "").replace("\\", "/"))
    parts = [part for part in file_path.parts if part and part not in MODULE_ROOT_SEGMENTS]
    if not parts:
        return "default"
    package_parts = [part for part in parts[:-1] if part.lower() not in MODULE_GENERIC_SEGMENTS]
    while package_parts and package_parts[-1].lower() in MODULE_LAYER_SEGMENTS:
        package_parts.pop()
    if package_parts:
        return package_parts[-1].lower()
    stem = Path(parts[-1]).stem
    for suffix in ("Controller", "Service", "Repository", "DTO", "Dto", "Entity", "Model", "Config", "Exception", "Mapper", "Util", "Utility", "Client", "Adapter"):
        if stem.endswith(suffix):
            stem = stem[: -len(suffix)]
            break
    return stem.lower() or "default"


def _module_label(module_key: str) -> str:
    if module_key == "default":
        return "Default"
    return " ".join(part.capitalize() for part in module_key.replace("_", " ").replace("-", " ").split()) or "Default"


def _module_map(model: dict[str, Any], inventory: dict[str, list[dict[str, Any]]] | None = None) -> list[dict[str, Any]]:
    inventory = inventory or _entity_inventory(model)
    modules: dict[str, dict[str, Any]] = {}
    for kind, items in inventory.items():
        for item in items:
            module_key = _module_key_from_file(_text(item.get("file"), ""))
            module = modules.setdefault(
                module_key,
                {"module": _module_label(module_key), "key": module_key, "entity_count": 0, "kinds": set(), "entities": []},
            )
            module["entity_count"] += 1
            module["kinds"].add(kind)
            module["entities"].append(_context_entity_summary(item))

    rows: list[dict[str, Any]] = []
    for module in modules.values():
        entities = sorted(module["entities"], key=lambda item: (item["kind"], item["name"]))
        rows.append(
            {
                "module": module["module"],
                "key": module["key"],
                "entity_count": module["entity_count"],
                "kinds": sorted(module["kinds"]),
                "entities": entities,
                "summary": f"{module['module']} agrupa {module['entity_count']} entidad(es) y combina {', '.join(sorted(module['kinds'])) or 'sin tipos'}.",
            }
        )
    rows.sort(key=lambda item: (item["entity_count"], item["module"]), reverse=True)
    return rows


def _module_index(module_map: list[dict[str, Any]]) -> dict[str, str]:
    index: dict[str, str] = {}
    for module in module_map:
        key = _text(module.get("key"), "default")
        for entity in _as_list(module.get("entities", [])):
            if isinstance(entity, dict):
                name = _text(entity.get("name"), "").strip()
                if name:
                    index[name] = key
    return index


def _module_dependencies(model: dict[str, Any], inventory: dict[str, list[dict[str, Any]]] | None = None) -> dict[str, Any]:
    inventory = inventory or _entity_inventory(model)
    module_map = _module_map(model, inventory)
    module_by_entity = _module_index(module_map)
    relations = model.get("relations", {}) or {}
    relation_edges = [
        rel
        for kind in ("calls", "dependencies")
        for rel in _as_list(relations.get(kind, []))
        if isinstance(rel, dict)
    ]

    cross_module_relations: list[str] = []
    module_edges: list[dict[str, Any]] = []
    seen_edges: set[tuple[str, str]] = set()
    for relation in relation_edges:
        source = _text(relation.get("from"), "").strip()
        target = _text(relation.get("to"), "").strip()
        source_module = module_by_entity.get(source, "default")
        target_module = module_by_entity.get(target, "default")
        if not source_module or not target_module or source_module == target_module:
            continue
        label = f"{source} -> {target}"
        cross_module_relations.append(label)
        edge = (source_module, target_module)
        if edge not in seen_edges:
            seen_edges.add(edge)
            module_edges.append(
                {
                    "from": _module_label(source_module),
                    "to": _module_label(target_module),
                    "sources": [source],
                    "targets": [target],
                }
            )

    module_edges.sort(key=lambda item: (item["from"], item["to"]))
    cross_module_relations.sort()
    return {
        "status": "alerta" if cross_module_relations else "sana",
        "module_count": len(module_map),
        "module_edges": module_edges,
        "cross_module_relations": cross_module_relations,
        "issue_count": 1 if cross_module_relations else 0,
        "issues": [
            {
                "topic": MODULE_ISSUE_TOPIC,
                "detail": f"Se detectaron dependencias entre módulos: {', '.join(cross_module_relations[:3])}."
            }
        ] if cross_module_relations else [],
    }


def _class_nodes_from_universal(model: dict[str, Any]) -> list[dict[str, Any]]:
    universal = model.get("universal", {}) or {}
    nodes: list[dict[str, Any]] = []
    for item in _ensure_list_of_dicts(universal.get("classes", [])):
        name = _text(item.get("name"), "Desconocido").strip()
        if not name:
            continue
        nodes.append(
            {
                "name": name,
                "kind": _text(item.get("kind"), "component"),
                "file": _text(item.get("file"), NOT_CAPTURED),
                "line": int(item.get("line", 0) or 0),
                "visibility": _text(item.get("visibility"), "public"),
                "package": _text(item.get("package"), ""),
                "module": _text(item.get("module"), ""),
                "field_count": len(_as_list(item.get("fields", []))),
                "method_count": len(_as_list(item.get("methods", []))),
            }
        )
    if nodes:
        return nodes
    return [
        {
            "name": item.get("name", "Desconocido"),
            "kind": kind[:-1] if kind.endswith("s") else kind,
            "file": _text(item.get("file"), NOT_CAPTURED),
            "line": int(item.get("line", 0) or 0),
            "visibility": _text(item.get("visibility"), "public"),
            "package": "",
            "module": Path(_text(item.get("file"), "")).stem if _text(item.get("file"), "") else "",
            "field_count": len(_as_list(item.get("fields", []))),
            "method_count": len(_as_list(item.get("methods", []))),
        }
        for kind, items in _entity_inventory(model).items()
        for item in items
    ]


def _graph_edges_from_universal(model: dict[str, Any]) -> list[dict[str, Any]]:  # NOSONAR
    universal = model.get("universal", {}) or {}
    classes = _ensure_list_of_dicts(universal.get("classes", []))
    class_names = {_text(item.get("name"), "").strip() for item in classes if _text(item.get("name"), "").strip()}
    edges: list[dict[str, Any]] = []
    seen: set[tuple[str, str, str]] = set()

    def add_edge(source: str, target: str, kind: str) -> None:
        key = (source, target, kind)
        if not source or not target or key in seen:
            return
        seen.add(key)
        edges.append({"from": source, "to": target, "kind": kind})

    for item in classes:
        source = _text(item.get("name"), "").strip()
        if not source:
            continue
        for dependency in _as_list(item.get("dependencies", [])):
            target = _text(dependency, "").strip()
            if target:
                add_edge(source, target, "dependency")
        for base in _as_list(item.get("extends", [])):
            target = _text(base, "").strip()
            if target:
                add_edge(source, target, "extends")
        for interface in _as_list(item.get("implements", [])):
            target = _text(interface, "").strip()
            if target:
                add_edge(source, target, "implements")

    for relation in _as_list((model.get("relations", {}) or {}).get("calls", [])):
        if isinstance(relation, dict):
            add_edge(_text(relation.get("from"), "").strip(), _text(relation.get("to"), "").strip(), "calls")
    for relation in _as_list((model.get("relations", {}) or {}).get("dependencies", [])):
        if isinstance(relation, dict):
            add_edge(_text(relation.get("from"), "").strip(), _text(relation.get("to"), "").strip(), "dependency")

    for edge in list(edges):
        if edge["to"] not in class_names:
            class_names.add(edge["to"])
            edges.append(
                {
                    "from": edge["to"],
                    "to": edge["to"],
                    "kind": "external",
                }
            )

    edges.sort(key=lambda item: (item["kind"], item["from"], item["to"]))
    return edges


def _graph_cycles(nodes: list[dict[str, Any]], edges: list[dict[str, Any]]) -> list[list[str]]:  # NOSONAR
    adjacency: dict[str, set[str]] = {str(node.get("name", "")): set() for node in nodes if str(node.get("name", "")).strip()}
    node_names = set(adjacency)
    for edge in edges:
        source = _text(edge.get("from"), "").strip()
        target = _text(edge.get("to"), "").strip()
        if source in node_names and target in node_names:
            adjacency.setdefault(source, set()).add(target)

    visited: set[str] = set()
    stack: list[str] = []
    stack_index: dict[str, int] = {}
    cycles: list[list[str]] = []
    seen_cycles: set[tuple[str, ...]] = set()

    def _record_cycle(start_index: int, node: str) -> None:
        cycle = stack[start_index:] + [node]
        canonical = tuple(sorted(cycle))
        if canonical not in seen_cycles:
            seen_cycles.add(canonical)
            cycles.append(cycle)

    def _visit(node: str) -> None:
        visited.add(node)
        stack_index[node] = len(stack)
        stack.append(node)
        for neighbor in sorted(adjacency.get(node, set())):
            if neighbor not in visited:
                _visit(neighbor)
            elif neighbor in stack_index:
                _record_cycle(stack_index[neighbor], neighbor)
        stack.pop()
        stack_index.pop(node, None)

    for node in sorted(adjacency):
        if node not in visited:
            _visit(node)

    cycles.sort(key=lambda cycle: (len(cycle), cycle[0] if cycle else "", cycle))
    return cycles[:10]


def _graph_central_nodes(nodes: list[dict[str, Any]], edges: list[dict[str, Any]]) -> list[dict[str, Any]]:
    outgoing: dict[str, int] = {str(node.get("name", "")): 0 for node in nodes if str(node.get("name", "")).strip()}
    incoming: dict[str, int] = dict(outgoing)
    degree: dict[str, int] = dict(outgoing)
    for edge in edges:
        source = _text(edge.get("from"), "").strip()
        target = _text(edge.get("to"), "").strip()
        if source in degree:
            outgoing[source] = outgoing.get(source, 0) + 1
            degree[source] = degree.get(source, 0) + 1
        if target in degree:
            incoming[target] = incoming.get(target, 0) + 1
            degree[target] = degree.get(target, 0) + 1
    ranked = sorted(
        (
            {
                "name": name,
                "degree": degree.get(name, 0),
                "incoming": incoming.get(name, 0),
                "outgoing": outgoing.get(name, 0),
            }
            for name in degree
        ),
        key=lambda item: (item["degree"], item["outgoing"], item["name"]),
        reverse=True,
    )
    return ranked[:5]


def _find_shortest_path(nodes: list[dict[str, Any]], edges: list[dict[str, str]], source: str, target: str) -> list[str] | None:
    """BFS para encontrar el camino más corto entre source y target."""
    from collections import deque
    
    node_names = {node["name"] for node in nodes}
    adj = {node["name"]: [] for node in nodes}
    for edge in edges:
        from_node = edge.get("from", "")
        to_node = edge.get("to", "")
        # Only add edge if both nodes exist
        if from_node in node_names and to_node in node_names:
            adj[from_node].append(to_node)
    
    if source not in adj or target not in adj:
        return None
    
    queue = deque([(source, [source])])
    visited = {source}
    
    while queue:
        current, path = queue.popleft()
        if current == target:
            return path
        for neighbor in adj.get(current, []):
            if neighbor not in visited:
                visited.add(neighbor)
                queue.append((neighbor, path + [neighbor]))
    return None


def _compute_critical_paths(nodes: list[dict[str, Any]], edges: list[dict[str, str]], inventory: dict[str, list[dict[str, Any]]]) -> list[dict[str, Any]]:
    """Calcula caminos críticos entre controllers y repositories para trazado de impacto."""
    controllers = [c["name"] for c in inventory.get("controllers", [])]
    repositories = [r["name"] for r in inventory.get("repositories", [])]
    paths = []
    
    for ctrl in controllers[:3]:  # Top 3 controllers
        for repo in repositories[:2]:  # Top 2 repos
            path = _find_shortest_path(nodes, edges, ctrl, repo)
            if path and len(path) > 1:
                paths.append({
                    "source": ctrl,
                    "target": repo,
                    "path": path,
                    "length": len(path) - 1,
                    "hops": " → ".join(path),
                })
    return paths[:5]  # Limit to 5 critical paths


def _architecture_graph(model: dict[str, Any], inventory: dict[str, list[dict[str, Any]]] | None = None) -> dict[str, Any]:
    inventory = inventory or _entity_inventory(model)
    nodes = _class_nodes_from_universal(model)
    edges = _graph_edges_from_universal(model)
    cycles = _graph_cycles(nodes, edges)
    central_nodes = _graph_central_nodes(nodes, edges)
    critical_paths = _compute_critical_paths(nodes, edges, inventory)
    total_nodes = len(nodes)
    total_edges = len(edges)
    density = (total_edges / (total_nodes * max(total_nodes - 1, 1))) if total_nodes else 0.0
    hotspots = [
        {
            "name": item["name"],
            "why_it_matters": f"Tiene {item['degree']} conexión(es) y actúa como nodo de paso frecuente.",
        }
        for item in central_nodes[:3]
    ]
    module_map = _module_map(model, inventory)
    return {
        "node_total": total_nodes,
        "edge_total": total_edges,
        "density": round(density, 4),
        "has_cycles": bool(cycles),
        "cycle_count": len(cycles),
        "cycles": cycles,
        "central_nodes": central_nodes,
        "critical_paths": critical_paths,
        "hotspots": hotspots,
        "nodes": nodes,
        "edges": edges,
        "modules": module_map,
        "layers": [
            {"name": kind, "count": len(items), "items": [item["name"] for item in items[:5]]}
            for kind, items in inventory.items()
        ],
    }


def _architecture_score(
    architecture: dict[str, Any],
    layer_health: dict[str, Any],
    context_health: dict[str, Any],
    module_dependencies: dict[str, Any],
    heavy_classes: list[dict[str, Any]],
    unstable_entities: list[dict[str, Any]] | None = None,
) -> dict[str, Any]:
    total_nodes = int(architecture.get("node_total", 0) or 0)
    total_edges = int(architecture.get("edge_total", 0) or 0)
    density = float(architecture.get("density", 0.0) or 0.0)
    cycle_count = int(architecture.get("cycle_count", 0) or 0)
    layer_issues = int(layer_health.get("issue_count", 0) or 0)
    context_issues = int(context_health.get("issue_count", 0) or 0)
    module_issues = int(module_dependencies.get("issue_count", 0) or 0)
    heavy_count = len(heavy_classes)
    instability_count = len(unstable_entities or [])

    coupling_score = max(0.0, 100.0 - (density * 120.0) - (cycle_count * 12.0) - (module_issues * 7.0))
    modularity_score = max(0.0, 100.0 - (module_issues * 15.0) - (context_issues * 8.0))
    complexity_score = max(0.0, 100.0 - (heavy_count * 8.0) - (layer_issues * 5.0))
    layering_score = max(0.0, 100.0 - (layer_issues * 14.0))
    instability_score = max(0.0, 100.0 - (instability_count * 6.0))
    overall = round((coupling_score + modularity_score + complexity_score + layering_score + instability_score) / 5.0)
    if overall >= 85:
        severity = "sana"
    elif overall >= 70:
        severity = "moderada"
    elif overall >= 50:
        severity = "riesgosa"
    else:
        severity = "crítica"

    return {
        "overall": overall,
        "severity": severity,
        "subscores": {
            "coupling": round(coupling_score),
            "modularity": round(modularity_score),
            "complexity": round(complexity_score),
            "layering": round(layering_score),
            "instability": round(instability_score),
        },
        "signals": {
            "nodes": total_nodes,
            "edges": total_edges,
            "density": density,
            "cycles": cycle_count,
            "layer_issues": layer_issues,
            "context_issues": context_issues,
            "module_issues": module_issues,
            "heavy_classes": heavy_count,
            "unstable_entities": instability_count,
        },
    }


def _architecture_insights(
    architecture: dict[str, Any],
    score: dict[str, Any],
    layer_health: dict[str, Any],
    context_health: dict[str, Any],
    module_dependencies: dict[str, Any],
    heavy_classes: list[dict[str, Any]],
    unstable_entities: list[dict[str, Any]] | None = None,
) -> list[dict[str, str]]:
    insights: list[dict[str, str]] = []
    central_nodes = architecture.get("central_nodes", []) or []
    if central_nodes:
        node = central_nodes[0]
        insights.append({"kind": "hallazgo", "subject": node.get("name", "Desconocido"), "message": f"{node.get('name', 'Desconocido')} concentra {node.get('degree', 0)} conexión(es) y merece revisión como nodo de paso."})
    if architecture.get("cycle_count", 0):
        insights.append({"kind": "riesgo", "subject": "ciclos", "message": f"Se observan {architecture.get('cycle_count', 0)} ciclo(s) en el grafo; el acoplamiento circular puede crecer rápido."})
    if heavy_classes:
        top = heavy_classes[0]
        smell_label = top.get("smell", "heavy_class").replace("_", " ")
        insights.append({"kind": "riesgo", "subject": top.get("name", "Desconocida"), "message": f"{top.get('name', 'Desconocida')} ({smell_label}) concentra {top.get('method_count', 0)} métodos; conviene dividir responsabilidades."})
    if unstable_entities:
        top_unstable = unstable_entities[0]
        insights.append({"kind": "riesgo", "subject": top_unstable.get("name", "Desconocida"), "message": f"{top_unstable.get('name', 'Desconocida')} tiene inestabilidad {top_unstable.get('instability', 0):.0%}; depende de {top_unstable.get('efferent', 0)} clase(s) y puede romperse ante cambios."})
    if module_dependencies.get("issue_count"):
        insights.append({"kind": "riesgo", "subject": "módulos", "message": f"Hay {module_dependencies.get('issue_count', 0)} señal(es) de dependencia entre módulos; revisa fronteras y dependencias cruzadas."})
    if layer_health.get("issue_count"):
        insights.append({"kind": "riesgo", "subject": "capas", "message": f"Se detectaron {layer_health.get('issue_count', 0)} señal(es) de desalineación por capas."})
    if context_health.get("issue_count"):
        insights.append({"kind": "riesgo", "subject": "contextos", "message": f"Se detectaron {context_health.get('issue_count', 0)} señal(es) de contexto mal delimitado."})
    if score.get("overall", 0) >= 80:
        insights.append({"kind": "recomendación", "subject": "base sólida", "message": "La arquitectura está relativamente estable; el siguiente paso útil es aumentar trazabilidad entre módulos y dependencias críticas."})
    else:
        insights.append({"kind": "recomendación", "subject": "prioridad", "message": "Prioriza reducir ciclos, inestabilidad y clases pesadas antes de ampliar funcionalidad."})
    return insights


def _extend_risks_from_cycles(risks: list[dict[str, str]], architecture: dict[str, Any]) -> None:
    if isinstance(architecture, dict) and architecture.get("has_cycles"):
        cycles = architecture.get("cycle_count", 0)
        risks.append(
            {
                "topic": "Dependencias circulares",
                "detail": f"Se detectaron {cycles} ciclo(s) en el grafo de relaciones; conviene revisar acoplamientos y dirección del flujo.",
            }
        )


def _extend_risks_from_health(risks: list[dict[str, str]], health: dict[str, Any], topic: str, fallback_phrase: str) -> None:
    if not isinstance(health, dict) or not health.get("issue_count"):
        return
    issues = health.get("issues", []) or []
    first_issue = issues[0] if issues else {}
    risks.append(
        {
            "topic": topic,
            "detail": f"Se detectaron {health.get('issue_count', 0)} señal(es) de desalineación de {fallback_phrase}. Ejemplo: {first_issue.get('detail', f'Revisar {fallback_phrase}')} ",
        }
    )
    risks.extend(issue for issue in issues if isinstance(issue, dict))


def _extend_risks_from_heavy_classes(risks: list[dict[str, str]], heavy_classes: list[dict[str, Any]]) -> None:
    if not heavy_classes:
        return
    names = ", ".join(item["name"] for item in heavy_classes[:3])
    risks.append(
        {
            "topic": "Clases demasiado pesadas",
            "detail": f"Se detectaron {len(heavy_classes)} clase(s) con {HEAVY_CLASS_METHOD_THRESHOLD}+ métodos; las más destacadas son: {names}.",
        }
    )


def _layer_issue(detail: str) -> dict[str, str]:
    return {"topic": LAYER_ISSUE_TOPIC, "detail": detail}


def _relation_name_index(inventory: dict[str, list[dict[str, Any]]]) -> dict[str, str]:
    index: dict[str, str] = {}
    for kind, items in inventory.items():
        for item in items:
            name = _text(item.get("name"), "").strip()
            if name:
                index[name] = kind
    return index


def _layer_relationship_signals(model: dict[str, Any], inventory: dict[str, list[dict[str, Any]]]) -> dict[str, list[str]]:
    index = _relation_name_index(inventory)
    signals = {
        "controller_to_service": [],
        "service_to_repository": [],
        "direct_controller_repository": [],
        "dto_outgoing": [],
        "repository_outgoing": [],
    }
    relation_edges = [
        rel
        for kind in ("calls", "dependencies")
        for rel in _as_list((model.get("relations", {}) or {}).get(kind, []))
        if isinstance(rel, dict)
    ]
    for relation in relation_edges:
        source = _text(relation.get("from"), "").strip()
        target = _text(relation.get("to"), "").strip()
        source_kind = index.get(source, "")
        target_kind = index.get(target, "")
        label = f"{source} -> {target}"
        if source_kind == "controllers" and target_kind == "services":
            signals["controller_to_service"].append(label)
        elif source_kind == "services" and target_kind == "repositories":
            signals["service_to_repository"].append(label)
        elif source_kind == "controllers" and target_kind == "repositories":
            signals["direct_controller_repository"].append(label)
        elif source_kind == "dtos" and target_kind in {"controllers", "services", "repositories"}:
            signals["dto_outgoing"].append(label)
        elif source_kind == "repositories" and target_kind in {"controllers", "services", "dtos"}:
            signals["repository_outgoing"].append(label)
    return signals


def _layer_health_issues(inventory: dict[str, list[dict[str, Any]]], signals: dict[str, list[str]]) -> list[dict[str, str]]:
    issues: list[dict[str, str]] = []
    controllers_present = bool(inventory.get("controllers"))
    services_present = bool(inventory.get("services"))
    repositories_present = bool(inventory.get("repositories"))
    if controllers_present and not services_present:
        issues.append(_layer_issue("Hay controladores, pero no se detectaron servicios para sostener la capa de negocio."))
    if services_present and not repositories_present:
        issues.append(_layer_issue("Hay servicios, pero no se detectaron repositorios para cerrar la capa de persistencia."))
    if controllers_present and services_present and not signals["controller_to_service"]:
        issues.append(_layer_issue("No se detectaron llamadas de controlador a servicio; puede haber un salto de capa o una convención de nombres rota."))
    if services_present and repositories_present and not signals["service_to_repository"]:
        issues.append(_layer_issue("No se detectaron dependencias de servicio a repositorio; el flujo por capas parece incompleto."))
    if signals["direct_controller_repository"]:
        issues.append({"topic": LAYER_ACCESS_TOPIC, "detail": f"Se detectaron accesos directos de controladores a repositorios: {', '.join(signals['direct_controller_repository'][:3])}."})
    if signals["dto_outgoing"]:
        issues.append({"topic": DTO_OUTGOING_TOPIC, "detail": f"Se detectaron DTOs apuntando a otras capas: {', '.join(signals['dto_outgoing'][:3])}."})
    if signals["repository_outgoing"]:
        issues.append({"topic": REPOSITORY_OUTGOING_TOPIC, "detail": f"Se detectaron repositorios apuntando a capas superiores: {', '.join(signals['repository_outgoing'][:3])}."})
    return issues


def _layer_health(model: dict[str, Any], inventory: dict[str, list[dict[str, Any]]] | None = None) -> dict[str, Any]:
    inventory = inventory or _entity_inventory(model)
    signals = _layer_relationship_signals(model, inventory)
    issues = _layer_health_issues(inventory, signals)
    return {
        "status": "alerta" if issues else "sana",
        **signals,
        "issue_count": len(issues),
        "issues": issues,
    }


def _classify_smell(kind: str, method_count: int) -> str:
    """Return smell type for a heavy class based on its layer and method count."""
    if method_count >= GOD_CLASS_METHOD_THRESHOLD:
        return "god_class"
    if kind == "controllers":
        return "fat_controller"
    if kind == "services":
        return "fat_service"
    return "heavy_class"


def _classify_severity(method_count: int) -> str:
    if method_count >= GOD_CLASS_METHOD_THRESHOLD:
        return "crítica"
    if method_count >= HEAVY_CLASS_METHOD_THRESHOLD + 4:
        return "alta"
    return "moderada"


def _heavy_classes(model: dict[str, Any]) -> list[dict[str, Any]]:
    inventory = _entity_inventory(model)
    heavy: list[dict[str, Any]] = []
    for kind, items in inventory.items():
        for item in items:
            method_count = len(_as_list(item.get("methods", [])))
            if method_count < HEAVY_CLASS_METHOD_THRESHOLD:
                continue
            smell = _classify_smell(kind, method_count)
            severity = _classify_severity(method_count)
            heavy.append(
                {
                    "kind": kind,
                    "smell": smell,
                    "severity": severity,
                    "name": item.get("name", "Desconocido"),
                    "method_count": method_count,
                    "role": item.get("role", "Desconocido"),
                    "summary": item.get("summary", ""),
                    "why_it_matters": f"Tiene {method_count} método(s) ({smell.replace('_', ' ')}); conviene revisar si concentra demasiadas responsabilidades.",
                }
            )
    heavy.sort(key=lambda item: (item["method_count"], item["name"]), reverse=True)
    return heavy


def _compute_instability(nodes: list[dict[str, Any]], edges: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Compute instability = efferent / (efferent + afferent) per node.
    Flag nodes with instability >= INSTABILITY_THRESHOLD and efferent >= INSTABILITY_MIN_EFFERENT.
    """
    node_names = {str(n.get("name", "")).strip() for n in nodes if str(n.get("name", "")).strip()}
    efferent: dict[str, int] = {n: 0 for n in node_names}
    afferent: dict[str, int] = {n: 0 for n in node_names}
    for edge in edges:
        s = _text(edge.get("from"), "").strip()
        t = _text(edge.get("to"), "").strip()
        if s == t or edge.get("kind") == "external":
            continue
        if s in node_names:
            efferent[s] = efferent.get(s, 0) + 1
        if t in node_names:
            afferent[t] = afferent.get(t, 0) + 1
    unstable: list[dict[str, Any]] = []
    for name in node_names:
        e = efferent.get(name, 0)
        a = afferent.get(name, 0)
        total = e + a
        if total == 0 or e < INSTABILITY_MIN_EFFERENT:
            continue
        inst = e / total
        if inst >= INSTABILITY_THRESHOLD:
            unstable.append(
                {
                    "name": name,
                    "instability": round(inst, 2),
                    "efferent": e,
                    "afferent": a,
                    "why_it_matters": f"Depende de {e} clase(s) y solo {a} dependen de ella; cambios en sus dependencias pueden romperla.",
                }
            )
    unstable.sort(key=lambda x: (x["instability"], x["efferent"], x["name"]), reverse=True)
    return unstable[:10]


def _architecture_smells(heavy_classes: list[dict[str, Any]], unstable_entities: list[dict[str, Any]]) -> dict[str, Any]:
    """Aggregate all architectural smells into a structured report."""
    fat_controllers = [h for h in heavy_classes if h["smell"] == "fat_controller"]
    fat_services = [h for h in heavy_classes if h["smell"] == "fat_service"]
    god_classes = [h for h in heavy_classes if h["smell"] == "god_class"]
    other_heavy = [h for h in heavy_classes if h["smell"] == "heavy_class"]
    return {
        "fat_controllers": fat_controllers,
        "fat_services": fat_services,
        "god_classes": god_classes,
        "other_heavy": other_heavy,
        "unstable_entities": unstable_entities,
        "total": len(fat_controllers) + len(fat_services) + len(god_classes) + len(other_heavy) + len(unstable_entities),
    }


_INTENT_PREFIXES: list[tuple[str, str]] = [
    ("auth", "autenticación y autorización"),
    ("login", "autenticación y autorización"),
    ("token", "autenticación y autorización"),
    ("register", "registro y alta de usuarios"),
    ("create", "alta de recursos"),
    ("save", "persistencia de cambios"),
    ("update", "actualización de estado y datos"),
    ("delete", "eliminación y limpieza"),
    ("remove", "eliminación y limpieza"),
    ("find", "consulta y búsqueda"),
    ("get", "consulta y lectura"),
    ("list", "listado de recursos"),
    ("search", "búsqueda filtrada"),
    ("validate", "validación de reglas"),
    ("check", "validación de reglas"),
    ("process", "orquestación de flujo"),
    ("handle", "orquestación de flujo"),
    ("publish", "eventos e integración"),
    ("notify", "eventos e integración"),
    ("send", "eventos e integración"),
]


def _infer_entity_intent(kind: str, item: dict[str, Any]) -> dict[str, Any]:
    methods = [str(m).strip() for m in _as_list(item.get("methods", [])) if str(m).strip()]
    scores: dict[str, int] = {}
    matched_methods = 0
    for method in methods:
        lower = method.lower()
        method_matched = False
        for prefix, label in _INTENT_PREFIXES:
            if lower.startswith(prefix):
                scores[label] = scores.get(label, 0) + 1
                method_matched = True
        if method_matched:
            matched_methods += 1

    annotations = [str(a).strip() for a in _as_list(item.get("annotations", [])) if str(a).strip()]

    role_hint = {
        "controllers": "entrada HTTP y coordinación de casos de uso",
        "services": "reglas de negocio y orquestación",
        "repositories": "persistencia y acceso a datos",
        "dtos": "transporte de datos entre capas",
        "events": "integración y comunicación asíncrona",
    }.get(kind, "responsabilidad técnica de soporte")

    top = sorted(scores.items(), key=lambda kv: (kv[1], kv[0]), reverse=True)
    responsibilities = [label for label, _ in top[:3]]
    inferred_from_prefixes = bool(responsibilities)
    if not responsibilities:
        responsibilities = [role_hint]

    method_ratio = (matched_methods / len(methods)) if methods else 0.0
    confidence = 0.30
    confidence += min(0.45, method_ratio * 0.45)
    confidence += 0.15 if annotations else 0.0
    confidence += 0.10 if inferred_from_prefixes else 0.0
    confidence = max(0.0, min(1.0, confidence))

    signal_reasons = [
        f"{matched_methods}/{len(methods)} método(s) con prefijo semántico" if methods else "sin métodos detectados",
        f"{len(annotations)} anotación(es) de clase" if annotations else "sin anotaciones de clase",
        "inferencia por prefijos de método" if inferred_from_prefixes else "fallback por rol de capa",
    ]

    intent = f"{_text(item.get('name'), 'Entidad')} se orienta a {responsibilities[0]}."
    return {
        "intent": intent,
        "responsibilities": responsibilities,
        "method_count": len(methods),
        "semantic_confidence": round(confidence, 2),
        "semantic_signals": {
            "matched_methods": matched_methods,
            "total_methods": len(methods),
            "annotation_count": len(annotations),
            "inferred_from_prefixes": inferred_from_prefixes,
            "reasons": signal_reasons,
        },
    }


def _insight_engine_payload(
    score: dict[str, Any],
    layer_health: dict[str, Any],
    context_health: dict[str, Any],
    module_dependencies: dict[str, Any],
    heavy_classes: list[dict[str, Any]],
    unstable_entities: list[dict[str, Any]],
) -> dict[str, Any]:
    """
    Genera recomendaciones priorizadas con impacto estimado y reglas narrativas
    explícitas de antipatrones críticos.
    """
    recommendations: list[dict[str, Any]] = []
    antipattern_rules: list[dict[str, Any]] = []

    # Priorización por severidad e impacto
    overall = int(score.get("overall") or 0)
    layer_issues = int(layer_health.get("issue_count", 0) or 0)
    
    # Regla 1: Controller → Repository directo (violación de capas)
    if layer_issues > 0 and layer_health.get("violations"):
        for violation in (layer_health.get("violations") or [])[:3]:
            if isinstance(violation, dict):
                antipattern_rules.append({
                    "pattern": "layer_violation",
                    "severity": "crítica",
                    "rule": "Controller no debe llamar Repository directamente",
                    "instance": f"{violation.get('from', '?')} → {violation.get('to', '?')}",
                    "why": "Rompe la separación de responsabilidades y hace el controlador no reutilizable",
                    "fix": "Introduce un Service intermedio que orqueste la lógica de negocio",
                    "estimated_effort": "2-4 horas por controlador",
                })

    # Regla 2: Fat Controller / Fat Service (concentración excesiva)
    if heavy_classes:
        for heavy in heavy_classes[:2]:
            smell = heavy.get("smell", "heavy_class")
            severity = heavy.get("severity", "media")
            name = heavy.get("name", "Desconocida")
            method_count = heavy.get("method_count", 0)
            
            if smell == "fat_controller":
                antipattern_rules.append({
                    "pattern": "fat_controller",
                    "severity": severity,
                    "rule": "Controller con más de 8 métodos concentra demasiada lógica",
                    "instance": f"{name} ({method_count} métodos)",
                    "why": "Alta superficie de fallo, difícil de testear, múltiples motivos de cambio",
                    "fix": "Dividir por subdominio o caso de uso en controllers especializados",
                    "estimated_effort": "4-8 horas (refactor + tests)",
                })
            elif smell == "fat_service":
                antipattern_rules.append({
                    "pattern": "fat_service",
                    "severity": severity,
                    "rule": "Service con más de 10 métodos orquesta demasiadas responsabilidades",
                    "instance": f"{name} ({method_count} métodos)",
                    "why": "Viola SRP, cambios en un caso de uso afectan a otros",
                    "fix": "Extraer por bounded context o caso de uso en servicios focalizados",
                    "estimated_effort": "6-12 horas (reestructuración + validación)",
                })

    # Regla 3: Inestabilidad alta (dependencias excesivas salientes)
    if unstable_entities:
        for unstable in unstable_entities[:2]:
            name = unstable.get("name", "Desconocida")
            instability = float(unstable.get("instability") or 0)
            efferent = int(unstable.get("efferent", 0) or 0)
            
            if instability > 0.7 and efferent > 4:
                antipattern_rules.append({
                    "pattern": "unstable_entity",
                    "severity": "alta",
                    "rule": "Entidad con inestabilidad >70% y 4+ dependencias salientes",
                    "instance": f"{name} (I={instability:.0%}, efferent={efferent})",
                    "why": "Cambios en dependencias externas provocan cascada de cambios aquí",
                    "fix": "Introducir abstracción/puerto para invertir dependencias y estabilizar",
                    "estimated_effort": "3-6 horas (interfaz + adaptadores)",
                })

    # Recomendaciones priorizadas por impacto
    if overall < 70:
        # Score bajo → priorizar arquitectura primero
        if layer_issues > 0:
            recommendations.append({
                "priority": "crítica",
                "impact": "alto",
                "topic": "corregir violaciones de capa",
                "action": f"Resolver {layer_issues} violación(es) de arquitectura antes de añadir features.",
                "estimated_effort": f"{layer_issues * 2}-{layer_issues * 4} horas",
                "order": 1,
            })
    
    if heavy_classes:
        top_heavy = heavy_classes[0]
        recommendations.append({
            "priority": "alta" if top_heavy.get("severity") == "crítica" else "media",
            "impact": "medio-alto",
            "topic": "dividir clase pesada",
            "subject": top_heavy.get("name", "Desconocida"),
            "action": f"Extraer responsabilidades en colaboradores especializados (actualmente {top_heavy.get('method_count', '?')} métodos).",
            "estimated_effort": "4-8 horas",
            "order": 2 if overall < 70 else 1,
        })
    
    if unstable_entities:
        top_unstable = unstable_entities[0]
        recommendations.append({
            "priority": "alta",
            "impact": "alto",
            "topic": "reducir inestabilidad",
            "subject": top_unstable.get("name", "Desconocida"),
            "action": f"Introducir abstracción para desacoplar {top_unstable.get('efferent', '?')} dependencia(s) saliente(s).",
            "estimated_effort": "3-6 horas",
            "order": 3,
        })
    if layer_health.get("issue_count", 0):
        recommendations.append(
            {
                "priority": "media",
                "topic": "alinear capas",
                "subject": "arquitectura por capas",
                "action": "Eliminar accesos directos controlador->repositorio y asegurar delegación controlador->servicio->repositorio.",
            }
        )
    if context_health.get("issue_count", 0) or module_dependencies.get("issue_count", 0):
        recommendations.append(
            {
                "priority": "media",
                "topic": "limitar fronteras de contexto",
                "subject": "módulos y contextos",
                "action": "Reducir dependencias cruzadas y encapsular integraciones entre bounded contexts.",
            }
        )
    if not recommendations:
        recommendations.append(
            {
                "priority": "baja",
                "topic": "endurecer calidad continua",
                "subject": "base estable",
                "action": "Mantener la arquitectura y añadir reglas automáticas para evitar regresiones de acoplamiento.",
            }
        )

    overall = int(score.get("overall", 0) or 0)
    health = "sólida" if overall >= 80 else "moderada" if overall >= 60 else "riesgosa"
    
    # Ordenar recomendaciones por prioridad y order
    priority_order = {"crítica": 0, "alta": 1, "media": 2, "baja": 3}
    recommendations.sort(key=lambda r: (priority_order.get(r.get("priority", "baja"), 3), r.get("order", 99)))
    
    return {
        "health": health,
        "overall": overall,
        "recommendations": recommendations,
        "antipattern_rules": antipattern_rules,
        "rule_count": len(antipattern_rules),
        "recommendation_count": len(recommendations),
    }


def _entity_level_insights(
    model: dict[str, Any],
    heavy_classes: list[dict[str, Any]] | None = None,
    unstable_entities: list[dict[str, Any]] | None = None,
    central_nodes: list[dict[str, Any]] | None = None,
) -> list[dict[str, Any]]:
    """Generate per-entity actionable insights based on graph and smell metrics."""
    inventory = _entity_inventory(model)
    if heavy_classes is None:
        heavy_classes = _heavy_classes(model)
    if unstable_entities is None:
        nodes = _class_nodes_from_universal(model)
        edges = _graph_edges_from_universal(model)
        unstable_entities = _compute_instability(nodes, edges)
    central_nodes = central_nodes or []

    heavy_by_name = {h["name"]: h for h in heavy_classes}
    unstable_by_name = {u["name"]: u for u in unstable_entities}
    central_by_name = {c["name"]: c for c in central_nodes}

    results: list[dict[str, Any]] = []
    for kind, items in inventory.items():
        for item in items:
            name = _text(item.get("name"), "").strip()
            if not name:
                continue
            findings: list[dict[str, str]] = []
            if name in heavy_by_name:
                h = heavy_by_name[name]
                smell_label = h["smell"].replace("_", " ")
                findings.append({
                    "kind": "riesgo",
                    "message": f"Tiene {h['method_count']} métodos ({smell_label}; severidad: {h['severity']}). Considera dividir en clases más especializadas.",
                })
            if name in unstable_by_name:
                u = unstable_by_name[name]
                findings.append({
                    "kind": "riesgo",
                    "message": f"Inestabilidad {u['instability']:.0%}: depende de {u['efferent']} clase(s) y solo {u['afferent']} dependen de ella. Introduce una abstracción para reducir el acoplamiento.",
                })
            if name in central_by_name:
                c = central_by_name[name]
                findings.append({
                    "kind": "hallazgo",
                    "message": f"Nodo central con {c['degree']} conexión(es) ({c['incoming']} entrantes, {c['outgoing']} salientes). Revisa si concentra demasiado y necesita una fachada.",
                })
            if findings:
                semantic = _infer_entity_intent(kind, item)
                results.append({
                    "name": name,
                    "kind": kind,
                    "intent": semantic["intent"],
                    "responsibilities": semantic["responsibilities"],
                    "method_count": semantic["method_count"],
                    "semantic_confidence": semantic["semantic_confidence"],
                    "semantic_signals": semantic["semantic_signals"],
                    "finding_count": len(findings),
                    "findings": findings,
                })
    results.sort(key=lambda x: (x["finding_count"], x["name"]), reverse=True)
    return results


def _layer_narrative(
    layer_health: dict[str, Any],
    inventory: dict[str, list[dict[str, Any]]],
) -> list[dict[str, Any]]:
    """Generate human-readable narrative for each architectural layer."""
    issues = layer_health.get("issues") or []
    ctrl_issues = [i for i in issues if "controller" in i.get("detail", "").lower() or "controlador" in i.get("detail", "").lower()]
    repo_issues = [i for i in issues if "repositorio" in i.get("detail", "").lower() or "repository" in i.get("detail", "").lower()]
    dto_issues = [i for i in issues if "dto" in i.get("detail", "").lower()]

    ctrl_count = len(inventory.get("controllers", []))
    svc_count = len(inventory.get("services", []))
    repo_count = len(inventory.get("repositories", []))
    dto_count = len(inventory.get("dtos", []))

    ctrl_note = " Se detectaron accesos directos a repositorios que violan la separación de capas." if ctrl_issues else " Delega correctamente en servicios."
    repo_note = " Se detectaron dependencias hacia capas superiores que complican la separación." if repo_issues else " Flujo correcto desde servicios."
    dto_note = " Algunos DTOs tienen dependencias hacia otras capas." if dto_issues else " Los DTOs se mantienen como contratos de transporte."

    return [
        {
            "layer": "Controladores",
            "count": ctrl_count,
            "summary": f"{ctrl_count} controlador(es) gestionan la entrada HTTP.{ctrl_note}",
            "issue_count": len(ctrl_issues),
        },
        {
            "layer": "Servicios",
            "count": svc_count,
            "summary": f"{svc_count} servicio(s) concentran la lógica de negocio. Es la capa con más responsabilidad y la que más conviene revisar en clases pesadas.",
            "issue_count": 0,
        },
        {
            "layer": "Repositorios",
            "count": repo_count,
            "summary": f"{repo_count} repositorio(s) gestionan el borde de persistencia.{repo_note}",
            "issue_count": len(repo_issues),
        },
        {
            "layer": "DTOs",
            "count": dto_count,
            "summary": f"{dto_count} DTO(s) definen los contratos de transporte.{dto_note}",
            "issue_count": len(dto_issues),
        },
    ]


def _overview(model: dict[str, Any]) -> dict[str, Any]:
    metadata = model.get("metadata", {}) or {}
    detection = _detection_metadata(model)
    build_tool = detection.get("build_tool") or {}
    inventory = _entity_inventory(model)
    controller_count = len(inventory["controllers"])
    service_count = len(inventory["services"])
    repository_count = len(inventory["repositories"])
    endpoint_count = len(_endpoint_summary(model))
    frameworks = [
        _text(item.get("name"), "")
        for item in _as_list(detection.get("frameworks", []))
        if _text(item.get("name"), "")
    ]

    # PDF27-06: overview prose goes through the shared report dictionary
    # so English PDFs never ship Spanish sentences (byte-identical in es).
    from apkg.exporters.report_locale import t as _t

    summary = (
        f"{_project_display_name(model)}{_t(' parece una aplicación Java/Spring por capas con ')}"
        f"{controller_count}{_t(' controlador(es), ')}{service_count}{_t(' servicio(s), ')}"
        f"{repository_count}{_t(' repositorio(s) y ')}{endpoint_count}{_t(' endpoint(s).')}"
    )

    takeaways = [
        _t("Los controladores definen la superficie pública HTTP y suelen ser el primer sitio a revisar."),
        _t("Los servicios contienen el flujo de negocio y ayudan a entender cómo se procesan las peticiones."),
        _t("Los repositorios muestran dónde se accede al estado persistente y dónde termina la frontera del sistema."),
        _t("Los DTOs separan los datos de transporte de la estructura interna del dominio."),
    ]

    return {
        "project_name": _project_display_name(model),
        "project_path": _text(metadata.get("project_path"), NOT_CAPTURED),
        "language": _text((detection.get("language") or {}).get("name"), _t("Desconocido")),
        "frameworks": frameworks,
        "build_tool": _text(build_tool.get("name"), _t("Desconocido")) if isinstance(build_tool, dict) else _t("Desconocido"),
        "java_files": _unique_java_files(model),
        "code_lines": _code_line_count(model),
        "analysis_duration": _format_duration(_analysis_duration_seconds(model)),
        "confidence": f"{_analysis_confidence(model)}%",
        "summary": summary,
        "takeaways": takeaways,
        "analysis_scope": _t("Análisis estático determinista de una base de código Java/Spring."),
    }


def _enriched_architecture_summary(model: dict[str, Any], arch_analysis: dict[str, Any]) -> dict[str, Any]:
    """Build architecture summary using enriched data from architecture_analysis (Fases 2A-2D)."""
    inventory = _entity_inventory(model)
    controller_names = [item["name"] for item in inventory["controllers"]]
    service_names = [item["name"] for item in inventory["services"]]
    repository_names = [item["name"] for item in inventory["repositories"]]

    # Extract enriched sections
    graph_data = arch_analysis.get("graph", {})
    score_data = arch_analysis.get("score", {})
    smells_data = arch_analysis.get("smells", {})
    insights_data = arch_analysis.get("insights", {})
    recommendations_data = arch_analysis.get("recommendations", {})

    # Build graph section compatible with dashboard normalization
    graph = {
        "num_nodes": graph_data.get("num_nodes", 0),
        "num_edges": graph_data.get("num_edges", 0),
        "density": graph_data.get("density", 0.0),
        "num_cycles": graph_data.get("num_cycles", 0),
        "cycles": graph_data.get("cycles", []),
        "hotspots": graph_data.get("hotspots", []),
        "isolated_nodes": graph_data.get("isolated_nodes", []),
        "clusters": graph_data.get("clusters", []),
        "central_nodes": graph_data.get("central_nodes", []),
    }

    # Build score with dimensions
    score = {
        "overall": score_data.get("overall_score", score_data.get("overall", 0)),
        "grade": score_data.get("overall_grade", score_data.get("grade", "N/A")),
        "health_status": score_data.get("health_status", "desconocida"),
        "dimensions": score_data.get("dimensions", score_data.get("subscores", {})),
    }

    # Smells in new format
    detected_smells = smells_data.get("detected", [])
    smells_summary = smells_data.get("summary", {})
    smells_new = {
        "detected": detected_smells,
        "total": smells_summary.get("total_smells", len(detected_smells)),
        "by_severity": smells_summary.get("by_severity", {}),
    }

    # Insights in new format
    all_insights = insights_data.get("all", [])
    insights_summary = insights_data.get("summary", {})
    insights_new = {
        "all": all_insights,
        "summary": {
            "total": insights_summary.get("total_insights", len(all_insights)),
            "by_type": insights_summary.get("by_type", {}),
            "by_priority": insights_summary.get("by_priority", {}),
            "by_category": insights_summary.get("by_category", {}),
        },
        "top": insights_data.get("top_insights", all_insights[:5]),
    }

    # Entity insights cross-referenced
    heavy_classes = _heavy_classes(model)
    entity_insights = _entity_level_insights(model, heavy_classes, [], graph.get("central_nodes", []))

    # Layer narrative (reuse standard function)
    layer_health = _layer_health(model, inventory)
    layer_narrative = _layer_narrative(layer_health, inventory)

    # Keep the classic summary keys available alongside the enriched ones.
    # Consumers (compare CLI, older dashboards, external producers) still read
    # context_health, module_dependencies, smells and insights.
    context_health = _context_boundary_health(model, inventory)
    module_dependencies = _module_dependencies(model, inventory)
    legacy_graph = _architecture_graph(model, inventory)
    unstable_entities = _compute_instability(legacy_graph.get("nodes", []), legacy_graph.get("edges", []))
    legacy_smells = {
        "detected": detected_smells,
        "summary": {
            "total_smells": smells_new["total"],
            "by_severity": smells_new["by_severity"],
        },
    }
    legacy_insights = _architecture_insights(
        graph,
        score,
        layer_health,
        context_health,
        module_dependencies,
        heavy_classes,
        unstable_entities,
    )
    insight_engine = _insight_engine_payload(
        score,
        layer_health,
        context_health,
        module_dependencies,
        heavy_classes,
        unstable_entities,
    )

    return {
        "has_enriched_analysis": True,
        "style": "layered-controller-service-repository",
        "summary": "La aplicación sigue un flujo por capas: las peticiones HTTP entran por controladores, la lógica vive en servicios y la persistencia se aisla tras repositorios.",
        "layer_health": layer_health,
        "context_map": _context_map(model, inventory),
        "context_health": context_health,
        "module_map": _module_map(model, inventory),
        "module_dependencies": module_dependencies,
        "graph": graph,
        "score": score,
        "smells": legacy_smells,
        "smells_new": smells_new,
        "insights": legacy_insights,
        "insights_new": insights_new,
        "insight_engine": insight_engine,
        "entity_insights": entity_insights,
        "layer_narrative": layer_narrative,
        "layers": [
            {"name": "Cliente", "responsibility": "Inicia la petición.", "visual_role": "punto de entrada"},
            {"name": "Controlador", "responsibility": "Recibe HTTP y delega en servicios.", "visual_role": "API pública"},
            {"name": "Servicio", "responsibility": "Aplica reglas de negocio y coordina trabajo.", "visual_role": "motor de flujo"},
            {"name": "Repositorio", "responsibility": "Habla con la persistencia y oculta detalles de almacenamiento.", "visual_role": "borde de datos"},
            {"name": "Base de datos", "responsibility": "Almacena el estado del sistema.", "visual_role": "almacén de estado"},
        ],
        "main_flow": [
            "Cliente -> Controlador",
            "Controlador -> Servicio",
            "Servicio -> Repositorio",
            "Repositorio -> Base de datos",
        ],
        "why_it_matters": [
            "La estructura es fácil de explicar a una persona nueva.",
            "Las fronteras de responsabilidad quedan claras y reducen fricción en el onboarding.",
            "El recorrido de una petición se puede seguir desde la API hasta la persistencia.",
        ],
        "notable_components": {
            "controllers": controller_names,
            "services": service_names,
            "repositories": repository_names,
        },
        "hotspots": graph.get("hotspots", []),
        "heavy_classes": _heavy_classes(model),
        "recommendations": recommendations_data,
    }


def _architecture_summary(model: dict[str, Any]) -> dict[str, Any]:
    # If enriched architecture_analysis exists (from Fases 2A-2D), use it
    arch_analysis = model.get("architecture_analysis")
    if arch_analysis and isinstance(arch_analysis, dict):
        return _enriched_architecture_summary(model, arch_analysis)

    inventory = _entity_inventory(model)
    controller_names = [item["name"] for item in inventory["controllers"]]
    service_names = [item["name"] for item in inventory["services"]]
    repository_names = [item["name"] for item in inventory["repositories"]]
    layers = [
        {"name": "Cliente", "responsibility": "Inicia la petición.", "visual_role": "punto de entrada"},
        {"name": "Controlador", "responsibility": "Recibe HTTP y delega en servicios.", "visual_role": "API pública"},
        {"name": "Servicio", "responsibility": "Aplica reglas de negocio y coordina trabajo.", "visual_role": "motor de flujo"},
        {"name": "Repositorio", "responsibility": "Habla con la persistencia y oculta detalles de almacenamiento.", "visual_role": "borde de datos"},
        {"name": "Base de datos", "responsibility": "Almacena el estado del sistema.", "visual_role": "almacén de estado"},
    ]

    graph = _architecture_graph(model, inventory)
    layer_health = _layer_health(model, inventory)
    context_health = _context_boundary_health(model, inventory)
    module_dependencies = _module_dependencies(model, inventory)
    heavy_classes = _heavy_classes(model)
    unstable_entities = _compute_instability(graph.get("nodes", []), graph.get("edges", []))
    smells = _architecture_smells(heavy_classes, unstable_entities)
    score = _architecture_score(graph, layer_health, context_health, module_dependencies, heavy_classes, unstable_entities)
    insights = _architecture_insights(graph, score, layer_health, context_health, module_dependencies, heavy_classes, unstable_entities)
    entity_insights = _entity_level_insights(model, heavy_classes, unstable_entities, graph.get("central_nodes", []))
    insight_engine = _insight_engine_payload(score, layer_health, context_health, module_dependencies, heavy_classes, unstable_entities)
    layer_narrative = _layer_narrative(layer_health, inventory)

    return {
        "style": "layered-controller-service-repository",
        "summary": "La aplicación sigue un flujo por capas: las peticiones HTTP entran por controladores, la lógica vive en servicios y la persistencia se aisla tras repositorios.",
        "layer_health": layer_health,
        "context_map": _context_map(model, inventory),
        "context_health": context_health,
        "module_map": _module_map(model, inventory),
        "module_dependencies": module_dependencies,
        "graph": graph,
        "score": score,
        "insights": insights,
        "insight_engine": insight_engine,
        "entity_insights": entity_insights,
        "layer_narrative": layer_narrative,
        "layers": layers,
        "main_flow": [
            "Cliente -> Controlador",
            "Controlador -> Servicio",
            "Servicio -> Repositorio",
            "Repositorio -> Base de datos",
        ],
        "why_it_matters": [
            "La estructura es fácil de explicar a una persona nueva.",
            "Las fronteras de responsabilidad quedan claras y reducen fricción en el onboarding.",
            "El recorrido de una petición se puede seguir desde la API hasta la persistencia.",
        ],
        "notable_components": {
            "controllers": controller_names,
            "services": service_names,
            "repositories": repository_names,
        },
        "hotspots": graph.get("hotspots", []),
        "heavy_classes": heavy_classes,
        "smells": smells,
    }


def _communications_summary(model: dict[str, Any]) -> dict[str, Any]:
    inventory = _entity_inventory(model)
    endpoints = _endpoint_summary(model)
    http_methods = sorted({item["method"] for item in endpoints if item["method"]})
    request_lifecycle = [
        "Un cliente o navegador envía una petición HTTP a la aplicación.",
        "Un controlador recibe la petición e identifica el caso de uso.",
        "Un servicio aplica el flujo de negocio y coordina dependencias.",
        "Un repositorio lee o escribe datos a través del borde de persistencia.",
        "La respuesta vuelve con DTOs u otros payloads seguros para transporte.",
    ]

    return {
        "summary": "El patrón dominante es petición -> controlador -> servicio -> repositorio -> base de datos -> respuesta.",
        "request_lifecycle": request_lifecycle,
        "http_methods_observed": http_methods,
        "controllers": [item["name"] for item in inventory["controllers"]],
        "services": [item["name"] for item in inventory["services"]],
        "repositories": [item["name"] for item in inventory["repositories"]],
        "endpoint_count": len(endpoints),
        "endpoints": endpoints,
    }


def _traceability_summary(model: dict[str, Any]) -> dict[str, Any]:
    metadata = model.get("metadata", {}) or {}
    return {
        "generated_at": _generated_at_label(model),
        "apkg_version": _text(metadata.get("apkg_version"), "Desconocido"),
        "source_model": "model.json",
        "fidelity": "Cada entidad conserva su archivo fuente y su línea cuando está disponible.",
        "notes": [
            "Este JSON está pensado tanto para personas como para automatizaciones posteriores.",
            "Úsalo como entrada compacta antes de abrir el PDF o el HTML completo.",
        ],
    }


def _risk_summary(model: dict[str, Any]) -> list[dict[str, str]]:
    detection = _detection_metadata(model)
    architecture_summary = _architecture_summary(model)
    performance = (model.get("metadata", {}) or {}).get("performance", {}) or {}
    architecture = performance.get("architecture", {}) if isinstance(performance, dict) else {}
    layer_health = architecture_summary.get("layer_health", {})
    context_health = architecture_summary.get("context_health", {})
    heavy_classes = _heavy_classes(model)
    module_dependencies = architecture_summary.get("module_dependencies", {})
    risks = [
        {"topic": "Límites del análisis estático", "detail": "Algunos comportamientos se infieren por heurística y conviene confirmar en el código fuente."},
        {"topic": "Metadatos de seguridad", "detail": "Autenticación y autorización pueden quedar parciales si el código no las expresa claramente."},
        {"topic": "Integraciones externas", "detail": "Clientes de API, colas e integraciones de terceros pueden quedar infrarrepresentados."},
    ]
    _extend_risks_from_cycles(risks, architecture)
    _extend_risks_from_heavy_classes(risks, heavy_classes)
    _extend_risks_from_health(risks, layer_health, LAYER_ISSUE_TOPIC, "capas")
    _extend_risks_from_health(risks, context_health, CONTEXT_ISSUE_TOPIC, "contextos")
    _extend_risks_from_health(risks, module_dependencies, MODULE_ISSUE_TOPIC, "módulos")
    if not detection.get("frameworks"):
        risks.append(
            {"topic": "Detección de framework", "detail": "El analizador no detectó con confianza un framework, así que la lectura arquitectónica es más genérica."}
        )
    return risks


def _next_steps() -> list[str]:
    return [
        "Abre primero REPORT.html para obtener la historia visual para humanos.",
        "Usa SUMMARY.json cuando quieras un briefing compacto o cuando otra herramienta necesite un resumen estructurado.",
        "Consulta model.json solo cuando necesites el modelo técnico completo y exhaustivo.",
        "Sigue los archivos y las líneas del inventario de entidades para verificar el comportamiento en el código.",
    ]


def _visual_legend() -> list[dict[str, str]]:
    return [
        {"color": "azul", "meaning": "Controladores / superficie API"},
        {"color": "verde", "meaning": "Servicios / flujo de negocio"},
        {"color": "ámbar", "meaning": "Repositorios / persistencia"},
        {"color": "turquesa", "meaning": "DTOs / capa de transporte"},
    ]


def _translated_steps() -> list[str]:
    from apkg.exporters.report_locale import t as _t

    return [_t(step) for step in _next_steps()]


def _translated_items(items: list[dict[str, Any]]) -> list[dict[str, Any]]:
    """Translate every string value of constant prose blocks (PDF27-06)."""
    from apkg.exporters.report_locale import t as _t

    return [
        {key: (_t(value) if isinstance(value, str) else value) for key, value in item.items()}
        for item in items
    ]


def _summary_payload(model: dict[str, Any]) -> dict[str, Any]:
    return {
        "schema_version": "1.0",
        "artifact_type": "resumen_onboarding",
        "overview": _overview(model),
        "document_map": _translated_items(DOCUMENT_MAP),
        "architecture": _architecture_summary(model),
        "communications": _communications_summary(model),
        "entities": _entity_inventory(model),
        "heavy_classes": _heavy_classes(model),
        "endpoints": _endpoint_summary(model),
        "glossary": _translated_items(GLOSSARY),
        "traceability": _traceability_summary(model),
        "risks": _risk_summary(model),
        "next_steps": _translated_steps(),
        "visual_legend": _translated_items(_visual_legend()),
    }


@dataclass(frozen=True, slots=True)
class SummaryJSONExporter:
    def export(self, model: dict[str, Any]) -> str:
        return json.dumps(_summary_payload(model), indent=2, sort_keys=True, ensure_ascii=False)


__all__ = ["SummaryJSONExporter"]
