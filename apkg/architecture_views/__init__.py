"""Architecture Views Module for APKG."""
from __future__ import annotations

from apkg.architecture_views.base import (
    ArchitectureView,
    ViewEdge,
    ViewGenerator,
    ViewNode,
    ViewRegistry,
    ViewType,
    get_numeric_complexity,
    get_numeric_coupling,
)
from apkg.architecture_views.component_view import ComponentViewGenerator
from apkg.architecture_views.container_view import ContainerViewGenerator
from apkg.architecture_views.context_view import ContextViewGenerator
from apkg.architecture_views.dependency_view import DependencyViewGenerator
from apkg.architecture_views.flow_view import FlowViewGenerator
from apkg.architecture_views.landscape_view import LandscapeViewGenerator
from apkg.architecture_views.system_view import SystemViewGenerator
from apkg.exporters.export_engine import ViewExportEngine

_registry: ViewRegistry | None = None


def get_registry() -> ViewRegistry:
    global _registry
    if _registry is None:
        discover_generators()
    return _registry


def discover_generators() -> ViewRegistry:
    global _registry
    _registry = ViewRegistry()
    _registry.register(LandscapeViewGenerator())
    _registry.register(SystemViewGenerator())
    _registry.register(ContainerViewGenerator())
    _registry.register(ComponentViewGenerator())
    _registry.register(DependencyViewGenerator())
    _registry.register(ContextViewGenerator())
    _registry.register(FlowViewGenerator())
    return _registry


__all__ = [
    "ArchitectureView",
    "ViewEdge",
    "ViewGenerator",
    "ViewNode",
    "ViewRegistry",
    "ViewType",
    "get_numeric_complexity",
    "get_numeric_coupling",
    "ComponentViewGenerator",
    "ContainerViewGenerator",
    "ContextViewGenerator",
    "DependencyViewGenerator",
    "FlowViewGenerator",
    "LandscapeViewGenerator",
    "SystemViewGenerator",
    "ViewExportEngine",
    "get_registry",
    "discover_generators",
]
