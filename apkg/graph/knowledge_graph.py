"""
Knowledge Graph Enrichment - Añade contexto semántico a cada entidad.

Para cada entidad del modelo, añade:
- Responsibility: responsabilidad funcional inferida
- Risk: nivel de riesgo basado en métricas
- Criticality: criticidad del componente
- Context: contexto delimitado (bounded context)
- Dependencies: dependencias detalladas
- Consumers: qué componentes consumen esta entidad
- Providers: qué provee esta entidad
"""

from __future__ import annotations

from typing import Any


# Mapas de dominio para detección de bounded contexts
DOMAIN_PREFIXES: dict[str, str] = {
    "Product": "Catalog",
    "Order": "Orders",
    "Payment": "Payments",
    "User": "Identity",
    "Auth": "Identity",
    "Cart": "Cart",
    "Inventory": "Inventory",
    "Review": "Reviews",
    "Notification": "Notifications",
    "Report": "Reports",
    "Search": "Search",
    "Category": "Catalog",
    "Tag": "Catalog",
    "Response": "Shared Kernel",
    "Error": "Shared Kernel",
    "Exception": "Shared Kernel",
    "Config": "Infrastructure",
    "Util": "Infrastructure",
    "Helper": "Infrastructure",
}

# Responsabilidades por tipo de componente
COMPONENT_RESPONSIBILITIES: dict[str, str] = {
    "controller": "Gestiona peticiones HTTP entrantes, delega en servicios y prepara respuestas.",
    "service": "Coordina lógica de negocio, aplica reglas de dominio y orquesta operaciones.",
    "repository": "Gestiona persistencia y recuperación de datos desde almacenamiento.",
    "dto": "Transporta datos entre capas de la aplicación de forma segura.",
    "entity": "Modela datos del dominio con comportamiento encapsulado.",
    "config": "Centraliza configuración y parámetros de la aplicación.",
    "mapper": "Convierte datos entre representaciones (DTO, entidad, etc.).",
    "adapter": "Adapta interfaces externas al modelo interno de la aplicación.",
    "event": "Notifica cambios de estado del dominio a otros componentes.",
    "validator": "Valida reglas de negocio y consistencia de datos.",
    "provider": "Suministra instancias de dependencias externas al contenedor.",
    "factory": "Crea instancias de objetos complejos con lógica de inicialización.",
}


def detect_context(entity_name: str) -> str:
    """Detecta el bounded context de una entidad por su nombre."""
    for prefix, context_name in DOMAIN_PREFIXES.items():
        if entity_name.startswith(prefix):
            return context_name
    return "Shared Kernel"


def infer_responsibility(entity: dict[str, Any]) -> str:
    """Infere la responsabilidad de una entidad basada en su nombre y tipo."""
    name = entity.get("name", "")
    stereotype = entity.get("stereotype", "").lower()
    category = entity.get("_category", stereotype)

    base = COMPONENT_RESPONSIBILITIES.get(category, "Componente del sistema.")

    domain_parts = []
    for prefix in sorted(DOMAIN_PREFIXES.keys(), key=len, reverse=True):
        if name.startswith(prefix):
            domain_parts.append(prefix)
            break

    if domain_parts:
        domain = domain_parts[0]
    else:
        domain = ""

    method_names = entity.get("methods", [])
    if isinstance(method_names, int):
        method_names = []
    method_names = [
        m.get("name", "") if isinstance(m, dict) else str(m)
        for m in (method_names or [])
    ]

    actions = set()
    for method_name in method_names:
        method_lower = method_name.lower()
        if any(v in method_lower for v in ["get", "find", "list", "search", "query"]):
            actions.add("consulta")
        if any(v in method_lower for v in ["create", "save", "add", "post", "insert"]):
            actions.add("creación")
        if any(v in method_lower for v in ["update", "put", "patch", "edit", "set"]):
            actions.add("actualización")
        if any(v in method_lower for v in ["delete", "remove", "clear"]):
            actions.add("eliminación")
        if any(v in method_lower for v in ["process", "handle", "execute", "run"]):
            actions.add("procesamiento")
        if any(v in method_lower for v in ["validate", "check", "verify"]):
            actions.add("validación")

    if actions:
        action_str = ", ".join(sorted(actions))
        return f"{base} Opera sobre {domain or 'entidades del sistema'} con operaciones de {action_str}."

    return base


