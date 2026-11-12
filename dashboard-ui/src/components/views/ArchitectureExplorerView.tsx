import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { MermaidRenderer } from '../ui/MermaidRenderer';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { ChevronLeft, Copy, Download, Map, X } from 'lucide-react';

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

const VIEW_TITLES: Record<string, string> = {
  landscape: 'Panorama del sistema',
  system: 'Sistema',
  container: 'Contenedores',
  component: 'Componentes',
  dependency: 'Dependencias',
  context: 'Contexto',
  flow: 'Flujos',
};

const TYPE_LABELS: Record<string, string> = {
  system: 'Sistema',
  subsystem: 'Subsistema',
  container: 'Contenedor',
  layer: 'Capa',
  bounded_context: 'Contexto delimitado',
  external: 'Externo',
  component: 'Componente',
  controller: 'Controlador',
  service: 'Servicio',
  repository: 'Repositorio',
  dto: 'DTO',
  api_endpoint: 'Endpoint',
  database: 'Base de datos',
  participant: 'Participante',
  flow: 'Flujo',
  entity: 'Entidad',
  method: 'Método',
  internal_system: 'Sistema interno',
  default: 'Elemento',
};

const METRIC_LABELS: Record<string, string> = {
  complexity: 'Complejidad',
  coupling: 'Acoplamiento',
  loc: 'LOC',
};

