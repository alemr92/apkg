"""
Base types and classes for the Architecture View Engine.
"""

from __future__ import annotations

from abc import ABC, abstractmethod
from dataclasses import dataclass, field
from enum import Enum
from typing import Any


class ViewType(Enum):
    LANDSCAPE = "landscape"
    SYSTEM = "system"
    CONTAINER = "container"
    COMPONENT = "component"
    DEPENDENCY = "dependency"
    CONTEXT = "context"
    FLOW = "flow"


@dataclass
class ViewNode:
    id: str
    label: str
    type: str
    description: str = ""
    technology: str = ""
    tags: list[str] = field(default_factory=list)
    children: list[ViewNode] = field(default_factory=list)
    properties: dict[str, Any] = field(default_factory=dict)
    metrics: dict[str, Any] = field(default_factory=dict)
    x: float = 0
    y: float = 0


@dataclass
class ViewEdge:
    source: str
    target: str
    label: str = ""
    type: str = "dependency"
    technology: str = ""
    properties: dict[str, Any] = field(default_factory=dict)


@dataclass
class ArchitectureView:
    type: ViewType
    title: str
    description: str = ""
    nodes: list[ViewNode] = field(default_factory=list)
    edges: list[ViewEdge] = field(default_factory=list)
    layout: str = "hierarchical"
    properties: dict[str, Any] = field(default_factory=dict)

    @property
    def view_type(self) -> ViewType:
        return self.type

    def to_dict(self) -> dict[str, Any]:
        def node_to_dict(n: ViewNode) -> dict[str, Any]:
            return {
                "id": n.id,
                "label": n.label,
                "type": n.type,
                "description": n.description,
                "technology": n.technology,
                "tags": n.tags,
                "children": [node_to_dict(c) for c in n.children],
                "properties": n.properties,
                "metrics": n.metrics,
            }

        return {
            "type": self.type.value,
            "title": self.title,
            "description": self.description,
            "nodes": [node_to_dict(n) for n in self.nodes],
            "edges": [
                {
                    "source": e.source,
                    "target": e.target,
                    "label": e.label,
                    "type": e.type,
                    "technology": e.technology,
                    "properties": e.properties,
                }
                for e in self.edges
            ],
            "layout": self.layout,
            "properties": self.properties,
        }


class ViewGenerator(ABC):
    def __init__(self):
        self.name = self.__class__.__name__

    @abstractmethod
    def get_view_type(self) -> ViewType:
        pass

    @abstractmethod
    def generate(self, model: dict[str, Any]) -> ArchitectureView:
        pass

    @abstractmethod
    def get_title(self) -> str:
        pass

    def get_description(self) -> str:
        return ""


class ViewRegistry:
    def __init__(self):
        self._generators: dict[ViewType, ViewGenerator] = {}

    def register(self, generator: ViewGenerator) -> None:
        vtype = generator.get_view_type()
        self._generators[vtype] = generator

    def get(self, view_type: ViewType) -> ViewGenerator | None:
        return self._generators.get(view_type)

    def get_all(self) -> list[ViewGenerator]:
        return list(self._generators.values())

    def list_types(self) -> list[dict[str, str]]:
        return [
            {
                "type": vt.value,
                "title": gen.get_title(),
                "description": gen.get_description(),
            }
            for vt, gen in self._generators.items()
        ]


def get_numeric_complexity(entity: dict[str, Any] | Any) -> float:
    if not isinstance(entity, dict):
        return 0
    comp = entity.get("complexity", 0)
    if isinstance(comp, dict):
        return comp.get("total_complexity", 0) or comp.get("average_complexity", 0) or 0
    if isinstance(comp, (int, float)):
        return comp
    return 0


def get_numeric_coupling(entity: dict[str, Any] | Any) -> float:
    if not isinstance(entity, dict):
        return 0
    coup = entity.get("coupling", 0)
    if isinstance(coup, dict):
        return coup.get("coupling", 0) or 0
    if isinstance(coup, (int, float)):
        return coup
    # Check coupling_metrics
    coup_metrics = entity.get("coupling_metrics", {})
    if isinstance(coup_metrics, dict):
        return (coup_metrics.get("fan_in", 0) or 0) + (coup_metrics.get("fan_out", 0) or 0)
    return 0
