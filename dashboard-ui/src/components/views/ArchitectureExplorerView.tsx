import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { MermaidRenderer } from '../ui/MermaidRenderer';
import type { AnalysisModel } from '@/types';

interface ViewInfo {
  type: string;
  title: string;
  description: string;
}

interface ViewNode {
  id: string;
  label: string;
  type: string;
  description: string;
  technology: string;
  tags: string[];
  children: ViewNode[];
  properties: Record<string, any>;
  metrics: Record<string, any>;
}

interface ViewEdge {
  source: string;
  target: string;
  label: string;
  type: string;
  technology: string;
}

interface ArchitectureViewData {
  type: string;
  title: string;
  description: string;
  nodes: ViewNode[];
  edges: ViewEdge[];
  layout: string;
  properties: Record<string, any>;
}

const VIEW_ORDER = ['landscape', 'system', 'container', 'component', 'dependency', 'context', 'flow'];

const VIEW_ICONS: Record<string, string> = {
  landscape: '🏞️',
  system: '🔧',
  container: '📦',
  component: '🧩',
  dependency: '🔗',
  context: '🎯',
  flow: '🔄',
};

const TYPE_COLORS: Record<string, string> = {
  system: 'var(--violet)',
  subsystem: 'var(--sky)',
  container: 'var(--teal)',
  layer: 'var(--amber)',
  bounded_context: 'var(--coral)',
  external: 'var(--muted-foreground)',
  component: 'var(--violet)',
  service: 'var(--sky)',
  api_endpoint: 'var(--teal)',
  database: 'var(--amber)',
  participant: 'var(--muted-foreground)',
  flow: 'var(--coral)',
  entity: 'var(--muted-foreground)',
  method: 'var(--muted-foreground)',
  internal_system: 'var(--sky)',
  default: 'var(--muted-foreground)',
};

function inStaticMode(): boolean {
  try {
    return sessionStorage.getItem('isStaticMode') === 'true';
  } catch {
    return false;
  }
}

function entityList(model: any, key: string): any[] {
  const value = model?.entities?.[key];
  return Array.isArray(value) ? value : [];
}

function buildLocalViewData(viewType: string, model: any): ArchitectureViewData {
  const groups: Array<[string, string, string]> = [
    ['controllers', 'controller', 'API / Controller'],
    ['services', 'service', 'Service'],
    ['repositories', 'repository', 'Data / Repository'],
    ['dtos', 'dto', 'DTO'],
  ];
  const nodes: ViewNode[] = [
    {
      id: 'project',
      label: model?.project_name || 'Project',
      type: 'system',
      description: 'Root system',
      technology: '',
      tags: [],
      children: [],
      properties: {},
      metrics: {},
    },
  ];
  const byName = new Map<string, string>();

  for (const [key, type, technology] of groups) {
    for (const entity of entityList(model, key)) {
      const id = `entity-${type}-${entity.name}`;
      byName.set(entity.name, id);
      nodes.push({
        id,
        label: entity.name,
        type,
        description: entity.package || '',
        technology,
        tags: [],
        children: [],
        properties: {},
        metrics: {
          complexity: entity.complexity || 0,
          coupling: entity.coupling || 0,
          loc: entity.LOC || 0,
        },
      });
    }
  }

  const edges: ViewEdge[] = [];
  for (const [key] of groups) {
    for (const entity of entityList(model, key)) {
      const source = byName.get(entity.name);
      if (!source) continue;
      for (const dep of Array.isArray(entity.dependencies) ? entity.dependencies : []) {
        const target = byName.get(dep);
        if (target) {
          edges.push({ source, target, label: 'uses', type: 'dependency', technology: '' });
        }
      }
    }
  }

  return {
    type: viewType,
    title: `${viewType.charAt(0).toUpperCase() + viewType.slice(1)} View`,
    description: inStaticMode() ? 'Generated from the embedded analysis model' : 'Generated from local model',
    nodes,
    edges,
    layout: 'hierarchical',
    properties: {},
  };
}