const TYPE_COLORS: Record<string, string> = {
  system: 'var(--gold)',
  subsystem: 'var(--sky)',
  container: 'var(--teal)',
  layer: 'var(--gold)',
  bounded_context: 'var(--rose)',
  external: 'var(--faint-foreground)',
  component: 'var(--gold)',
  controller: 'var(--sky)',
  service: 'var(--gold)',
  repository: 'var(--teal)',
  dto: 'var(--rose)',
  api_endpoint: 'var(--teal)',
  database: 'var(--gold)',
  participant: 'var(--muted-foreground)',
  flow: 'var(--rose)',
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

function projectNameOf(model: any): string {
  return (
    model?.metadata?.project_name ||
    model?.project_name ||
    model?.summary?.project_name ||
    'Proyecto'
  );
}

function buildLocalViewData(viewType: string, model: any): ArchitectureViewData {
  const groups: Array<[string, string, string]> = [
    ['controllers', 'controller', 'Capa de API'],
    ['services', 'service', 'Lógica de negocio'],
    ['repositories', 'repository', 'Acceso a datos'],
    ['dtos', 'dto', 'Transferencia de datos'],
  ];
  const nodes: ViewNode[] = [
    {
      id: 'project',
      label: projectNameOf(model),
      type: 'system',
      description: 'Sistema raíz del análisis',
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
          loc: entity.lines_of_code || entity.LOC || 0,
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
          edges.push({ source, target, label: 'usa', type: 'dependency', technology: '' });
        }
      }
    }
  }

  return {
    type: viewType,
    title: VIEW_TITLES[viewType] || viewType,
    description: inStaticMode()
      ? 'Generado a partir del modelo de análisis embebido.'
      : 'Generado a partir del modelo de análisis local.',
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

  const lines = ['flowchart TD', `  root["${safeLabel(projectNameOf(model))}"]`];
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

const DIAGRAM_REPLACEMENTS: Array<[RegExp, string]> = [
  [/Controllers \(API Layer\)/g, 'Controladores (capa API)'],
  [/Services \(Business Logic\)/g, 'Servicios (lógica de negocio)'],
  [/Repositories \(Data Access\)/g, 'Repositorios (acceso a datos)'],
  [/DTOs \/ Models/g, 'DTOs / Modelos'],
  [/contains (\d+)/g, 'contiene $1'],
  [/uses/g, 'usa'],
];

function localizeDiagram(code: string, projectName: string): string {
  let result = code.replace(/(\[\s*"?)Unknown("\s*\])/g, `$1${projectName}$2`);
  for (const [pattern, replacement] of DIAGRAM_REPLACEMENTS) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

function resolveNodeLabel(node: ViewNode, model: any): string {
  const label = safeLabel(node.label);
  if (node.id === 'project' || node.type === 'system') {
    const candidate = label.toLowerCase();
    if (!candidate || candidate === 'unknown' || candidate === 'project' || candidate === 'root') {
      return projectNameOf(model);
    }
  }
  return label;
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

  const fitToView = useCallback((svgW: number, svgH: number) => {
    const vp = viewportRef.current;
    if (!vp || svgW <= 0 || svgH <= 0) return;
    const vpW = vp.clientWidth || 800;
    const vpH = vp.clientHeight || 520;
    const padding = 32;
    const scaleX = (vpW - padding * 2) / svgW;
    const scaleY = (vpH - padding * 2) / svgH;
    const scale = Math.min(scaleX, scaleY, 2);
    const centeredX = (vpW - svgW * scale) / 2;
    const centeredY = (vpH - svgH * scale) / 2;
    zoomRef.current = scale;
    panRef.current = { x: centeredX, y: centeredY };
    setZoomScale(scale);
    setPan({ x: centeredX, y: centeredY });
  }, []);

  const handleDiagramRendered = useCallback(
    (w: number, h: number) => {
      setSvgSize({ w, h });
      fitToView(w, h);
    },
    [fitToView],
  );

  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button !== 0) return;
    e.preventDefault();
    setIsDragging(true);
    dragStart.current = { x: e.clientX - panRef.current.x, y: e.clientY - panRef.current.y };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging) return;
    e.preventDefault();
    const newPan = { x: e.clientX - dragStart.current.x, y: e.clientY - dragStart.current.y };
    panRef.current = newPan;
    setPan(newPan);
  };

  const handleMouseUp = () => setIsDragging(false);

  const handleWheel = (e: React.WheelEvent) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const factor = e.deltaY > 0 ? 0.9 : 1.1;
    const newScale = Math.min(4, Math.max(0.1, zoomRef.current * factor));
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
  const projectId = routeProjectId || '';

  useEffect(() => {
    if (inStaticMode()) {
      setViews(
        VIEW_ORDER.map((t) => ({
          type: t,
          title: VIEW_TITLES[t] || t,
          description: 'Generado a partir del modelo embebido.',
        })),
      );
      setActiveView('landscape');
      return;
    }
    api
      .listArchitectureViews(projectId)
      .then((res) => {
        const sorted = [...res.views].sort(
          (a, b) => VIEW_ORDER.indexOf(a.type) - VIEW_ORDER.indexOf(b.type),
        );
        setViews(sorted);
        if (sorted.length > 0 && sorted[0]) setActiveView(sorted[0].type);
      })
      .catch(() => {
        setViews(
          VIEW_ORDER.map((t) => ({ type: t, title: VIEW_TITLES[t] || t, description: '' })),
        );
      });
  }, [projectId]);

  const loadView = useCallback(
    async (viewType: string) => {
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
        if (_model && _model.entities && viewType === 'landscape') {
          setViewData(buildLocalViewData('landscape', _model));
        } else {
          setError(err.message || 'No se pudo cargar la vista de arquitectura.');
          setViewData(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [projectId, _model],
  );

  useEffect(() => {
    if (activeView) loadView(activeView);
  }, [activeView, loadView]);

  useEffect(() => {
    if (activeView) {
      setDiagramCode(null);
      setSvgSize(null);
      zoomRef.current = 1;
      panRef.current = { x: 0, y: 0 };
      setZoomScale(1);
      setPan({ x: 0, y: 0 });
      if (inStaticMode()) {
        setDiagramCode(buildLocalDiagram(activeView, _model, exportFormat));
        return;
      }
      api
        .exportArchitectureView(projectId, activeView, exportFormat)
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
      setError(err.message || 'No se pudo exportar la vista.');
    }
  };

  useEffect(() => {
    if (showExport && activeView) {
      api
        .exportArchitectureView(projectId, activeView, exportFormat)
        .then(setExportedCode)
        .catch((err) => setError(err.message || 'No se pudo exportar la vista.'));
    }
  }, [exportFormat, showExport, activeView, projectId]);

  const copyToClipboard = () => {
    if (exportedCode) navigator.clipboard.writeText(exportedCode);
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
  const activeTitle = VIEW_TITLES[activeView] || viewData?.title || activeView;
  const localizedDiagram = useMemo(
    () => (diagramCode ? localizeDiagram(diagramCode, projectNameOf(_model)) : null),
    [diagramCode, _model],
  );
  const localizedExport = useMemo(
    () => (exportedCode ? localizeDiagram(exportedCode, projectNameOf(_model)) : null),
    [exportedCode, _model],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Arquitectura"
        title="Vistas C4"
        description="Panoramas de arquitectura derivados del modelo de análisis: sistema, contenedores, componentes, dependencias y flujos."
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {projectNameOf(_model)} · {views.length} vistas disponibles
          </span>
        }
        actions={<StatusPill tone="teal">Modelo determinista</StatusPill>}
      />

      <div
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1"
        role="tablist"
        aria-label="Vistas de arquitectura"
      >
        {views.map((view) => (
          <button
            key={view.type}
            type="button"
            role="tab"
            aria-selected={activeView === view.type}
            onClick={() => setActiveView(view.type)}
            className="rounded-lg px-3.5 py-2 text-xs font-semibold transition-colors"
            style={{
              background: activeView === view.type ? 'var(--surface)' : 'transparent',
              color: activeView === view.type ? 'var(--foreground)' : 'var(--muted-foreground)',
              boxShadow: activeView === view.type ? 'var(--shadow-card)' : 'none',
            }}
          >
            {VIEW_TITLES[view.type] || view.title}
          </button>
        ))}
      </div>

      {error && (
        <div
          className="rounded-xl border p-3 text-sm"
          style={{
            background: 'color-mix(in oklch, var(--coral) 10%, transparent)',
            borderColor: 'var(--coral)',
            color: 'var(--coral)',
          }}
        >
          {error}
        </div>
      )}

      {loading && (
        <PremiumCard className="p-12 text-center">
          <p className="text-sm text-[var(--muted-foreground)]">Cargando vista de arquitectura…</p>
        </PremiumCard>
      )}

      {!loading && !viewData && !error && (
        <EmptyState
          title="Sin vista de arquitectura"
          description="Ejecuta un análisis para generar las vistas C4 del proyecto."
          icon={<Map size={20} aria-hidden="true" />}
        />
      )}

      {!loading && viewData && (
        <>
          <PremiumCard className="p-5">
            <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-semibold text-[var(--foreground)]">{activeTitle}</h2>
                <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                  {viewData.description || 'Diagrama generado a partir de entidades y dependencias reales.'}
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {drillStack.length > 0 && (
                  <button
                    type="button"
                    onClick={drillUp}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
                  >
                    <ChevronLeft size={13} aria-hidden="true" />
                    Volver
                  </button>
                )}
                <select
                  aria-label="Formato de exportación"
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'mermaid' | 'plantuml')}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
                >
                  <option value="mermaid">Mermaid</option>
                  <option value="plantuml">PlantUML</option>
                </select>
                <button
                  type="button"
                  onClick={handleExport}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
                >
                  <Download size={13} aria-hidden="true" />
                  Exportar
                </button>
              </div>
            </div>

            {exportFormat === 'mermaid' && diagramCode ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--foreground)]">Diagrama arquitectónico</h3>
                  <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        const newScale = Math.max(0.1, zoomRef.current / 1.25);
                        zoomRef.current = newScale;
                        setZoomScale(newScale);
                      }}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title="Reducir"
                      aria-label="Reducir zoom"
                    >
                      −
                    </button>
                    <span className="w-10 select-none text-center font-mono text-[10px] font-bold text-[var(--foreground)]">
                      {Math.round(zoomScale * 100)}%
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        const newScale = Math.min(4, zoomRef.current * 1.25);
                        zoomRef.current = newScale;
                        setZoomScale(newScale);
                      }}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title="Ampliar"
                      aria-label="Ampliar zoom"
                    >
                      +
                    </button>
                    <div className="mx-1 h-3 w-px bg-[var(--border)]" />
                    <button
                      type="button"
                      onClick={resetView}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title="Ajustar a la vista"
                    >
                      Ajustar
                    </button>
                    <span
                      className="ml-1 select-none text-[9px] text-[var(--muted-foreground)]"
                      title="Arrastra para mover / Ctrl+rueda para zoom"
                    >
                      Arrastrar · Ctrl+rueda
                    </span>
                  </div>
                </div>
                <div
                  ref={viewportRef}
                  className="rounded-lg border border-[var(--border)]"
                  style={{
                    overflow: 'hidden',
                    height: '560px',
                    position: 'relative',
                    cursor: isDragging ? 'grabbing' : 'grab',
                    userSelect: 'none',
                    background: 'var(--surface)',
                    backgroundImage:
                      'radial-gradient(circle, color-mix(in oklch, var(--border-strong) 45%, transparent) 1px, transparent 1px)',
                    backgroundSize: '20px 20px',
                  }}
                  onMouseDown={handleMouseDown}
                  onMouseMove={handleMouseMove}
                  onMouseUp={handleMouseUp}
                  onMouseLeave={handleMouseUp}
                  onWheel={handleWheel}
                >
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
                    <MermaidRenderer code={localizedDiagram || diagramCode} onRenderComplete={handleDiagramRendered} exportable />
                  </div>
                  {!svgSize && (
                    <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                      <span className="text-xs text-[var(--muted-foreground)]">Renderizando diagrama…</span>
                    </div>
                  )}
                </div>
              </div>
            ) : exportFormat === 'plantuml' && diagramCode ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                <h3 className="mb-3 text-xs font-semibold text-[var(--foreground)]">Código PlantUML</h3>
                <pre className="max-h-60 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--foreground)]">
                  <code>{localizedDiagram || diagramCode}</code>
                </pre>
              </div>
            ) : null}

            {drillStack.length > 0 && selectedNode && (
              <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                <p className="text-xs font-semibold text-[var(--gold)]">
                  Explorando: {resolveNodeLabel(selectedNode, _model)}
                </p>
                {selectedNode.description && (
                  <p className="mt-1 text-xs text-[var(--muted-foreground)]">
                    {typeof selectedNode.description === 'object' && selectedNode.description !== null
                      ? (selectedNode.description as any).summary || ''
                      : String(selectedNode.description)}
                  </p>
                )}
                {selectedNode.metrics && Object.keys(selectedNode.metrics).length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-3">
                    {Object.entries(selectedNode.metrics).map(([key, value]) => (
                      <span key={key} className="text-[10px] text-[var(--muted-foreground)]">
                        {METRIC_LABELS[key] || key}:{' '}
                        <strong className="text-[var(--foreground)]">{String(value)}</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            )}

            <div className="mt-4 space-y-1.5">
              {visibleNodes.length === 0 ? (
                <p className="py-4 text-center text-sm text-[var(--muted-foreground)]">
                  No hay elementos que mostrar en esta vista.
                </p>
              ) : (
                visibleNodes.map((node) => {
                  const label = resolveNodeLabel(node, _model);
                  const color = getNodeColor(node.type);
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => drillInto(node)}
                      className="flex w-full items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2.5 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                      style={{ borderLeft: `3px solid ${color}` }}
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                            {label}
                          </span>
                          <span
                            className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase"
                            style={{
                              background: `color-mix(in oklch, ${color} 18%, transparent)`,
                              color,
                            }}
                          >
                            {TYPE_LABELS[node.type] || node.type}
                          </span>
                          {node.children && node.children.length > 0 && (
                            <span className="text-[9px] text-[var(--muted-foreground)]">
                              {node.children.length} elementos
                            </span>
                          )}
                        </div>
                        {node.description && (
                          <p className="mt-0.5 truncate text-[10px] text-[var(--muted-foreground)]">
                            {typeof node.description === 'object' && node.description !== null
                              ? (node.description as any).summary || ''
                              : String(node.description)}
                          </p>
                        )}
                        {node.technology && (
                          <span className="text-[9px] font-mono text-[var(--faint-foreground)]">
                            {node.technology}
                          </span>
                        )}
                      </div>
                      {node.metrics && Object.keys(node.metrics).length > 0 && (
                        <div className="flex flex-shrink-0 gap-2">
                          {Object.entries(node.metrics)
                            .slice(0, 3)
                            .map(([key, value]) => (
                              <div key={key} className="text-center">
                                <span className="text-[10px] font-bold tabular-nums text-[var(--foreground)]">
                                  {typeof value === 'number' ? Math.round(value as number) : String(value)}
                                </span>
                                <span className="block text-[8px] uppercase text-[var(--muted-foreground)]">
                                  {METRIC_LABELS[key] || key}
                                </span>
                              </div>
                            ))}
                        </div>
                      )}
                      {node.children && node.children.length > 0 && (
                        <span className="text-[10px] text-[var(--muted-foreground)]">›</span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {viewData.edges.length > 0 && (
              <div className="mt-5">
                <h3 className="mb-2 text-xs font-semibold text-[var(--foreground)]">
                  Relaciones ({viewData.edges.length})
                </h3>
                <div className="max-h-40 space-y-1 overflow-y-auto pr-1">
                  {viewData.edges.map((edge, index) => (
                    <div
                      key={`${edge.source}-${edge.target}-${index}`}
                      className="flex flex-wrap items-center gap-2 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-[11px]"
                    >
                      <span className="font-semibold text-[var(--foreground)]">{edge.source}</span>
                      <span style={{ color: edge.type === 'cycle' ? 'var(--coral)' : 'var(--muted-foreground)' }}>
                        {edge.type === 'cycle' ? '⟳' : '→'}
                      </span>
                      <span className="font-semibold text-[var(--foreground)]">{edge.target}</span>
                      {edge.label && (
                        <span className="ml-1 text-[9px] text-[var(--muted-foreground)]">({edge.label})</span>
                      )}
                      {edge.type === 'violation' && (
                        <span className="ml-auto text-[9px] font-bold text-[var(--coral)]">VIOLACIÓN</span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {viewData.properties && Object.keys(viewData.properties).length > 0 && (
              <div className="mt-4 flex flex-wrap gap-2">
                {Object.entries(viewData.properties).map(([key, value]) => (
                  <div
                    key={key}
                    className="rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-[10px]"
                  >
                    <span className="text-[var(--muted-foreground)]">{key}: </span>
                    <strong className="text-[var(--foreground)]">{String(value)}</strong>
                  </div>
                ))}
              </div>
            )}
          </PremiumCard>

          {showExport && exportedCode && (
            <PremiumCard className="overflow-hidden p-0">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border)] px-4 py-2.5">
                <span className="text-xs font-semibold text-[var(--foreground)]">
                  Exportación ({exportFormat === 'mermaid' ? 'Mermaid' : 'PlantUML'})
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowExport(false)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs text-[var(--foreground)]"
                  >
                    <X size={12} aria-hidden="true" />
                    Cerrar
                  </button>
                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--gold)] px-2.5 py-1 text-xs font-semibold text-[#07110f]"
                  >
                    <Copy size={12} aria-hidden="true" />
                    Copiar
                  </button>
                </div>
              </div>
              {exportFormat === 'mermaid' && (
                <div className="border-b border-[var(--border)] p-4">
                  <MermaidRenderer code={localizedExport || exportedCode} />
                </div>
              )}
              <pre className="max-h-64 overflow-x-auto p-4 font-mono text-xs text-[var(--foreground)]">
                <code>{localizedExport || exportedCode}</code>
              </pre>
            </PremiumCard>
          )}
        </>
      )}
    </div>
  );
}
