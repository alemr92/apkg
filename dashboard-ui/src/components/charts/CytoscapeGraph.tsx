import { useRef, useEffect, useCallback, useState, useMemo } from "react";
import cytoscape, { Core, NodeSingular, EdgeSingular } from "cytoscape";
import coseBilkent from "cytoscape-cose-bilkent";
import fcose from "cytoscape-fcose";
import dagre from "cytoscape-dagre";
import { useDashboardStore } from "@/state/dashboardStore";
import { FocusModePanel, FocusModeToggle } from "@/components/panels/FocusModePanel";
import { Download, RotateCcw, Filter } from "lucide-react";
import type { AnalysisModel, Summary, Entity } from "@/types";

// @ts-ignore - Suppress type errors for untyped modules
import { ExportModal } from "@/components/shared/GraphControls";

// Register layout extensions
cytoscape.use(coseBilkent);
cytoscape.use(fcose);
cytoscape.use(dagre);

// SVG export plugin (if available)
try {
  const svg = require('cytoscape-svg');
  if (svg) cytoscape.use(svg);
} catch (e) {
  // SVG plugin not available, will use canvas fallback
}

// ─── Storage Keys ────────────────────────────────────────────────────────────
const LAYOUT_POSITIONS_KEY = 'cytoscape-layout-positions';
const GRAPH_FILTERS_KEY = 'cytoscape-graph-filters';

// ─── Enhanced Color Palette ──────────────────────────────────────────────────
const LAYER = {
  ctrl: { bg: '#dbeafe', border: '#2563eb', font: '#1e3a8a', shape: 'roundrectangle', label: 'Controller' },
  svc:  { bg: '#ede9fe', border: '#7c3aed', font: '#4c1d95', shape: 'roundrectangle', label: 'Service' },
  repo: { bg: '#d1fae5', border: '#059669', font: '#064e3b', shape: 'barrel', label: 'Repository' },
  dto:  { bg: '#fef3c7', border: '#f59e0b', font: '#78350f', shape: 'ellipse', label: 'DTO' },
  db:   { bg: '#fee2e2', border: '#ef4444', font: '#991b1b', shape: 'hexagon', label: 'Database' },
  kafka: { bg: '#ffedd5', border: '#f97316', font: '#7c2d12', shape: 'diamond', label: 'Event (Kafka)' },
  external: { bg: '#f1f5f9', border: '#64748b', font: '#0f172a', shape: 'octagon', label: 'External System' },
} as const;

const CYCLE_COLOR = '#dc2626';
const HOTSPOT_GLOW = '#fbbf24';

// ─── Types ───────────────────────────────────────────────────────────────────
interface GraphFilters {
  layer?: string;
  minComplexity?: number;
  maxComplexity?: number;
  showSmells?: boolean;
  showCycles?: boolean;
  showIsolated?: boolean;
  maxNodes?: number;
  layout?: 'hierarchical' | 'force' | 'dagre' | 'cose' | 'fcose' | 'concentric';
}

interface LayoutPosition {
  [nodeId: string]: { x: number; y: number };
}

interface CytoscapeGraphProps {
  model: AnalysisModel | null;
  summary: Summary | null;
  onOpenEntity?: (entity: Entity) => void;
}

interface CytoscapeNode {
  data: {
    id: string;
    label: string;
    layer: string;
    degree: number;
    isHotspot: boolean;
    inCycle: boolean;
    isFocused: boolean;
    complexity: number;
    smellCount: number;
    tooltip: string;
  };
}

interface CytoscapeEdge {
  data: {
    id: string;
    source: string;
    target: string;
    isCycle: boolean;
    isViolation: boolean;
  };
}

// ─── Helpers ─────────────────────────────────────────────────────────────────
function findEntityByName(model: AnalysisModel | null, name: string): Entity | null {
  if (!model) return null;
  return [
    ...(model.entities?.controllers || []),
    ...(model.entities?.services || []),
    ...(model.entities?.repositories || []),
    ...(model.entities?.dtos || []),
  ].find((e) => e.name === name) || null;
}

function findSmellsForEntity(smells: any, entityName: string): any[] {
  if (!smells?.allDetected) return [];
  return smells.allDetected.filter((smell: any) => 
    smell.entities && smell.entities.some((e: any) => e.name === entityName)
  );
}

