import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '@/lib/api';
import { MermaidRenderer } from '../ui/MermaidRenderer';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { ChevronLeft, Copy, Download, Map, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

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

const VIEW_ORDER = [
  'landscape',
  'system',
  'container',
  'component',
  'dependency',
  'context',
  'flow',
  'uml-class',
  'uml-sequence',
  'uml-package',
];

const UML_VIEW_TITLES: Record<string, { title: string; description: string }> = {
  'uml-class': {
    title: 'UML · Clases',
    description: 'Diagrama de clases UML con estereotipos, métodos y dependencias reales.',
  },
  'uml-sequence': {
    title: 'UML · Secuencia',
    description: 'Flujo de llamadas Controller → Service → Repository extraído del modelo.',
  },
  'uml-package': {
    title: 'UML · Paquetes',
    description: 'Agrupación por paquetes y dependencias entre módulos.',
  },
};

function isUmlView(viewType: string): boolean {
  return viewType.startsWith('uml-');
}

const VIEW_TITLE_KEYS: Record<string, string> = {
  landscape: 'architectureExplorerView.viewTitles.landscape',
  system: 'architectureExplorerView.viewTitles.system',
  container: 'architectureExplorerView.viewTitles.container',
  component: 'architectureExplorerView.viewTitles.component',
  dependency: 'architectureExplorerView.viewTitles.dependency',
  context: 'architectureExplorerView.viewTitles.context',
  flow: 'architectureExplorerView.viewTitles.flow',
};

const TYPE_LABEL_KEYS: Record<string, string> = {
  system: 'architectureExplorerView.typeLabels.system',
  subsystem: 'architectureExplorerView.typeLabels.subsystem',
  container: 'architectureExplorerView.typeLabels.container',
  layer: 'architectureExplorerView.typeLabels.layer',
  bounded_context: 'architectureExplorerView.typeLabels.bounded_context',
  external: 'architectureExplorerView.typeLabels.external',
  component: 'architectureExplorerView.typeLabels.component',
  controller: 'architectureExplorerView.typeLabels.controller',
  service: 'architectureExplorerView.typeLabels.service',
  repository: 'architectureExplorerView.typeLabels.repository',
  dto: 'architectureExplorerView.typeLabels.dto',
  api_endpoint: 'architectureExplorerView.typeLabels.api_endpoint',
  database: 'architectureExplorerView.typeLabels.database',
  participant: 'architectureExplorerView.typeLabels.participant',
  flow: 'architectureExplorerView.typeLabels.flow',
  entity: 'architectureExplorerView.typeLabels.entity',
  method: 'architectureExplorerView.typeLabels.method',
  internal_system: 'architectureExplorerView.typeLabels.internal_system',
  default: 'architectureExplorerView.typeLabels.default',
};

const METRIC_LABEL_KEYS: Record<string, string> = {
  complexity: 'architectureExplorerView.metricLabels.complexity',
  coupling: 'architectureExplorerView.metricLabels.coupling',
  loc: 'architectureExplorerView.metricLabels.loc',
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

type Translator = ReturnType<typeof useTranslation>['t'];

function projectNameOf(model: any, fallback: string): string {
  return (
    model?.metadata?.project_name ||
    model?.project_name ||
    model?.summary?.project_name ||
    fallback
  );
}

function buildLocalViewData(viewType: string, model: any, t: Translator): ArchitectureViewData {
  const groups: Array<[string, string, string]> = [
    ['controllers', 'controller', t.get('architectureExplorerView.technologies.controllers')],
    ['services', 'service', t.get('architectureExplorerView.technologies.services')],
    ['repositories', 'repository', t.get('architectureExplorerView.technologies.repositories')],
    ['dtos', 'dto', t.get('architectureExplorerView.technologies.dtos')],
  ];
  const nodes: ViewNode[] = [
    {
      id: 'project',
      label: projectNameOf(model, t.get('architectureExplorerView.projectFallback')),
      type: 'system',
      description: t.get('architectureExplorerView.rootSystem'),
      technology: '',
      tags: [],
      children: [],
      properties: {},
      metrics: {},
    },
  ];
  const byName = new globalThis.Map<string, string>();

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
          edges.push({
            source,
            target,
            label: t.get('architectureExplorerView.uses'),
            type: 'dependency',
            technology: '',
          });
        }
      }
    }
  }

  return {
    type: viewType,
    title:
      UML_VIEW_TITLES[viewType]?.title ||
      (VIEW_TITLE_KEYS[viewType] ? t.get(VIEW_TITLE_KEYS[viewType]!) : viewType),
    description:
      UML_VIEW_TITLES[viewType]?.description ||
      (inStaticMode()
        ? t.get('architectureExplorerView.staticAnalysisGenerated')
        : t.get('architectureExplorerView.localAnalysisGenerated')),
    nodes,
    edges,
    layout: 'hierarchical',
    properties: {},
  };
}

