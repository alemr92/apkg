"""Bounded context detection using Louvain community detection on the call graph."""

from __future__ import annotations

from typing import Any

# networkx import is deferred (PERF-08): availability via find_spec only;
# the real import happens inside ``detect_communities`` on first use.
import importlib.util

HAS_LOUVAIN = importlib.util.find_spec("networkx") is not None


def detect_communities(model: dict[str, Any]) -> dict[str, Any]:
    """Detect bounded contexts from the model's call graph using Louvain."""
    if not HAS_LOUVAIN:
        return {"error": "python-louvain not installed. Run: pip install python-louvain networkx"}

    entities = model.get("entities", {}) or {}
    relations = model.get("relations", {}) or {}
    calls = relations.get("calls", []) or []
    deps = relations.get("dependencies", []) or []

    # Build a list of all entity names
    all_entities: list[str] = []
    for kind, items in entities.items():
        for item in items or []:
            name = item.get("name", "") if isinstance(item, dict) else ""
            if name:
                all_entities.append(name)

    if len(all_entities) < 3:
        return {"error": "Not enough entities to detect communities (need ≥3)"}

    G = nx.Graph()
    G.add_nodes_from(all_entities)

    edges_added = 0
    for rel in calls + deps:
        frm = rel.get("from", "") if isinstance(rel, dict) else ""
        to = rel.get("to", "") if isinstance(rel, dict) else ""
        if frm in all_entities and to in all_entities:
            G.add_edge(frm, to)
            edges_added += 1

    if edges_added == 0:
        # Fall back to entity type groups
        return _fallback_communities(entities)

    try:
        import networkx as nx
        from networkx.algorithms.community import louvain_communities
    except ImportError:
        return {"error": "python-louvain not installed. Run: pip install python-louvain networkx"}

    try:
        communities = louvain_communities(G, seed=42)
    except Exception:
        return _fallback_communities(entities)

    result = []
    for i, community in enumerate(sorted(communities, key=len, reverse=True)):
        members = sorted(community)
        # Compute internal cohesion and external coupling metrics
        internal_edges = sum(1 for u, v in G.edges() if u in community and v in community)
        external_edges = sum(1 for u, v in G.edges() if (u in community) != (v in community))
        total_edges = internal_edges + external_edges
        cohesion = round(internal_edges / total_edges, 3) if total_edges > 0 else 0
        # Determine primary layer from entity types in community
        layers: dict[str, int] = {}
        for member in members:
            for kind, items in entities.items():
                for item in items or []:
                    if isinstance(item, dict) and item.get("name") == member:
                        layers[kind] = layers.get(kind, 0) + 1
        primary_layer = max(layers, key=layers.get) if layers else "unknown"
        result.append(
            {
                "id": i + 1,
                "name": f"Context {i + 1}",
                "entities": members,
                "size": len(members),
                "primary_layer": primary_layer,
                "cohesion": cohesion,
                "external_coupling": 1 - cohesion,
                "internal_edges": internal_edges,
                "external_edges": external_edges,
            }
        )

    return {
        "total_communities": len(result),
        "communities": result,
        "resolution": "louvain",
        "graph_size": G.number_of_nodes(),
        "edges_count": G.number_of_edges(),
    }


def _fallback_communities(entities: dict) -> dict[str, Any]:
    """Fallback grouping by entity type when graph is too sparse."""
    communities = []
    for i, (kind, items) in enumerate(entities.items()):
        members = [item.get("name", "") for item in items or [] if isinstance(item, dict) and item.get("name")]
        if members:
            communities.append(
                {
                    "id": i + 1,
                    "name": kind.capitalize(),
                    "entities": members,
                    "size": len(members),
                    "primary_layer": kind,
                    "cohesion": 0,
                    "external_coupling": 0,
                    "internal_edges": 0,
                    "external_edges": 0,
                }
            )

    communities.sort(key=lambda c: c["size"], reverse=True)
    return {
        "total_communities": len(communities),
        "communities": communities,
        "resolution": "entity-type-fallback",
        "note": "Graph too sparse for Louvain. Grouped by entity type instead.",
    }