function safeLabel(value: unknown): string {
  return String(value ?? '').replace(/["\n\r]/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildLocalDiagram(viewType: string, model: any, format: 'mermaid' | 'plantuml'): string {
  const view = buildLocalViewData(viewType, model);
  if (format === 'plantuml') {
    const lines = ['@startuml', `title ${safeLabel(view.title)}`];
    view.nodes.forEach((node) => lines.push(`node "${safeLabel(node.label)}" as ${node.id.replace(/[^a-zA-Z0-9_]/g, '_')}`));
    view.edges.forEach((edge) => {
      const source = edge.source.replace(/[^a-zA-Z0-9_]/g, '_');
      const target = edge.target.replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`${source} --> ${target}`);
    });
    lines.push('@enduml');
    return lines.join('\n');
  }

  const lines = ['flowchart TD', `  root["${safeLabel(model?.project_name || 'Project')}"]`];
  view.nodes.filter((node) => node.id !== 'project').forEach((node) => {
    lines.push(`  ${node.id.replace(/[^a-zA-Z0-9_]/g, '_')}["${safeLabel(node.label)}"]`);
    lines.push(`  root --> ${node.id.replace(/[^a-zA-Z0-9_]/g, '_')}`);
  });
  view.edges.forEach((edge) => {
    const source = edge.source.replace(/[^a-zA-Z0-9_]/g, '_');
    const target = edge.target.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`  ${source} --> ${target}`);
  });
  return lines.join('\n');
}