function isInCycle(cycles: string[][] | undefined, nodeName: string): boolean {
  if (!cycles || cycles.length === 0) return false;
  return cycles.some(cycle => cycle.includes(nodeName));
}

function isHotspot(hotspots: any[] | undefined, nodeName: string): boolean {
  if (!hotspots || hotspots.length === 0) return false;
  return hotspots.some(h => h.name === nodeName);
}

function getNodeComplexity(entity: Entity | null): number {
  if (!entity) return 0;
  const entityAny = entity as any;
  if (entityAny.complexity_score) return entityAny.complexity_score;
  if (entityAny.cyclomatic_complexity) return entityAny.cyclomatic_complexity;
  if (entityAny.num_methods) return entityAny.num_methods * 2;
  return 0;
}

function buildCytoscapeData(
  model: AnalysisModel | null,
  summary: Summary | null,
  filters: GraphFilters = {},
  focusModule: string | null = null
): { elements: { nodes: CytoscapeNode[]; edges: CytoscapeEdge[] }; stats: any } {
  const calls = [...(((model as any)?.relations as any)?.calls || [])];
  const layerOf: Record<string, keyof typeof LAYER> = {};
  
  // Build layer map
  (model?.entities?.controllers || []).forEach(e => { layerOf[e.name] = 'ctrl'; });
  (model?.entities?.services || []).forEach(e => { layerOf[e.name] = 'svc'; });
  (model?.entities?.repositories || []).forEach(e => { layerOf[e.name] = 'repo'; });
  (model?.entities?.dtos || []).forEach(e => { layerOf[e.name] = 'dto'; });

  // Extract enriched data
  const cycles = (summary?.graph as any)?.cycles || [];
  const hotspots = (summary as any)?.hotspots || [];
  const smells = (summary as any)?.smells || {};

  // Build violation lookup from insights
  const violations = new Set<string>();
  if (summary?.insights) {
    for (const insight of summary.insights) {
      if ((insight as any).category === 'layer_violation' && (insight as any).affectedEntities?.length >= 2) {
        const affected = (insight as any).affectedEntities;
        violations.add(`${affected[0]}→${affected[1]}`);
        violations.add(`${affected[1]}→${affected[0]}`);
      }
    }
  }

  // Compute connection degree
  const degree: Record<string, number> = {};
  for (const c of calls) {
    if (!layerOf[c.from] || !layerOf[c.to]) continue;
    degree[c.from] = (degree[c.from] || 0) + 1;
    degree[c.to] = (degree[c.to] || 0) + 1;
  }

  // Filter nodes by layer
  let nodesToShow = new Set(Object.keys(layerOf));
  if (filters.layer && filters.layer !== 'all') {
    nodesToShow = new Set(
      Array.from(nodesToShow).filter(name => layerOf[name] === filters.layer)
    );
  }

  // Filter nodes by complexity
  if (filters.minComplexity !== undefined || filters.maxComplexity !== undefined) {
    nodesToShow = new Set(
      Array.from(nodesToShow).filter(name => {
        const entity = findEntityByName(model, name);
        const complexity = getNodeComplexity(entity);
        const min = filters.minComplexity ?? 0;
        const max = filters.maxComplexity ?? 100;
        return complexity >= min && complexity <= max;
      })
    );
  }

  // Focus mode: expand neighborhood
  if (focusModule && nodesToShow.has(focusModule)) {
    const expanded = new Set([focusModule]);
    for (const c of calls) {
      if (c.from === focusModule) expanded.add(c.to);
      if (c.to === focusModule) expanded.add(c.from);
    }
    nodesToShow = expanded;
  }

  // Limit nodes by count
  const maxNodes = filters.maxNodes || 100;
  const topNodes = new Set(
    Array.from(nodesToShow)
      .sort((a, b) => (degree[b] || 0) - (degree[a] || 0))
      .slice(0, maxNodes)
  );

  // Build Cytoscape node objects
  const nodes: CytoscapeNode[] = [];
  for (const name of topNodes) {
    const layer = layerOf[name] || 'svc';
    const entity = findEntityByName(model, name);
    const entitySmells = findSmellsForEntity(smells, name);
    const isHot = isHotspot(hotspots, name);
    const inCycle = isInCycle(cycles, name);
    const complexity = getNodeComplexity(entity);
    const isFocused = focusModule === name;
    
    // Build tooltip
    const file = entity?.file_path ? entity.file_path.split(/[/\\]/).pop() : '';
    const conf = entity ? Math.round(((entity as any).confidence || 0) * 100) : '?';
    const degreeValue = degree[name] || 0;
    
    let tooltip = `${name}\n`;
    if (file) tooltip += `File: ${file}\n`;
    tooltip += `Layer: ${LAYER[layer].label}\n`;
    tooltip += `Connections: ${degreeValue}\n`;
    if (complexity > 0) tooltip += `Complexity: ${complexity}\n`;
    tooltip += `Confidence: ${conf}%`;
    
    if (isHot) tooltip += `\n\nHOTSPOT - High centrality`;
    if (inCycle) tooltip += `\n\nIN CYCLE - Circular dependency`;
    
    if (entitySmells.length > 0) {
      tooltip += `\n\nSmells detected:`;
      entitySmells.slice(0, 3).forEach((smell: any) => {
        tooltip += `\n• ${smell.type} (${smell.severity})`;
      });
    }

    nodes.push({
      data: {
        id: name,
        label: name.length > 22 ? `${name.slice(0, 20)}…` : name,
        layer,
        degree: degreeValue,
        isHotspot: isHot,
        inCycle,
        isFocused,
        complexity,
        smellCount: entitySmells.length,
        tooltip,
      },
    });
  }

  // Build edges
  const cycleEdges = new Set<string>();
  cycles.forEach((cycle: string[]) => {
    for (let i = 0; i < cycle.length; i++) {
      const from = cycle[i];
      const to = cycle[(i + 1) % cycle.length];
      if (from && to && topNodes.has(from) && topNodes.has(to)) {
        cycleEdges.add(`${from}→${to}`);
      }
    }
  });

  const seen = new Set<string>();
  const edges: CytoscapeEdge[] = [];
  for (const c of calls) {
    if (!topNodes.has(c.from) || !topNodes.has(c.to)) continue;
    const key = `${c.from}→${c.to}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const isCycle = cycleEdges.has(key);
    const isViolation = violations.has(key);

    edges.push({
      data: {
        id: key,
        source: c.from,
        target: c.to,
        isCycle,
        isViolation,
      },
    });
  }

  return {
    elements: { nodes, edges },
    stats: { hotspots: hotspots.length, cycles: cycles.length, smells: (smells as any).total || 0 },
  };
}

// ─── Layer Filter UI ─────────────────────────────────────────────────────────
function LayerFilterUI({ 
  currentLayer: current,
  onLayerChange 
}: { 
  currentLayer: string; 
  onLayerChange: (layer: string) => void;
}) {
  const layers = ['all', 'ctrl', 'svc', 'repo', 'dto'];
  const labels: Record<string, string> = {
    all: 'All Layers',
    ctrl: 'Controllers',
    svc: 'Services',
    repo: 'Repositories',
    dto: 'DTOs'
  };

  return (
    <div className="flex gap-2 flex-wrap">
      {layers.map(layer => (
        <button
          key={layer}
          onClick={() => onLayerChange(layer)}
          className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
            current === layer
              ? 'bg-indigo-600 text-white'
              : 'bg-slate-200 dark:bg-slate-700 text-slate-900 dark:text-slate-100 hover:bg-slate-300'
          }`}
        >
          {labels[layer]}
        </button>
      ))}
    </div>
  );
}

