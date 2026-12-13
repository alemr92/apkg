import type { useTranslation } from '@/hooks/useTranslation';
import type { AnalysisModel, Entity } from '@/types';

export type Translator = ReturnType<typeof useTranslation>['t'];

export interface ViewInfo {
  type: string;
  title: string;
  description: string;
}

export interface ViewNode {
  id: string;
  label: string;
  type: string;
  description: string;
  technology: string;
  tags: string[];
  children: ViewNode[];
  properties: Record<string, unknown>;
  metrics: Record<string, unknown>;
}

interface ExplorerEntity extends Entity {
  lines_of_code?: number;
  coupling?: number;
}

export interface ViewEdge {
  source: string;
  target: string;
  label: string;
  type: string;
  technology: string;
}

export interface ArchitectureViewData {
  type: string;
  title: string;
  description: string;
  nodes: ViewNode[];
  edges: ViewEdge[];
  layout: string;
  properties: Record<string, unknown>;
}

export const VIEW_ORDER = [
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

export const UML_VIEW_TITLES: Record<string, { title: string; description: string }> = {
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

export function isUmlView(viewType: string): boolean {
  return viewType.startsWith('uml-');
}

export const VIEW_TITLE_KEYS: Record<string, string> = {
  landscape: 'architectureExplorerView.viewTitles.landscape',
  system: 'architectureExplorerView.viewTitles.system',
  container: 'architectureExplorerView.viewTitles.container',
  component: 'architectureExplorerView.viewTitles.component',
  dependency: 'architectureExplorerView.viewTitles.dependency',
  context: 'architectureExplorerView.viewTitles.context',
  flow: 'architectureExplorerView.viewTitles.flow',
};

export const TYPE_LABEL_KEYS: Record<string, string> = {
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

export const METRIC_LABEL_KEYS: Record<string, string> = {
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

export function inStaticMode(): boolean {
  try {
    return sessionStorage.getItem('isStaticMode') === 'true';
  } catch {
    return false;
  }
}

export function entityList(model: AnalysisModel | null | undefined, key: string): ExplorerEntity[] {
  const value = (model?.entities as unknown as Record<string, unknown> | undefined)?.[key];
  return Array.isArray(value) ? (value as ExplorerEntity[]) : [];
}



export function projectNameOf(model: AnalysisModel | null | undefined, fallback: string): string {
  const summary = model?.summary as { project_name?: string } | undefined;
  return (
    model?.metadata?.project_name ||
    model?.project_name ||
    summary?.project_name ||
    fallback
  );
}

export function buildLocalViewData(viewType: string, model: AnalysisModel | null | undefined, t: Translator): ArchitectureViewData {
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


export function getNodeColor(type: string): string {
  return TYPE_COLORS[type] || TYPE_COLORS.default;
}

export function safeLabel(value: unknown): string {
  return String(value ?? '').replace(/["\n\r]/g, ' ').replace(/\s+/g, ' ').trim();
}

export function resolveNodeLabel(node: ViewNode, model: AnalysisModel | null | undefined, t: Translator): string {
  const label = safeLabel(node.label);
  if (node.id === 'project' || node.type === 'system') {
    const candidate = label.toLowerCase();
    if (!candidate || candidate === 'unknown' || candidate === 'project' || candidate === 'root') {
      return projectNameOf(model, t.get('architectureExplorerView.projectFallback'));
    }
  }
  return label;
}