function safeLabel(value: unknown): string {
  return String(value ?? '').replace(/["\n\r]/g, ' ').replace(/\s+/g, ' ').trim();
}

function buildLocalDiagram(
  viewType: string,
  model: any,
  format: 'mermaid' | 'plantuml',
  t: Translator,
): string {
  const view = buildLocalViewData(viewType, model, t);
  const projectLabel = safeLabel(projectNameOf(model, t.get('architectureExplorerView.projectFallback')));
  const controllers = entityList(model, 'controllers');
  const services = entityList(model, 'services');
  const repositories = entityList(model, 'repositories');
  const dtos = entityList(model, 'dtos');
  const calls: Array<{ from?: string; to?: string }> = Array.isArray(model?.relations?.calls)
    ? model.relations.calls
    : [];

  if (format === 'plantuml') {
    const lines = ['@startuml', `title ${safeLabel(view.title)}`];
    view.nodes.forEach((node) =>
      lines.push(`node "${safeLabel(node.label)}" as ${node.id.replace(/[^a-zA-Z0-9_]/g, '_')}`),
    );
    view.edges.forEach((edge) => {
      const source = edge.source.replace(/[^a-zA-Z0-9_]/g, '_');
      const target = edge.target.replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`${source} --> ${target}`);
    });
    lines.push('@enduml');
    return lines.join('\n');
  }

  // UML Class Diagram
  if (viewType === 'uml-class') {
    const lines = ['classDiagram'];
    const all = [
      ...controllers.slice(0, 6).map((e) => ({ e, stereo: 'Controller' })),
      ...services.slice(0, 8).map((e) => ({ e, stereo: 'Service' })),
      ...repositories.slice(0, 6).map((e) => ({ e, stereo: 'Repository' })),
      ...dtos.slice(0, 4).map((e) => ({ e, stereo: 'DTO' })),
    ];
    const included = new Set(all.map(({ e }) => String(e.name || '').replace(/[^a-zA-Z0-9_]/g, '_')));
    for (const { e, stereo } of all) {
      const clsId = String(e.name || 'Class').replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  class ${clsId} {`);
      lines.push(`    <<${stereo}>>`);
      const methods = Array.isArray(e.methods) ? e.methods.slice(0, 5) : [];
      for (const m of methods) {
        const mName = typeof m === 'string' ? m : m?.name || 'method';
        lines.push(`    +${safeLabel(mName)}()`);
      }
      lines.push('  }');
    }
    for (const { e } of all) {
      const src = String(e.name || '').replace(/[^a-zA-Z0-9_]/g, '_');
      const deps: string[] = Array.isArray(e.dependencies) ? e.dependencies : [];
      for (const dep of deps) {
        const dst = String(dep).replace(/[^a-zA-Z0-9_]/g, '_');
        if (included.has(dst) && src !== dst) {
          lines.push(`  ${src} --> ${dst}`);
        }
      }
    }
    return lines.join('\n');
  }

  // UML Sequence Diagram
  if (viewType === 'uml-sequence') {
    const lines = ['sequenceDiagram', '  actor Client as Cliente HTTP'];
    const seqEdges: Array<[string, string]> = [];
    if (calls.length > 0) {
      for (const rel of calls.slice(0, 12)) {
        if (rel.from && rel.to && rel.from !== rel.to) {
          seqEdges.push([String(rel.from), String(rel.to)]);
        }
      }
    } else {
      for (const ctrl of controllers.slice(0, 3)) {
        const cName = String(ctrl.name);
        for (const dep of (Array.isArray(ctrl.dependencies) ? ctrl.dependencies : []).slice(0, 2)) {
          seqEdges.push([cName, String(dep)]);
        }
      }
      for (const svc of services.slice(0, 4)) {
        const sName = String(svc.name);
        for (const dep of (Array.isArray(svc.dependencies) ? svc.dependencies : []).slice(0, 2)) {
          seqEdges.push([sName, String(dep)]);
        }
      }
    }
    if (controllers[0]?.name) {
      const firstCtrl = String(controllers[0].name).replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  Client->>+${firstCtrl}: HTTP Request`);
    }
    for (const [from, to] of seqEdges) {
      const fId = from.replace(/[^a-zA-Z0-9_]/g, '_');
      const tId = to.replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  ${fId}->>+${tId}: call()`);
      lines.push(`  ${tId}-->>-${fId}: response`);
    }
    if (controllers[0]?.name) {
      const firstCtrl = String(controllers[0].name).replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  ${firstCtrl}-->>-Client: HTTP 200`);
    }
    return lines.join('\n');
  }

  // UML Package Diagram
  if (viewType === 'uml-package') {
    const lines = ['flowchart LR'];
    const byPkg = new globalThis.Map<string, any[]>();
    for (const ent of [...controllers, ...services, ...repositories, ...dtos]) {
      const pkg = String(ent.package || 'default');
      if (!byPkg.has(pkg)) byPkg.set(pkg, []);
      byPkg.get(pkg)!.push(ent);
    }
    let idx = 0;
    const entToNode = new globalThis.Map<string, string>();
    for (const [pkg, items] of Array.from(byPkg.entries()).slice(0, 6)) {
      idx += 1;
      lines.push(`  subgraph pkg_${idx}["${safeLabel(pkg)}"]`);
      for (const item of items.slice(0, 5)) {
        const nid = `p_${String(item.name).replace(/[^a-zA-Z0-9_]/g, '_')}`;
        entToNode.set(String(item.name), nid);
        lines.push(`    ${nid}["${safeLabel(item.name)}"]`);
      }
      lines.push('  end');
    }
    for (const ent of [...controllers, ...services, ...repositories]) {
      const src = entToNode.get(String(ent.name));
      if (!src) continue;
      for (const dep of Array.isArray(ent.dependencies) ? ent.dependencies : []) {
        const dst = entToNode.get(String(dep));
        if (dst && src !== dst) lines.push(`  ${src} --> ${dst}`);
      }
    }
    return lines.join('\n');
  }

  // C4 Level 1 — System Context / Landscape
  if (viewType === 'landscape' || viewType === 'system' || viewType === 'context') {
    return [
      'flowchart LR',
      '  actor_client(["Cliente Web / API"])',
      `  sys_core["${projectLabel}\\n(${controllers.length} APIs · ${services.length} Servicios)"]`,
      `  ext_db[("Persistencia / Repositorios\\n(${repositories.length})")]`,
      '  actor_client -->|"HTTP / REST"| sys_core',
      '  sys_core -->|"SQL / JPA"| ext_db',
    ].join('\n');
  }

  // C4 Level 2 — Containers (Grouped Layers)
  if (viewType === 'container') {
    return [
      'flowchart TD',
      `  subgraph sys["${projectLabel} · Contenedores"]`,
      `    c_api["Capa API / Controllers (${controllers.length})"]`,
      `    c_svc["Capa de Negocio / Services (${services.length})"]`,
      `    c_repo["Capa de Datos / Repositories (${repositories.length})"]`,
      `    c_dto["Modelos / DTOs (${dtos.length})"]`,
      '    c_api --> c_svc',
      '    c_svc --> c_repo',
      '    c_api -.-> c_dto',
      '    c_svc -.-> c_dto',
      '  end',
    ].join('\n');
  }

  // C4 Level 3/4 — Components, Dependencies & Flow
  const lines = [
    viewType === 'flow' ? 'flowchart LR' : 'flowchart TD',
    `  root["${projectLabel}"]`,
  ];
  view.nodes
    .filter((node) => node.id !== 'project')
    .slice(0, 24)
    .forEach((node) => {
      const nid = node.id.replace(/[^a-zA-Z0-9_]/g, '_');
      lines.push(`  ${nid}["${safeLabel(node.label)}"]`);
      if (view.edges.length === 0) {
        lines.push(`  root --> ${nid}`);
      }
    });
  view.edges.slice(0, 40).forEach((edge) => {
    const source = edge.source.replace(/[^a-zA-Z0-9_]/g, '_');
    const target = edge.target.replace(/[^a-zA-Z0-9_]/g, '_');
    lines.push(`  ${source} --> ${target}`);
  });
  return lines.join('\n');
}