// ─── Complexity Filter UI ────────────────────────────────────────────────────
function ComplexityFilterUI({
  min,
  max,
  onChange
}: {
  min: number;
  max: number;
  onChange: (min: number, max: number) => void;
}) {
  return (
    <div className="space-y-3">
      <div>
        <label className="text-xs font-medium">Min Complexity: {min}</label>
        <input
          type="range"
          min="0"
          max="100"
          value={min}
          onChange={(e) => onChange(parseInt(e.target.value), max)}
          className="w-full"
        />
      </div>
      <div>
        <label className="text-xs font-medium">Max Complexity: {max}</label>
        <input
          type="range"
          min="0"
          max="100"
          value={max}
          onChange={(e) => onChange(min, parseInt(e.target.value))}
          className="w-full"
        />
      </div>
    </div>
  );
}

// ─── Main Component ──────────────────────────────────────────────────────────
export function CytoscapeGraph({ model, summary, onOpenEntity }: CytoscapeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cyRef = useRef<Core | null>(null);
  
  const focusModule = useDashboardStore((state: any) => state.focusModule);
  
  const [filters, setFilters] = useState<GraphFilters>({
    layer: 'all',
    minComplexity: 0,
    maxComplexity: 100,
    showSmells: true,
    showCycles: true,
    maxNodes: 100,
    layout: 'dagre',
  });
  
  const [showExportModal, setShowExportModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);

  // Load filters from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem(GRAPH_FILTERS_KEY);
      if (saved) {
        const savedFilters = JSON.parse(saved);
        setFilters(prev => ({ ...prev, ...savedFilters }));
      }
    } catch (e) {
      console.warn('Failed to load saved filters:', e);
    }
  }, []);

  // Save filters to localStorage whenever they change
  useEffect(() => {
    try {
      localStorage.setItem(GRAPH_FILTERS_KEY, JSON.stringify(filters));
    } catch (e) {
      console.warn('Failed to save filters:', e);
    }
  }, [filters]);

  // Performance optimization: check if graph is large
  const isLargeGraph = useMemo(() => {
    if (!model) return false;
    const nodeCount = (
      (model.entities?.controllers?.length || 0) +
      (model.entities?.services?.length || 0) +
      (model.entities?.repositories?.length || 0) +
      (model.entities?.dtos?.length || 0)
    );
    return nodeCount > 200;
  }, [model]);

  // Load layout positions from localStorage
  const loadLayoutPositions = useCallback((projectId: string, layout: string): LayoutPosition | null => {
    try {
      const key = `${LAYOUT_POSITIONS_KEY}-${projectId}-${layout}`;
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : null;
    } catch (e) {
      console.warn('Failed to load layout positions:', e);
      return null;
    }
  }, []);

  // Save layout positions to localStorage
  const saveLayoutPositions = useCallback((projectId: string, layout: string) => {
    if (!cyRef.current) return;
    try {
      const positions: LayoutPosition = {};
      cyRef.current.nodes().forEach(node => {
        const pos = node.position();
        positions[node.id()] = { x: pos.x, y: pos.y };
      });
      const key = `${LAYOUT_POSITIONS_KEY}-${projectId}-${layout}`;
      localStorage.setItem(key, JSON.stringify(positions));
    } catch (e) {
      console.warn('Failed to save layout positions:', e);
    }
  }, []);



  // Initialize Cytoscape
  useEffect(() => {
    if (!containerRef.current || !model) return;

    // Destroy previous instance
    if (cyRef.current) {
      cyRef.current.destroy();
      cyRef.current = null;
    }

    const { elements } = buildCytoscapeData(model, summary, filters, focusModule);

    // Load saved positions
    const projectId = (model as any).name || 'default';
    const savedPositions = loadLayoutPositions(projectId, filters.layout || 'dagre');

    // Apply saved positions to node elements
    if (savedPositions && elements.nodes.length > 0) {
      elements.nodes = elements.nodes.map(node => ({
        ...node,
        position: savedPositions[node.data.id] || undefined
      }));
    }

    // Performance optimization: Use canvas mode for large graphs
    const useCanvas = isLargeGraph && elements.nodes.length > 200;

    // Create Cytoscape instance
    const cyOptions: any = {
      container: containerRef.current,
      elements: [...elements.nodes, ...elements.edges],
      style: [
        {
          selector: 'node',
          style: {
            'label': 'data(label)',
            'text-valign': 'center' as any,
            'text-halign': 'center' as any,
            'font-size': isLargeGraph ? '9px' : '11px',
            'font-family': 'ui-monospace, monospace',
            'font-weight': (ele: NodeSingular) => ele.data('isFocused') || ele.data('isHotspot') || ele.data('inCycle') ? 'bold' : 'normal',
            'background-color': (ele: NodeSingular) => {
              const layer = ele.data('layer') as keyof typeof LAYER;
              const palette = LAYER[layer];
              if (ele.data('isFocused')) return '#eef2ff';
              if (ele.data('smellCount') > 0) return '#fee2e2';
              return palette.bg;
            },
            'border-width': (ele: NodeSingular) => {
              if (ele.data('isFocused')) return 4;
              if (ele.data('isHotspot')) return 3.5;
              if (ele.data('inCycle')) return 3;
              return 1.5;
            },
            'border-color': (ele: NodeSingular) => {
              const layer = ele.data('layer') as keyof typeof LAYER;
              const palette = LAYER[layer];
              if (ele.data('isFocused')) return '#6366f1';
              if (ele.data('isHotspot')) return HOTSPOT_GLOW;
              if (ele.data('inCycle')) return CYCLE_COLOR;
              return palette.border;
            },
            'color': (ele: NodeSingular) => {
              const layer = ele.data('layer') as keyof typeof LAYER;
              return LAYER[layer].font;
            },
            'shape': (ele: NodeSingular) => {
              const layer = ele.data('layer') as keyof typeof LAYER;
              return LAYER[layer].shape as any;
            },
            'width': (ele: NodeSingular) => {
              if (isLargeGraph) return 40;
              return Math.max(50, Math.min(100, ele.data('degree') * 8 + 50));
            },
            'height': isLargeGraph ? 30 : 40,
            'padding': '8px',
          },
        },
        {
          selector: 'edge',
          style: {
            'width': (ele: EdgeSingular) => ele.data('isViolation') || ele.data('isCycle') ? 2.5 : 1,
            'line-color': (ele: EdgeSingular) => {
              if (ele.data('isViolation')) return '#ef4444';
              if (ele.data('isCycle')) return CYCLE_COLOR;
              return '#94a3b8';
            },
            'line-style': (ele: EdgeSingular) => ele.data('isViolation') ? 'dashed' as any : 'solid' as any,
            'target-arrow-shape': 'triangle' as any,
            'target-arrow-color': (ele: EdgeSingular) => {
              if (ele.data('isViolation')) return '#ef4444';
              if (ele.data('isCycle')) return CYCLE_COLOR;
              return '#94a3b8';
            },
            'curve-style': 'bezier' as any,
            'opacity': isLargeGraph ? 0.5 : 0.75,
          },
        },
        {
          selector: 'node:selected',
          style: {
            'border-width': 4,
            'border-color': '#6366f1',
          },
        },
      ],
      layout: getLayoutOptions(filters.layout || 'dagre') as any,
      minZoom: 0.3,
      maxZoom: 3,
      wheelSensitivity: 0.2,
    };

    // Add renderer option if using large graph
    if (useCanvas) {
      (cyOptions as any).renderer = { name: 'canvas' };
    }

    const cy = cytoscape(cyOptions);

    // Event handlers
    cy.on('tap', 'node', (evt) => {
      const node = evt.target;
      const nodeName = node.data('id');
      const entity = findEntityByName(model, nodeName);
      
      if (entity && onOpenEntity) {
        onOpenEntity(entity);
      } else {
        useDashboardStore.getState().setFocusModule(nodeName);
      }
    });

    cy.on('mouseover', 'node', (evt) => {
      const node = evt.target;
      node.addClass('hovered');
    });

    cy.on('mouseout', 'node', (evt) => {
      const node = evt.target;
      node.removeClass('hovered');
    });

    cyRef.current = cy;

    // Save positions after layout completes
    setTimeout(() => {
      saveLayoutPositions(projectId, filters.layout || 'dagre');
    }, 1000);

    return () => {
      cy.destroy();
      cyRef.current = null;
    };
  }, [model, summary, filters, focusModule, onOpenEntity, isLargeGraph, loadLayoutPositions, saveLayoutPositions]);

  // Zoom controls
  const handleZoomIn = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 1.2);
      cyRef.current.center();
    }
  }, []);

  const handleZoomOut = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.zoom(cyRef.current.zoom() * 0.8);
      cyRef.current.center();
    }
  }, []);

  const handleFit = useCallback(() => {
    if (cyRef.current) {
      cyRef.current.fit(undefined, 50);
    }
  }, []);

  const handleResetLayout = useCallback(() => {
    if (cyRef.current) {
      // Clear saved positions
      const projectId = (model as any).name || 'default';
      const key = `${LAYOUT_POSITIONS_KEY}-${projectId}-${filters.layout || 'dagre'}`;
      localStorage.removeItem(key);
      
      // Recalculate layout
      const layout = cyRef.current.layout(getLayoutOptions(filters.layout || 'dagre') as any);
      layout.run();
    }
  }, [filters.layout, model]);

  const handleResetFilters = useCallback(() => {
    setFilters({
      layer: 'all',
      minComplexity: 0,
      maxComplexity: 100,
      showSmells: true,
      showCycles: true,
      maxNodes: 100,
      layout: 'dagre',
    });
    localStorage.removeItem(GRAPH_FILTERS_KEY);
  }, []);

  // Export functions
  const handleExportPNG = useCallback(() => {
    if (!cyRef.current) return;
    const png = cyRef.current.png({ scale: 2, full: true, bg: '#ffffff' });
    const link = document.createElement('a');
    link.download = 'dependency-graph.png';
    link.href = png;
    link.click();
  }, []);

  const handleExportSVG = useCallback(() => {
    if (!cyRef.current) return;
    try {
      // Try to use SVG export plugin if available
      const cyAny = cyRef.current as any;
      if (cyAny.svg && typeof cyAny.svg === 'function') {
        const svgString = cyAny.svg({ full: true, bg: '#ffffff', antialias: true });
        const blob = new Blob([svgString], { type: 'image/svg+xml' });
        const link = document.createElement('a');
        link.download = 'dependency-graph.svg';
        link.href = URL.createObjectURL(blob);
        link.click();
      } else {
        // Fallback: download as PNG
        console.warn('SVG export plugin not available. Downloading as PNG instead.');
        handleExportPNG();
      }
    } catch (error) {
      console.warn('SVG export failed:', error);
      handleExportPNG();
    }
  }, [handleExportPNG]);

  const handleExportJSON = useCallback(() => {
    if (!cyRef.current) return;
    const json = cyRef.current.json();
    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const link = document.createElement('a');
    link.download = 'graph-data.json';
    link.href = URL.createObjectURL(blob);
    link.click();
  }, []);

  const handleLayoutChange = useCallback((newLayout: string) => {
    setFilters(prev => ({ ...prev, layout: newLayout as any }));
  }, []);

  const handleLayerChange = useCallback((layer: string) => {
    setFilters(prev => ({ ...prev, layer }));
  }, []);

  const handleComplexityChange = useCallback((min: number, max: number) => {
    setFilters(prev => ({ ...prev, minComplexity: min, maxComplexity: max }));
  }, []);

  if (!model) {
    return (
      <div className="flex items-center justify-center h-96 text-slate-500">
        No model data available
      </div>
    );
  }

  return (
    <div className="relative w-full h-full">
      {/* Graph Container */}
      <div
        ref={containerRef}
        className="w-full h-full bg-slate-50 dark:bg-slate-950 rounded-xl border border-slate-200 dark:border-slate-800"
        style={{ minHeight: '600px' }}
      />

      {/* Top Controls Bar */}
      <div className="absolute top-4 left-4 right-4 flex gap-2 flex-wrap items-center bg-white dark:bg-slate-900 p-3 rounded-lg shadow border border-slate-200 dark:border-slate-700 z-50">
        <button onClick={handleZoomIn} title="Zoom In" className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded hover:bg-slate-200 text-sm font-medium">+</button>
        <button onClick={handleZoomOut} title="Zoom Out" className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded hover:bg-slate-200 text-sm font-medium">−</button>
        <button onClick={handleFit} title="Fit View" className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded hover:bg-slate-200 text-sm font-medium">Fit</button>
        <button onClick={handleResetLayout} title="Reset Layout" className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded hover:bg-slate-200"><RotateCcw className="w-4 h-4" /></button>
        <button onClick={() => setShowFilters(!showFilters)} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded hover:bg-slate-200"><Filter className="w-4 h-4" /></button>
        <button onClick={() => setShowExportModal(true)} className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded hover:bg-slate-200"><Download className="w-4 h-4" /></button>
        <button onClick={handleResetFilters} title="Reset All Filters" className="px-2 py-1 bg-slate-100 dark:bg-slate-800 rounded hover:bg-slate-200 text-sm font-medium">Reset Filters</button>
        {isLargeGraph && <span className="text-xs text-amber-600 dark:text-amber-400">⚠️ Canvas mode</span>}
      </div>

      {/* Subgraph Filtering Panel */}
      {showFilters && (
        <div className="absolute top-20 left-4 w-80 bg-white dark:bg-slate-900 p-4 rounded-lg shadow border border-slate-200 dark:border-slate-700 z-40 max-h-96 overflow-y-auto space-y-4">
          <div>
            <h3 className="text-sm font-semibold mb-3">Layer Filter</h3>
            <LayerFilterUI currentLayer={filters.layer || 'all'} onLayerChange={handleLayerChange} />
          </div>
          
          <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <h3 className="text-sm font-semibold mb-3">Complexity Filter</h3>
            <ComplexityFilterUI 
              min={filters.minComplexity ?? 0}
              max={filters.maxComplexity ?? 100}
              onChange={handleComplexityChange}
            />
          </div>

          <div className="border-t border-slate-200 dark:border-slate-700 pt-4">
            <h3 className="text-sm font-semibold mb-3">Layout</h3>
            <select 
              aria-label="Graph layout"
              value={filters.layout || 'dagre'}
              onChange={(e) => handleLayoutChange(e.target.value)}
              className="w-full px-2 py-1 rounded border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm"
            >
              <option value="dagre">Hierarchical</option>
              <option value="cose">Force-Directed (Cose)</option>
              <option value="fcose">Fast Force (FCose)</option>
              <option value="concentric">Concentric (Degree)</option>
              <option value="force">Force (Physics)</option>
            </select>
          </div>

          <button onClick={() => setShowFilters(false)} className="w-full px-3 py-2 bg-slate-200 dark:bg-slate-700 rounded hover:bg-slate-300 text-sm font-medium">
            Close
          </button>
        </div>
      )}

      {/* Focus Mode Panel */}
      {focusModule && (
        <FocusModePanel
          focusModule={focusModule}
          model={model}
          onClear={() => useDashboardStore.getState().setFocusModule(null)}
        />
      )}

      {/* Focus Mode Toggle */}
      <FocusModeToggle />

      {/* Export Modal */}
      {showExportModal && (
        <ExportModal
          onExportPNG={handleExportPNG}
          onExportSVG={handleExportSVG}
          onExportJSON={handleExportJSON}
          onClose={() => setShowExportModal(false)}
        />
      )}
    </div>
  );
}

