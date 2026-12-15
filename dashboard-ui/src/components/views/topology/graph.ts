/**
 * Pure graph builders for TopologyView (FE-05 split).
 *
 * Extracted verbatim: node/edge construction for the system, layers and
 * components views plus the blast-radius BFS. ReactFlow rendering and
 * selection state stay in TopologyView.
 */
import type { Edge } from 'reactflow';
import {
  Globe,
  Server,
  Lock,
  Database,
  Radio,
  HardDrive,
} from 'lucide-react';
import type { AnalysisModel, Entity } from '@/types';

interface RawRelation {
  from?: string;
  to?: string;
}

export interface TopologyNode {
  id: string;
  label: string;
  techKey: string;
  icon: typeof Globe;
  accent: string;
  description?: string;
  loc: number;
  methodCount: number;
  dependencies: string[];
}

export const ACCENT_COLORS: Record<string, string> = {
  violet: 'var(--violet)',
  sky: 'var(--sky)',
  teal: 'var(--teal)',
  emerald: 'var(--emerald)',
  amber: 'var(--amber)',
  coral: 'var(--coral)',
};

export const ICON_MAP: Record<string, typeof Globe> = {
  Globe, Server, Lock, Database, Radio, HardDrive,
};

/**
 * Resolve a dependency reference to a graph node id.
 *
 * Entity dependencies arrive as FQCNs (`com.acme.orders.OrderService`)
 * while node ids use simple names. We only link when the simple-name
 * tail matches exactly one node — never guessing between duplicates.
 */
export function resolveNodeId(
  dep: string,
  nodes: TopologyNode[],
  prefix: string,
): string | null {
  const direct = `${prefix}_${dep}`.replace(/[^a-zA-Z0-9_]/g, '_');
  if (nodes.some((n) => n.id === direct)) return direct;
  const tail = String(dep).split('.').pop() || dep;
  const tailId = `${prefix}_${tail}`.replace(/[^a-zA-Z0-9_]/g, '_');
  const matches = nodes.filter((n) => n.id === tailId);
  return matches.length === 1 ? tailId : null;
}

