"""Optional Rust acceleration bridge (`apkg_core`) with pure-Python fallback."""

from __future__ import annotations

from collections import defaultdict
from typing import Iterable

try:
    import apkg_core as _rust_core  # type: ignore[import-not-found]

    RUST_ACCEL_AVAILABLE = True
except ImportError:
    _rust_core = None
    RUST_ACCEL_AVAILABLE = False


def detect_cycles_fast(edges: Iterable[tuple[str, str]]) -> list[list[str]]:
    """Detect strongly connected dependency cycles using Rust when built, else Python Tarjan."""
    edge_list = [(str(src), str(dst)) for src, dst in edges if src and dst]
    if _rust_core is not None and hasattr(_rust_core, "detect_cycles_py"):
        return list(_rust_core.detect_cycles_py(edge_list))

    adj: dict[str, list[str]] = defaultdict(list)
    nodes: set[str] = set()
    for src, dst in edge_list:
        nodes.add(src)
        nodes.add(dst)
        adj[src].append(dst)

    index = 0
    indices: dict[str, int] = {}
    lowlink: dict[str, int] = {}
    stack: list[str] = []
    on_stack: set[str] = set()
    cycles: list[list[str]] = []

    def strongconnect(v: str) -> None:
        nonlocal index
        indices[v] = index
        lowlink[v] = index
        index += 1
        stack.append(v)
        on_stack.add(v)

        for w in adj.get(v, ()):
            if w not in indices:
                strongconnect(w)
                lowlink[v] = min(lowlink[v], lowlink[w])
            elif w in on_stack:
                lowlink[v] = min(lowlink[v], indices[w])

        if lowlink[v] == indices[v]:
            scc: list[str] = []
            while stack:
                w = stack.pop()
                on_stack.discard(w)
                scc.append(w)
                if w == v:
                    break
            if len(scc) > 1:
                cycles.append(sorted(scc))

    for node in sorted(nodes):
        if node not in indices:
            strongconnect(node)

    return cycles