// ─── Layout Options ──────────────────────────────────────────────────────────
function getLayoutOptions(layout: string) {
  switch (layout) {
    case 'dagre':
      return {
        name: 'dagre',
        rankDir: 'TB',
        nodeSep: 80,
        rankSep: 100,
        padding: 30,
      };
    
    case 'cose':
      return {
        name: 'cose-bilkent',
        quality: 'default',
        nodeDimensionsIncludeLabels: true,
        idealEdgeLength: 150,
        nodeRepulsion: 4500,
        gravity: 0.25,
        numIter: 2500,
        tile: true,
        padding: 30,
      };
    
    case 'fcose':
      return {
        name: 'fcose',
        quality: 'default',
        randomize: false,
        animate: false,
        nodeSeparation: 100,
        idealEdgeLength: 150,
        nodeRepulsion: 4500,
        edgeElasticity: 0.45,
        gravity: 0.25,
        numIter: 2500,
        padding: 30,
      };
    
    case 'concentric':
      return {
        name: 'concentric',
        concentric: (node: NodeSingular) => node.data('degree'),
        levelWidth: () => 2,
        minNodeSpacing: 100,
        padding: 30,
      };
    
    case 'hierarchical':
      return {
        name: 'dagre',
        rankDir: 'TB',
        nodeSep: 100,
        rankSep: 120,
        padding: 30,
      };
    
    case 'force':
      return {
        name: 'cose-bilkent',
        quality: 'proof',
        nodeDimensionsIncludeLabels: true,
        idealEdgeLength: 180,
        nodeRepulsion: 5000,
        gravity: 0.3,
        numIter: 3000,
        tile: true,
        padding: 30,
      };
    
    default:
      return {
        name: 'dagre',
        rankDir: 'TB',
        nodeSep: 80,
        rankSep: 100,
        padding: 30,
      };
  }
}