function localizeDiagram(code: string, projectName: string, t: Translator): string {
  const replacements: Array<[RegExp, string]> = [
    [/Controllers \(API Layer\)/g, t.get('architectureExplorerView.diagram.controllers')],
    [/Services \(Business Logic\)/g, t.get('architectureExplorerView.diagram.services')],
    [/Repositories \(Data Access\)/g, t.get('architectureExplorerView.diagram.repositories')],
    [/DTOs \/ Models/g, t.get('architectureExplorerView.diagram.dtos')],
    [/contains (\d+)/g, t.get('architectureExplorerView.diagram.contains')],
    [/uses/g, t.get('architectureExplorerView.uses')],
  ];
  let result = code.replace(/(\[\s*"?)Unknown("\s*\])/g, `$1${projectName}$2`);
  for (const [pattern, replacement] of replacements) {
    result = result.replace(pattern, replacement);
  }
  return result;
}

function resolveNodeLabel(node: ViewNode, model: any, t: Translator): string {
  const label = safeLabel(node.label);
  if (node.id === 'project' || node.type === 'system') {
    const candidate = label.toLowerCase();
    if (!candidate || candidate === 'unknown' || candidate === 'project' || candidate === 'root') {
      return projectNameOf(model, t.get('architectureExplorerView.projectFallback'));
    }
  }
  return label;
}