def calculate_criticality(entity: dict[str, Any]) -> dict[str, Any]:
    """Calcula la criticidad de una entidad basada en métricas."""
    coupling = entity.get("coupling", 0) or 0
    complexity = entity.get("complexity", 0) or 0
    deps = entity.get("dependencies", []) or []
    dep_count = len(deps) if isinstance(deps, (list, tuple)) else 0
    methods = entity.get("methods", []) or []
    method_count = len(methods) if isinstance(methods, (list, tuple)) else 0

    score = (coupling * 0.3) + (complexity * 0.25) + (dep_count * 0.25) + (min(method_count, 30) * 0.2)

    if score >= 15:
        level = "critical"
    elif score >= 10:
        level = "high"
    elif score >= 5:
        level = "medium"
    else:
        level = "low"

    return {
        "score": round(score, 1),
        "level": level,
        "factors": {
            "coupling": coupling,
            "complexity": complexity,
            "dependencies": dep_count,
            "methods": method_count,
        },
    }


def enrich_entities(model: dict[str, Any]) -> dict[str, Any]:
    """
    Añade conocimiento enriquecido a cada entidad del modelo.
    
    Para cada entidad añade: responsibility, risk, criticality,
    context, dependencies, consumers, providers.
    
    Args:
        model: Modelo APKG completo
        
    Returns:
        Modelo con entidades enriquecidas
    """
    entities = model.get("entities", {})

    name_to_entity: dict[str, dict[str, Any]] = {}
    entity_category: dict[str, str] = {}

    for category in ["controllers", "services", "repositories", "dtos"]:
        for ent in entities.get(category, []):
            name = ent.get("name", "")
            if name:
                ent["_category"] = category
                name_to_entity[name] = ent
                entity_category[name] = category

    consumer_map: dict[str, list[str]] = {}
    provider_map: dict[str, list[str]] = {}

    for name, ent in name_to_entity.items():
        deps = ent.get("dependencies", []) or []
        if isinstance(deps, (list, tuple)):
            for dep in deps:
                dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                if dep_name:
                    if dep_name not in consumer_map:
                        consumer_map[dep_name] = []
                    consumer_map[dep_name].append(name)
                    if name not in provider_map:
                        provider_map[name] = []
                    if dep_name not in provider_map[name]:
                        provider_map[name].append(dep_name)

    for name, ent in name_to_entity.items():
        context = detect_context(name)
        responsibility = infer_responsibility(ent)
        criticality = calculate_criticality(ent)

        deps = ent.get("dependencies", []) or []
        if isinstance(deps, (list, tuple)):
            detailed_deps = []
            for dep in deps:
                dep_name = dep if isinstance(dep, str) else dep.get("name", "")
                dep_cat = entity_category.get(dep_name, "unknown")
                dep_context = detect_context(dep_name)
                detailed_deps.append({
                    "name": dep_name,
                    "category": dep_cat,
                    "context": dep_context,
                    "type": "dependency",
                })
        else:
            detailed_deps = []

        consumers = [
            {"name": c, "category": entity_category.get(c, "unknown"), "context": detect_context(c)}
            for c in consumer_map.get(name, [])
        ]

        providers = [
            {"name": p, "category": entity_category.get(p, "unknown"), "context": detect_context(p)}
            for p in provider_map.get(name, [])
        ]

        ent["knowledge"] = {
            "responsibility": responsibility,
            "criticality": criticality,
            "context": context,
            "dependencies": detailed_deps,
            "consumers": consumers,
            "providers": providers,
        }

    return model
