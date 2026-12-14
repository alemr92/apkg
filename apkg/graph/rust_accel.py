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

    # Iterative Tarjan (APP-05): the recursive form overflowed Python's
    # recursion limit on ≥5k-node chains — exactly the graphs where the
    # acceleration pre-filter matters most.
    index_counter = 0
    indices: dict[str, int] = {}
    lowlink: dict[str, int] = {}
    stack: list[str] = []
    on_stack: set[str] = set()
    cycles: list[list[str]] = []

    for root in sorted(nodes):
        if root in indices:
            continue
        work: list[tuple[str, int]] = [(root, 0)]
        while work:
            v, child_pos = work[-1]
            if child_pos == 0:
                indices[v] = index_counter
                lowlink[v] = index_counter
                index_counter += 1
                stack.append(v)
                on_stack.add(v)
            neighbors = adj.get(v, ())
            advanced = False
            for pos in range(child_pos, len(neighbors)):
                w = neighbors[pos]
                if w not in indices:
                    work[-1] = (v, pos + 1)
                    work.append((w, 0))
                    advanced = True
                    break
                elif w in on_stack:
                    lowlink[v] = min(lowlink[v], indices[w])
            if advanced:
                continue
            work.pop()
            if work:
                parent = work[-1][0]
                lowlink[parent] = min(lowlink[parent], lowlink[v])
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

    return cycles