export function ArchitectureExplorerView({ model: _model }: { model: AnalysisModel }) {
  const { t } = useTranslation();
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
        VIEW_ORDER.map((viewType) => ({
          type: viewType,
          title:
            UML_VIEW_TITLES[viewType]?.title ||
            (VIEW_TITLE_KEYS[viewType] ? t.get(VIEW_TITLE_KEYS[viewType]!) : viewType),
          description:
            UML_VIEW_TITLES[viewType]?.description || t.get('architectureExplorerView.staticGenerated'),
        })),
      );
      setActiveView('landscape');
      return;
    }
    api
      .listArchitectureViews(projectId)
      .then((res) => {
        const umlViews: ViewInfo[] = Object.entries(UML_VIEW_TITLES).map(([type, meta]) => ({
          type,
          title: meta.title,
          description: meta.description,
        }));
        const combined = [
          ...res.views,
          ...umlViews.filter((u) => !res.views.some((v) => v.type === u.type)),
        ];
        const sorted = combined.sort(
          (a, b) => VIEW_ORDER.indexOf(a.type) - VIEW_ORDER.indexOf(b.type),
        );
        setViews(sorted);
        if (sorted.length > 0 && sorted[0]) setActiveView(sorted[0].type);
      })
      .catch(() => {
        setViews(
          VIEW_ORDER.map((viewType) => ({
            type: viewType,
            title:
              UML_VIEW_TITLES[viewType]?.title ||
              (VIEW_TITLE_KEYS[viewType] ? t.get(VIEW_TITLE_KEYS[viewType]!) : viewType),
            description: UML_VIEW_TITLES[viewType]?.description || '',
          })),
        );
      });
  }, [projectId, t]);

  const loadView = useCallback(
    async (viewType: string) => {
      setLoading(true);
      setError(null);
      setSelectedNode(null);
      setExportedCode(null);
      setShowExport(false);
      setDrillStack([]);
      setDiagramCode(null);
      if (inStaticMode() || isUmlView(viewType)) {
        setViewData(buildLocalViewData(viewType, _model, t));
        setLoading(false);
        return;
      }
      try {
        const data = await api.getArchitectureView(projectId, viewType);
        setViewData(data);
      } catch (err: any) {
        if (_model && _model.entities) {
          setViewData(buildLocalViewData(viewType, _model, t));
        } else {
          setError(err.message || t.get('architectureExplorerView.errorLoad'));
          setViewData(null);
        }
      } finally {
        setLoading(false);
      }
    },
    [projectId, _model, t],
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
      if (inStaticMode() || isUmlView(activeView) || activeView === 'landscape' || activeView === 'container') {
        setDiagramCode(buildLocalDiagram(activeView, _model, exportFormat, t));
        return;
      }
      api
        .exportArchitectureView(projectId, activeView, exportFormat)
        .then(setDiagramCode)
        .catch(() => setDiagramCode(buildLocalDiagram(activeView, _model, exportFormat, t)));
    }
  }, [activeView, exportFormat, projectId, _model, t]);

  const handleExport = async () => {
    if (!activeView) return;
    if (inStaticMode()) {
      setExportedCode(buildLocalDiagram(activeView, _model, exportFormat, t));
      setShowExport(true);
      return;
    }
    try {
      const code = await api.exportArchitectureView(projectId, activeView, exportFormat);
      setExportedCode(code);
      setShowExport(true);
    } catch (err: any) {
      setError(err.message || t.get('architectureExplorerView.errorExport'));
    }
  };

  useEffect(() => {
    if (showExport && activeView) {
      api
        .exportArchitectureView(projectId, activeView, exportFormat)
        .then(setExportedCode)
        .catch((err) => setError(err.message || t.get('architectureExplorerView.errorExport')));
    }
  }, [exportFormat, showExport, activeView, projectId, t]);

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
  const activeTitle = VIEW_TITLE_KEYS[activeView]
    ? t.get(VIEW_TITLE_KEYS[activeView]!)
    : viewData?.title || activeView;
  const localizedDiagram = useMemo(
    () =>
      diagramCode
        ? localizeDiagram(
            diagramCode,
            projectNameOf(_model, t.get('architectureExplorerView.projectFallback')),
            t,
          )
        : null,
    [diagramCode, _model, t],
  );
  const localizedExport = useMemo(
    () =>
      exportedCode
        ? localizeDiagram(
            exportedCode,
            projectNameOf(_model, t.get('architectureExplorerView.projectFallback')),
            t,
          )
        : null,
    [exportedCode, _model, t],
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('architectureExplorerView.eyebrow')}
        title={t.get('architectureExplorerView.title')}
        description={t.get('architectureExplorerView.description')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {projectNameOf(_model, t.get('architectureExplorerView.projectFallback'))} ·{' '}
            {t.replace(t.get('architectureExplorerView.metaViews'), { count: views.length })}
          </span>
        }
        actions={<StatusPill tone="teal">{t.get('architectureExplorerView.badge')}</StatusPill>}
      />

      <div
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1"
        role="tablist"
        aria-label={t.get('architectureExplorerView.tabsAria')}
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
            {VIEW_TITLE_KEYS[view.type] ? t.get(VIEW_TITLE_KEYS[view.type]!) : view.title}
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
          <p className="text-sm text-[var(--muted-foreground)]">
            {t.get('architectureExplorerView.loading')}
          </p>
        </PremiumCard>
      )}

      {!loading && !viewData && !error && (
        <EmptyState
          title={t.get('architectureExplorerView.emptyTitle')}
          description={t.get('architectureExplorerView.emptyDescription')}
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
                  {viewData.description || t.get('architectureExplorerView.fallbackDescription')}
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
                    {t.get('architectureExplorerView.back')}
                  </button>
                )}
                <select
                  aria-label={t.get('architectureExplorerView.exportFormatAria')}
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
                  {t.get('architectureExplorerView.export')}
                </button>
              </div>
            </div>

            {exportFormat === 'mermaid' && diagramCode ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-xs font-semibold text-[var(--foreground)]">
                    {t.get('architectureExplorerView.diagramTitle')}
                  </h3>
                  <div className="flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] p-1">
                    <button
                      type="button"
                      onClick={() => {
                        const newScale = Math.max(0.1, zoomRef.current / 1.25);
                        zoomRef.current = newScale;
                        setZoomScale(newScale);
                      }}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title={t.get('architectureExplorerView.zoomOut')}
                      aria-label={t.get('architectureExplorerView.zoomOutAria')}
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
                      title={t.get('architectureExplorerView.zoomIn')}
                      aria-label={t.get('architectureExplorerView.zoomInAria')}
                    >
                      +
                    </button>
                    <div className="mx-1 h-3 w-px bg-[var(--border)]" />
                    <button
                      type="button"
                      onClick={resetView}
                      className="rounded px-2 py-0.5 text-[10px] font-bold text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                      title={t.get('architectureExplorerView.fit')}
                    >
                      {t.get('architectureExplorerView.fit')}
                    </button>
                    <span
                      className="ml-1 select-none text-[9px] text-[var(--muted-foreground)]"
                      title={t.get('architectureExplorerView.dragHintTitle')}
                    >
                      {t.get('architectureExplorerView.dragHint')}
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
                      <span className="text-xs text-[var(--muted-foreground)]">
                        {t.get('architectureExplorerView.rendering')}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ) : exportFormat === 'plantuml' && diagramCode ? (
              <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4">
                <h3 className="mb-3 text-xs font-semibold text-[var(--foreground)]">
                  {t.get('architectureExplorerView.plantumlTitle')}
                </h3>
                <pre className="max-h-60 overflow-x-auto rounded-lg border border-[var(--border)] bg-[var(--surface)] p-4 font-mono text-xs text-[var(--foreground)]">
                  <code>{localizedDiagram || diagramCode}</code>
                </pre>
              </div>
            ) : null}

            {drillStack.length > 0 && selectedNode && (
              <div className="mt-4 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3">
                <p className="text-xs font-semibold text-[var(--gold)]">
                  {t.replace(t.get('architectureExplorerView.exploring'), {
                    name: resolveNodeLabel(selectedNode, _model, t),
                  })}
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
                        {METRIC_LABEL_KEYS[key] ? t.get(METRIC_LABEL_KEYS[key]!) : key}:{' '}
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
                  {t.get('architectureExplorerView.noElements')}
                </p>
              ) : (
                visibleNodes.map((node) => {
                  const label = resolveNodeLabel(node, _model, t);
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
                            {TYPE_LABEL_KEYS[node.type] ? t.get(TYPE_LABEL_KEYS[node.type]!) : node.type}
                          </span>
                          {node.children && node.children.length > 0 && (
                            <span className="text-[9px] text-[var(--muted-foreground)]">
                              {t.replace(
                                t.get(
                                  node.children.length === 1
                                    ? 'architectureExplorerView.childrenCountSingular'
                                    : 'architectureExplorerView.childrenCount',
                                ),
                                { count: node.children.length },
                              )}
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
                                  {METRIC_LABEL_KEYS[key] ? t.get(METRIC_LABEL_KEYS[key]!) : key}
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
                  {t.replace(t.get('architectureExplorerView.relations'), {
                    count: viewData.edges.length,
                  })}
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
                        <span className="ml-auto text-[9px] font-bold text-[var(--coral)]">
                          {t.get('architectureExplorerView.violation')}
                        </span>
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
                  {t.replace(t.get('architectureExplorerView.exportTitle'), {
                    format: exportFormat === 'mermaid' ? 'Mermaid' : 'PlantUML',
                  })}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowExport(false)}
                    className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1 text-xs text-[var(--foreground)]"
                  >
                    <X size={12} aria-hidden="true" />
                    {t.get('architectureExplorerView.close')}
                  </button>
                  <button
                    type="button"
                    onClick={copyToClipboard}
                    className="inline-flex items-center gap-1 rounded-lg bg-[var(--gold)] px-2.5 py-1 text-xs font-semibold text-[#07110f]"
                  >
                    <Copy size={12} aria-hidden="true" />
                    {t.get('architectureExplorerView.copy')}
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