export function ArchitectureExplorerView({ model: _model }: { model: AnalysisModel }) {
  const [views, setViews] = useState<ViewInfo[]>([]);
  const [activeView, setActiveView] = useState<string>('landscape');
  const [viewData, setViewData] = useState<ArchitectureViewData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedNode, setSelectedNode] = useState<ViewNode | null>(null);
  const [exportFormat, setExportFormat] = useState<'mermaid' | 'plantuml'>('mermaid');
  const [exportedCode, setExportedCode] = useState<string | null>(null);
  const [showExport, setShowExport] = useState(false);
  const [drillStack, setDrillStack] = useState<string[]>([]);
  const [diagramCode, setDiagramCode] = useState<string | null>(null);
  const [zoomScale, setZoomScale] = useState<number>(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStart = useRef({ x: 0, y: 0 });
  const panRef = useRef({ x: 0, y: 0 });
  const zoomRef = useRef<number>(1);
  const viewportRef = useRef<HTMLDivElement>(null);
  const [svgSize, setSvgSize] = useState<{ w: number; h: number } | null>(null);

  // Compute the scale+pan to fit the SVG centered in the viewport
  const fitToView = useCallback((svgW: number, svgH: number) => {
    const vp = viewportRef.current;
    if (!vp || svgW <= 0 || svgH <= 0) return;
    const vpW = vp.clientWidth || 800;
    const vpH = vp.clientHeight || 520;
    const padding = 32; // px of breathing room on each side
    const scaleX = (vpW - padding * 2) / svgW;
    const scaleY = (vpH - padding * 2) / svgH;
    const scale = Math.min(scaleX, scaleY, 2); // never start bigger than 2×
    // Center the scaled diagram
    const centeredX = (vpW - svgW * scale) / 2;
    const centeredY = (vpH - svgH * scale) / 2;
    zoomRef.current = scale;
    panRef.current = { x: centeredX, y: centeredY };
    setZoomScale(scale);
    setPan({ x: centeredX, y: centeredY });
  }, []);

  // Called by MermaidRenderer after SVG is in DOM with its natural size
  const handleDiagramRendered = useCallback((w: number, h: number) => {
    setSvgSize({ w, h });
    fitToView(w, h);
  }, [fitToView]);

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const newPan = {
      x: e.clientX - dragStart.current.x,
      y: e.clientY - dragStart.current.y,
    };
    panRef.current = newPan;
    setPan(newPan);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  const handleWheel = (e: React.WheelEvent) => {
    // Only zoom when Ctrl is held — otherwise let the page scroll normally
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(4, Math.max(0.1, zoomRef.current * factor));
    // Zoom toward cursor position
    const rect = viewportRef.current?.getBoundingClientRect();
    if (rect) {
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      const newPanX = mouseX - (mouseX - panRef.current.x) * (newScale / zoomRef.current);
      const newPanY = mouseY - (mouseY - panRef.current.y) * (newScale / zoomRef.current);
      panRef.current = { x: newPanX, y: newPanY };
      setPan({ x: newPanX, y: newPanY });
    }
    zoomRef.current = newScale;
    setZoomScale(newScale);
  };

  const resetView = useCallback(() => {
    if (svgSize) {
      fitToView(svgSize.w, svgSize.h);
    } else {
      zoomRef.current = 1;
      panRef.current = { x: 0, y: 0 };
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
    }
  }, [svgSize, fitToView]);

  const { projectId: routeProjectId } = useParams<{ projectId: string }>();
  const projectId = routeProjectId || 'ecommerce-api';

  useEffect(() => {
    if (inStaticMode()) {
      setViews(VIEW_ORDER.map((t) => ({
        type: t,
        title: t.charAt(0).toUpperCase() + t.slice(1),
        description: 'Generated from the embedded model',
      })));
      setActiveView('landscape');
      return;
    }
    api.listArchitectureViews(projectId).then((res) => {
      const sorted = [...res.views].sort(
        (a, b) => VIEW_ORDER.indexOf(a.type) - VIEW_ORDER.indexOf(b.type)
      );
      setViews(sorted);
      if (sorted.length > 0 && sorted[0]) setActiveView(sorted[0].type);
    }).catch(() => {
      setViews(VIEW_ORDER.map((t) => ({
        type: t,
        title: t.charAt(0).toUpperCase() + t.slice(1),
        description: '',
      })));
    });
  }, [projectId]);

  const loadView = useCallback(async (viewType: string) => {
    setLoading(true);
    setError(null);
    setSelectedNode(null);
    setExportedCode(null);
    setShowExport(false);
    setDrillStack([]);
    setDiagramCode(null);
    if (inStaticMode()) {
      setViewData(buildLocalViewData(viewType, _model));
      setLoading(false);
      return;
    }
    try {
      const data = await api.getArchitectureView(projectId, viewType);
      setViewData(data);
    } catch (err: any) {
      // Fallback: build a simple view from local model
      if (_model && _model.entities && viewType === 'landscape') {
        setViewData({
          type: 'landscape',
          title: 'System Landscape',
          description: 'Generated from local model',
          nodes: [
            {
              id: 'project',
              label: _model.project_name || 'Project',
              type: 'system',
              description: '',
              technology: '',
              tags: [],
              children: [],
              properties: {},
              metrics: {},
            },
            ...(_model.entities?.controllers || []).map((e: any) => ({
              id: `entity-${e.name}`,
              label: e.name,
              type: 'controller',
              description: '',
              technology: 'controller',
              tags: [],
              children: [],
              properties: {},
              metrics: { complexity: e.complexity || 0, coupling: e.coupling || 0 },
            })),
            ...(_model.entities?.services || []).map((e: any) => ({
              id: `entity-${e.name}`,
              label: e.name,
              type: 'service',
              description: '',
              technology: 'service',
              tags: [],
              children: [],
              properties: {},
              metrics: { complexity: e.complexity || 0, coupling: e.coupling || 0 },
            })),
            ...(_model.entities?.repositories || []).map((e: any) => ({
              id: `entity-${e.name}`,
              label: e.name,
              type: 'repository',
              description: '',
              technology: 'repository',
              tags: [],
              children: [],
              properties: {},
              metrics: { complexity: e.complexity || 0, coupling: e.coupling || 0 },
            })),
          ],
          edges: [],
          layout: 'hierarchical',
          properties: {},
        });
      } else {
        setError(err.message || 'Failed to load view');
        setViewData(null);
      }
    } finally {
      setLoading(false);
    }
  }, [projectId, _model]);

  useEffect(() => {
    if (activeView) loadView(activeView);
  }, [activeView, loadView]);

  // Load diagram code automatically when activeView or exportFormat changes
  useEffect(() => {
    if (activeView) {
      setDiagramCode(null);
      setSvgSize(null);
      // Reset pan/zoom while new diagram loads
      zoomRef.current = 1;
      panRef.current = { x: 0, y: 0 };
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
      if (inStaticMode()) {
        setDiagramCode(buildLocalDiagram(activeView, _model, exportFormat));
        return;
      }
      api.exportArchitectureView(projectId, activeView, exportFormat)
        .then(setDiagramCode)
        .catch(() => setDiagramCode(null));
    }
  }, [activeView, exportFormat, projectId, _model]);

  const handleExport = async () => {
    if (!activeView) return;
    if (inStaticMode()) {
      setExportedCode(buildLocalDiagram(activeView, _model, exportFormat));
      setShowExport(true);
      return;
    }
    try {
      const code = await api.exportArchitectureView(projectId, activeView, exportFormat);
      setExportedCode(code);
      setShowExport(true);
    } catch (err: any) {
      setError(err.message || 'Export failed');
    }
  };

  // Automatically update export when format changes and export panel is visible
  useEffect(() => {
    if (showExport && activeView) {
      api.exportArchitectureView(projectId, activeView, exportFormat)
        .then(setExportedCode)
        .catch((err) => setError(err.message || 'Export failed'));
    }
  }, [exportFormat, showExport, activeView, projectId]);

  const copyToClipboard = () => {
    if (exportedCode) {
      navigator.clipboard.writeText(exportedCode);
    }
  };

  const drillInto = (node: ViewNode) => {
    if (node.children && node.children.length > 0) {
      setDrillStack((prev) => [...prev, node.id]);
      setSelectedNode(node);
    }
  };

  const drillUp = () => {
    setDrillStack((prev) => {
      const next = [...prev];
      next.pop();
      return next;
    });
    setSelectedNode(null);
  };

  const visibleNodes = useMemo(() => {
    if (!viewData) return [];
    if (drillStack.length === 0) return viewData.nodes;
    const findNode = (nodes: ViewNode[], targetId: string): ViewNode | null => {
      for (const n of nodes) {
        if (n.id === targetId) return n;
        if (n.children) {
          const found = findNode(n.children, targetId);
          if (found) return found;
        }
      }
      return null;
    };
    let current = viewData.nodes;
    for (const id of drillStack) {
      const found = findNode(current, id);
      if (found && found.children && found.children.length > 0) current = found.children;
    }
    return current;
  }, [viewData, drillStack]);

  const getNodeColor = (type: string) => TYPE_COLORS[type] || TYPE_COLORS.default;

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap gap-1.5">
          {views.map((v) => (
            <button
              key={v.type}
              onClick={() => setActiveView(v.type)}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all"
              style={{
                background: activeView === v.type ? 'var(--violet-solid)' : 'var(--surface)',
                color: activeView === v.type ? '#fff' : 'var(--foreground)',
                border: activeView === v.type ? 'none' : '1px solid var(--border)',
              }}
            >
              {VIEW_ICONS[v.type] || ''} {v.title}
            </button>
          ))}
        </div>
        {/* Format selector + Export button */}
        <div className="flex items-center gap-2">
          <select
            aria-label="Export format"
            value={exportFormat}
            onChange={(e) => setExportFormat(e.target.value as any)}
            className="px-2 py-1 rounded text-xs"
            style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
          >
            <option value="mermaid">Mermaid</option>
            <option value="plantuml">PlantUML</option>
          </select>
          <button
            onClick={handleExport}
            className="px-3 py-1 rounded-lg text-xs font-semibold"
            style={{ background: 'var(--violet-solid)', color: '#fff' }}
          >
            Export
          </button>
        </div>
      </div>

      {error && (
        <div className="p-3 rounded-lg text-sm" style={{ background: 'color-mix(in oklch, var(--coral) 10%, transparent)', border: '1px solid var(--coral)', color: 'var(--coral)' }}>
          {error}
        </div>
      )}

      {loading && (
        <div className="p-12 text-center text-sm" style={{ color: 'var(--muted-foreground)' }}>
          Loading view...
        </div>
      )}

      {!loading && viewData && (
        <>
          <div className="p-4 rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>{viewData.title}</h2>
                {viewData.description && (
                  <p className="text-xs mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{viewData.description}</p>
                )}
              </div>
              {drillStack.length > 0 && (
                <button
                  onClick={drillUp}
                  className="px-2 py-1 rounded text-xs font-semibold"
                  style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                >
                  ← Back
                </button>
              )}
            </div>

            {exportFormat === 'mermaid' && diagramCode ? (
              <div className="mb-4 p-4 rounded-xl" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                    📊 Diagrama Arquitectónico
                  </h3>
                  <div className="flex items-center gap-1.5 bg-[var(--surface)] p-1 rounded-lg border">
                    <button
                      onClick={() => {
                        const newScale = Math.max(0.1, zoomRef.current / 1.25);
                        zoomRef.current = newScale;
                        setZoomScale(newScale);
                      }}
                      className="px-2 py-0.5 text-[10px] font-bold rounded hover:bg-[var(--surface-muted)]"
                      style={{ color: 'var(--foreground)' }}
                      title="Zoom Out"
                    >
                      －
                    </button>
                    <span className="text-[10px] font-mono font-bold w-10 text-center select-none" style={{ color: 'var(--foreground)' }}>
                      {Math.round(zoomScale * 100)}%
                    </span>
                    <button
                      onClick={() => {
                        const newScale = Math.min(4, zoomRef.current * 1.25);
                        zoomRef.current = newScale;
                        setZoomScale(newScale);
                      }}
                      className="px-2 py-0.5 text-[10px] font-bold rounded hover:bg-[var(--surface-muted)]"
                      style={{ color: 'var(--foreground)' }}
                      title="Zoom In"
                    >
                      ＋
                    </button>
                    <div className="w-[1px] h-3 bg-[var(--border)] mx-1" />
                    <button
                      onClick={resetView}
                      className="px-2 py-0.5 text-[10px] font-bold rounded hover:bg-[var(--surface-muted)]"
                      style={{ color: 'var(--foreground)' }}
                      title="Fit to view"
                    >
                      ⊡ Fit
                    </button>
                    <span className="text-[9px] ml-1 select-none" style={{ color: 'var(--muted-foreground)' }}
                      title="Drag to pan / Ctrl+Scroll to zoom">
                      ✋ drag · Ctrl+🖱 zoom
                    </span>
                  </div>
                </div>
                {/* Viewport: fixed height, overflow hidden, pan+zoom inside */}
                <div
                  ref={viewportRef}
                  className="rounded-lg shadow-sm"
                  style={{
                    overflow: 'hidden',
                    height: '560px',
                    position: 'relative',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    userSelect: 'none',
                    background: '#f8f9fb',
                    backgroundImage: 'radial-gradient(circle, #d0d4da 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onWheel={handleWheel}
                >
                  {/* Single transform layer: translate + scale combined */}
                  <div
                    style={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoomScale})`,
                      transformOrigin: '0 0',
                      transition: isDragging ? 'none' : 'transform 0.1s ease-out',
                      willChange: 'transform',
                    }}
                  >
                    <MermaidRenderer code={diagramCode} onRenderComplete={handleDiagramRendered} />
                  </div>
                  {/* Hint overlay when no svgSize yet */}
                  {!svgSize && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>Renderizando diagrama...</span>
                    </div>
                  )}
                </div>
              </div>

            ) : exportFormat === 'plantuml' && diagramCode ? (
              <div className="mb-4 p-4 rounded-xl" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-3" style={{ color: 'var(--muted-foreground)' }}>
                  ⚙️ Código PlantUML
                </h3>
                <pre className="p-4 text-xs font-mono overflow-x-auto rounded-lg bg-[var(--surface)] max-h-60 border" style={{ color: 'var(--foreground)' }}>
                  <code>{diagramCode}</code>
                </pre>
              </div>
            ) : null}

            {drillStack.length > 0 && selectedNode && (
              <div className="mb-3 p-3 rounded-lg" style={{ background: 'color-mix(in oklch, var(--violet) 6%, transparent)', border: '1px solid var(--violet)' }}>
                <p className="text-xs font-semibold" style={{ color: 'var(--violet)' }}>Viewing: {selectedNode.label}</p>
                {selectedNode.description && (
                  <p className="text-xs mt-1" style={{ color: 'var(--muted-foreground)' }}>
                    {typeof selectedNode.description === 'object' && selectedNode.description !== null
                      ? ((selectedNode.description as any).summary || '')
                      : String(selectedNode.description)}
                  </p>
                )}
                {selectedNode.metrics && Object.keys(selectedNode.metrics).length > 0 && (
                  <div className="flex gap-3 mt-2">
                    {Object.entries(selectedNode.metrics).map(([k, v]) => (
                      <span key={k} className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>
                        {k}: <strong style={{ color: 'var(--foreground)' }}>{v}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="space-y-1">
              {visibleNodes.length === 0 ? (
                <p className="text-sm py-4 text-center" style={{ color: 'var(--muted-foreground)' }}>No elements to display</p>
              ) : (
                visibleNodes.map((node) => (
                  <div
                    key={node.id}
                    onClick={() => drillInto(node)}
                    className="flex items-center gap-3 p-2.5 rounded-lg cursor-pointer transition-all hover:shadow-sm"
                    style={{
                      background: `color-mix(in oklch, ${getNodeColor(node.type)} 5%, transparent)`,
                      border: '1px solid var(--border)',
                      borderLeft: `3px solid ${getNodeColor(node.type)}`,
                    }}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold truncate" style={{ color: 'var(--foreground)' }}>
                          {node.label}
                        </span>
                        <span className="text-[9px] px-1.5 py-0.5 rounded-full uppercase font-bold"
                          style={{
                            background: `color-mix(in oklch, ${getNodeColor(node.type)} 18%, transparent)`,
                            color: getNodeColor(node.type),
                          }}
                        >
                          {node.type}
                        </span>
                        {node.children && node.children.length > 0 && (
                          <span className="text-[9px]" style={{ color: 'var(--muted-foreground)' }}>
                            {node.children.length} items
                          </span>
                        )}
                      </div>
                      {node.description && (
                        <p className="text-[10px] mt-0.5 truncate" style={{ color: 'var(--muted-foreground)' }}>
                          {typeof node.description === 'object' && node.description !== null
                            ? ((node.description as any).summary || '')
                            : String(node.description)}
                        </p>
                      )}
                      {node.technology && (
                        <span className="text-[9px] font-mono" style={{ color: 'var(--muted-foreground)' }}>
                          {node.technology}
                        </span>
                      )}
                    </div>
                    {node.metrics && Object.keys(node.metrics).length > 0 && (
                      <div className="flex gap-2 flex-shrink-0">
                        {Object.entries(node.metrics).slice(0, 3).map(([k, v]) => (
                          <div key={k} className="text-center">
                            <span className="text-[10px] font-bold tabular-nums" style={{ color: 'var(--foreground)' }}>
                              {typeof v === 'number' ? Math.round(v as number) : v}
                            </span>
                            <span className="text-[8px] block uppercase" style={{ color: 'var(--muted-foreground)' }}>
                              {k}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                    {node.children && node.children.length > 0 && (
                      <span className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>›</span>
                    )}
                  </div>
                ))
              )}
            </div>

            {viewData.edges.length > 0 && (
              <div className="mt-4">
                <h3 className="text-xs font-semibold uppercase tracking-wider mb-2" style={{ color: 'var(--muted-foreground)' }}>
                  Relations ({viewData.edges.length})
                </h3>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {viewData.edges.map((edge, i) => (
                    <div key={i} className="flex items-center gap-2 text-[11px] px-2 py-1 rounded" style={{ background: 'var(--surface-muted)' }}>
                      <span className="font-semibold" style={{ color: 'var(--foreground)' }}>{edge.source}</span>
                      <span style={{ color: edge.type === 'cycle' ? 'var(--coral)' : 'var(--muted-foreground)' }}>
                        {edge.type === 'cycle' ? '⟳' : '→'}
                      </span>
                      <span className="font-semibold" style={{ color: 'var(--foreground)' }}>{edge.target}</span>
                      {edge.label && (
                        <span className="text-[9px] ml-1" style={{ color: 'var(--muted-foreground)' }}>({edge.label})</span>
                      )}
                      {edge.type === 'violation' && (
                        <span className="text-[9px] font-bold ml-auto" style={{ color: 'var(--coral)' }}>VIOLATION</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewData.properties && Object.keys(viewData.properties).length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(viewData.properties).map(([k, v]) => (
                  <div key={k} className="px-2 py-1 rounded text-[10px]" style={{ background: 'var(--surface-muted)' }}>
                    <span style={{ color: 'var(--muted-foreground)' }}>{k}: </span>
                    <strong style={{ color: 'var(--foreground)' }}>{String(v)}</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          {showExport && exportedCode && (
            <div className="rounded-xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)' }}>
              <div className="flex items-center justify-between px-4 py-2 border-b" style={{ borderColor: 'var(--border)' }}>
                <span className="text-xs font-semibold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                  Export ({exportFormat.toUpperCase()})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowExport(false)}
                    className="px-2 py-1 rounded text-xs"
                    style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
                  >
                    Close
                  </button>
                  <button
                    onClick={copyToClipboard}
                    className="px-2 py-1 rounded text-xs font-semibold"
                    style={{ background: 'var(--violet-solid)', color: '#fff' }}
                  >
                    Copy
                  </button>
                </div>
              </div>
              {exportFormat === 'mermaid' && (
                <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
                  <MermaidRenderer code={exportedCode} />
                </div>
              )}
              <pre className="p-4 text-xs font-mono overflow-x-auto max-h-64" style={{ color: 'var(--foreground)' }}>
                <code>{exportedCode}</code>
              </pre>
            </div>
          )}
        </>
      )}
    </div>
  );
}