/** Add edges from model.relations (internal calls), not Java imports. */
export function addInternalRelations(
  relations: { calls?: RawRelation[]; dependencies?: RawRelation[] } | undefined,
  nodes: TopologyNode[],
  edges: Edge[],
  prefix: string,
  edgePrefix: string,
) {
  const add = (rels: RawRelation[] | undefined) => {
    (rels || []).forEach((rel, i: number) => {
      const srcId = `${prefix}_${rel.from || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      const tgtId = `${prefix}_${rel.to || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      if (nodes.some(n => n.id === srcId) && nodes.some(n => n.id === tgtId) && srcId !== tgtId) {
        const id = `${edgePrefix}-${i}-${srcId}-${tgtId}`;
        if (!edges.some(e => e.id === id)) {
          edges.push({ id, source: srcId, target: tgtId, type: 'smoothstep' });
        }
      }
    });
  };
  add(relations?.calls);
  add(relations?.dependencies);
}

function modelRelations(model: AnalysisModel | null | undefined): { calls?: RawRelation[]; dependencies?: RawRelation[] } | undefined {
  return (model as unknown as { relations?: { calls?: RawRelation[]; dependencies?: RawRelation[] } } | null | undefined)
    ?.relations;
}

function modelEntities(model: AnalysisModel | null | undefined): Record<string, Entity[]> {
  return (model?.entities ?? {}) as Record<string, Entity[]>;
}

function methodCountOf(item: Entity): number {
  return Array.isArray(item.methods) ? item.methods.length : (parseInt(String(item.methods ?? 0)) || 0);
}

export function buildSystemNodes(model: AnalysisModel | null | undefined) {
  const entities = modelEntities(model);
  const types = [
    { key: 'controllers', accent: 'violet', icon: 'Server', techKey: 'controller' },
    { key: 'services', accent: 'sky', icon: 'Lock', techKey: 'service' },
    { key: 'repositories', accent: 'emerald', icon: 'Database', techKey: 'repository' },
    { key: 'dtos', accent: 'amber', icon: 'HardDrive', techKey: 'dto' },
    { key: 'events', accent: 'teal', icon: 'Radio', techKey: 'event' },
    { key: 'configs', accent: 'teal', icon: 'HardDrive', techKey: 'config' },
    { key: 'mappers', accent: 'violet', icon: 'Server', techKey: 'mapper' },
  ];
  const nodes: TopologyNode[] = [];
  const positions: Record<string, { x: number; y: number }> = {};
  const edges: Edge[] = [];
  let col = 0;
  types.forEach((t) => {
    const items = entities[t.key] || [];
    if (items.length === 0) return;
    items.slice(0, 10).forEach((item: Entity, i: number) => {
      const id = `sys_${item.name || `${t.key}_${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      nodes.push({
        id, label: item.name || id, techKey: t.techKey,
        icon: ICON_MAP[t.icon] || Server, accent: t.accent,
        description: item.package || undefined,
        loc: item.LOC || 0,
        methodCount: methodCountOf(item),
        dependencies: item.dependencies || [],
      });
      positions[id] = { x: 50 + col * 340, y: 50 + i * 130 };
    });
    col++;
  });
  types.forEach((t) => {
    const items = entities[t.key] || [];
    items.slice(0, 10).forEach((item: Entity) => {
      const srcId = `sys_${item.name || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      (item.dependencies || []).forEach((dep: string) => {
        const depId = resolveNodeId(dep, nodes, 'sys');
        if (depId && depId !== srcId) {
          const id = `se-${srcId}-${depId}`;
          if (!edges.some((e) => e.id === id)) {
            edges.push({ id, source: srcId, target: depId, type: 'smoothstep' });
          }
        }
      });
    });
  });
  addInternalRelations(modelRelations(model), nodes, edges, 'sys', 'se');
  return { nodes, positions, edges };
}

export function buildLayerNodes(model: AnalysisModel | null | undefined) {
  const entities = modelEntities(model);
  const types = [
    { key: 'controllers', accent: 'violet', icon: 'Server', techKey: 'controller' },
    { key: 'services', accent: 'sky', icon: 'Lock', techKey: 'service' },
    { key: 'repositories', accent: 'emerald', icon: 'Database', techKey: 'repository' },
    { key: 'dtos', accent: 'amber', icon: 'HardDrive', techKey: 'dto' },
  ];
  const nodes: TopologyNode[] = [];
  const positions: Record<string, { x: number; y: number }> = {};
  const edges: Edge[] = [];

  types.forEach((t, colIdx) => {
    const items = entities[t.key] || [];
    items.slice(0, 8).forEach((item: Entity, i: number) => {
      const id = `layer_${item.name || `${t.key}_${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      nodes.push({
        id, label: item.name || id, techKey: t.techKey,
        icon: ICON_MAP[t.icon] || Server, accent: t.accent,
        description: item.package || undefined,
        loc: item.LOC || 0,
        methodCount: methodCountOf(item),
        dependencies: item.dependencies || [],
      });
      positions[id] = { x: 50 + colIdx * 340, y: 50 + i * 130 };
    });
  });

  types.forEach((t) => {
    const items = entities[t.key] || [];
    items.slice(0, 8).forEach((item: Entity) => {
      const srcId = `layer_${item.name || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      (item.dependencies || []).forEach((dep: string) => {
        const depId = resolveNodeId(dep, nodes, 'layer');
        if (depId && depId !== srcId) {
          const id = `e-${srcId}-${depId}`;
          if (!edges.some((e) => e.id === id)) {
            edges.push({ id, source: srcId, target: depId, type: 'smoothstep' });
          }
        }
      });
    });
  });
  addInternalRelations(modelRelations(model), nodes, edges, 'layer', 'le');
  return { nodes, positions, edges };
}

export function buildComponentNodes(model: AnalysisModel | null | undefined) {
  const entities = modelEntities(model);
  const allItems: Array<Entity & { _kind: string }> = [];
  Object.entries(entities).forEach(([kind, items]) => {
    (items || []).slice(0, 30).forEach((item: Entity) => {
      allItems.push({ ...item, _kind: kind });
    });
  });
  const nodes: TopologyNode[] = [];
  const positions: Record<string, { x: number; y: number }> = {};
  const edges: Edge[] = [];
  const accentMap: Record<string, string> = {
    controllers: 'violet', services: 'sky', repositories: 'emerald',
    dtos: 'amber', events: 'teal', configs: 'teal', mappers: 'violet',
  };
  const techKeyMap: Record<string, string> = {
    controllers: 'controller', services: 'service', repositories: 'repository',
    dtos: 'dto', events: 'event', configs: 'config', mappers: 'mapper',
  };
  allItems.forEach((item, i) => {
    const id = `comp_${item.name || `e${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
    const kind = item._kind || 'services';
    const iconKey = kind === 'controllers' ? 'Server' : kind === 'services' ? 'Lock' : kind === 'repositories' ? 'Database' : 'HardDrive';
    nodes.push({
      id, label: item.name || id, techKey: techKeyMap[kind] || 'component',
      icon: ICON_MAP[iconKey] || Server, accent: accentMap[kind] || 'sky',
      description: item.package || undefined,
      loc: item.LOC || 0,
      methodCount: methodCountOf(item),
      dependencies: item.dependencies || [],
    });
    positions[id] = { x: 50 + (i % 5) * 320, y: 50 + Math.floor(i / 5) * 180 };
  });
  (modelRelations(model)?.calls || []).slice(0, 50).forEach((rel, i: number) => {
    const srcId = `comp_${rel.from || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
    const tgtId = `comp_${rel.to || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
    if (nodes.some(n => n.id === srcId) && nodes.some(n => n.id === tgtId)) {
      edges.push({ id: `cr-${i}`, source: srcId, target: tgtId, type: 'smoothstep', animated: true });
    }
  });
  return { nodes, positions, edges };
}

export function computeBlastRadius(rootId: string | null, edges: Edge[]): Map<string, number> {
  const hops = new Map<string, number>();
  if (!rootId) return hops;
  hops.set(rootId, 0);
  const queue: string[] = [rootId];
  while (queue.length > 0) {
    const current = queue.shift()!;
    const depth = hops.get(current) ?? 0;
    for (const edge of edges) {
      if (edge.target === current && !hops.has(edge.source)) {
        hops.set(edge.source, depth + 1);
        queue.push(edge.source);
      }
    }
  }
  return hops;
}
