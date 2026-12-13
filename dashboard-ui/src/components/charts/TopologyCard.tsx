import { useMemo, useState } from 'react';
import ReactFlow, {
  Controls,
  Background,
  BackgroundVariant,
  MarkerType,
  Handle,
  Position,
  type NodeProps,
  type Edge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { Globe, Server, Lock, Database, Radio, HardDrive, X, ShieldCheck, Network } from 'lucide-react';
import type { AnalysisModel, Entity } from '@/types';

interface RawRelation {
  from?: string;
  to?: string;
}

function modelRelations(model: AnalysisModel | null | undefined): {
  calls?: RawRelation[];
  dependencies?: RawRelation[];
} | undefined {
  return (
    model as unknown as {
      relations?: { calls?: RawRelation[]; dependencies?: RawRelation[] };
    } | null | undefined
  )?.relations;
}
import { useTranslation } from '@/hooks/useTranslation';
import { useDashboardStore } from '@/state/dashboardStore';

interface TopologyNode {
  id: string;
  label: string;
  tech: string;
  icon: typeof Globe;
  accent: string;
  description: string;
  requests: string;
  latency: string;
  dependencies: string[];
}

const ACCENT_COLORS: Record<string, string> = {
  gold: 'var(--gold)',
  sky: 'var(--sky)',
  teal: 'var(--teal)',
  emerald: 'var(--emerald)',
  amber: 'var(--gold)',
  coral: 'var(--coral)',
  rose: 'var(--rose)',
  violet: 'var(--gold)',
};

const ACCENT_LEGEND = [
  { labelKey: 'topologyCard.api', color: 'var(--gold)' },
  { labelKey: 'topologyCard.service', color: 'var(--teal)' },
  { labelKey: 'topologyCard.data', color: 'var(--rose)' },
  { labelKey: 'topologyCard.dto', color: 'var(--sky)' },
];

const ICON_MAP: Record<string, typeof Globe> = {
  Globe,
  Server,
  Lock,
  Database,
  Radio,
  HardDrive,
};

function TopologyNodeComponent({ data, selected }: NodeProps) {
  const node = data.node as TopologyNode;
  const accentColor = ACCENT_COLORS[node.accent] || 'var(--muted-foreground)';
  const Icon = node.icon;

  return (
    <div className="group relative cursor-pointer" style={{ minWidth: '164px' }}>
      <div
        className="relative flex items-center gap-2.5 rounded-xl border px-3 py-2.5 transition-colors"
        style={{
          background: 'var(--surface-elevated)',
          borderColor: selected ? accentColor : 'var(--border)',
          boxShadow: selected ? `0 0 0 1px ${accentColor}` : 'none',
        }}
      >
        <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
        <div
          className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg"
          style={{ background: 'var(--surface-muted)' }}
        >
          <Icon size={14} style={{ color: accentColor }} aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div
            className="flex items-center gap-1.5 truncate text-[11px] font-semibold text-[var(--foreground)]"
            title={node.label}
          >
            <span
              className="h-1.5 w-1.5 flex-shrink-0 rounded-full"
              style={{ background: accentColor }}
              aria-hidden="true"
            />
            {node.label}
          </div>
          <div className="truncate text-[9px] text-[var(--muted-foreground)]">
            {node.tech} · {node.requests}
          </div>
        </div>
        <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
      </div>
    </div>
  );
}

const nodeTypes = { topologyNode: TopologyNodeComponent };

function buildSystemNodes(model: AnalysisModel | null | undefined, t: ReturnType<typeof useTranslation>['t']) {
  const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
  const types = [
    { key: 'controllers', accent: 'gold', icon: 'Server', label: t.get('topologyCard.api') },
    { key: 'services', accent: 'teal', icon: 'Lock', label: t.get('topologyCard.service') },
    { key: 'repositories', accent: 'rose', icon: 'Database', label: t.get('topologyCard.data') },
    { key: 'dtos', accent: 'sky', icon: 'HardDrive', label: t.get('topologyCard.dto') },
  ] as const;

  const nodes: TopologyNode[] = [];
  const positions: Record<string, { x: number; y: number }> = {};
  const edges: Edge[] = [];
  let column = 0;

  types.forEach((type) => {
    const items = entities[type.key] || [];
    if (items.length === 0) return;
    items.slice(0, 6).forEach((item: Entity, index: number) => {
      const id = `sys_${item.name || `${type.key}_${index}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      const methodsValue = item.methods as unknown;
      const methodsCount = Array.isArray(methodsValue)
        ? methodsValue.length
        : parseInt(String(methodsValue ?? 0)) || 0;

      nodes.push({
        id,
        label: item.name || id,
        tech: type.label,
        icon: ICON_MAP[type.icon] || Server,
        accent: type.accent,
        description:
          item.package || t.replace(t.get('topologyCard.component'), { key: type.key }),
        requests: `${item.LOC || 0} LOC`,
        latency: `${methodsCount}`,
        dependencies: item.dependencies || [],
      });
      positions[id] = { x: 40 + column * 210, y: 30 + index * 74 };
    });
    column++;
  });

  types.forEach((type) => {
    const items = entities[type.key] || [];
    items.slice(0, 6).forEach((item: Entity) => {
      const sourceId = `sys_${item.name || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      (item.dependencies || []).forEach((dependency: string) => {
        const targetId = `sys_${dependency}`.replace(/[^a-zA-Z0-9_]/g, '_');
        if (nodes.some((node) => node.id === targetId)) {
          edges.push({ id: `se-${sourceId}-${targetId}`, source: sourceId, target: targetId, type: 'smoothstep' });
        }
      });
    });
  });

  // Internal relations live in model.relations, not in entity.dependencies
  // (which are Java imports). Without this the graph reported 0 connections.
  const addRelationEdges = (relations: RawRelation[] | undefined) => {
    (relations || []).forEach((relation, index: number) => {
      const sourceId = `sys_${relation.from || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      const targetId = `sys_${relation.to || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      if (
        nodes.some((node) => node.id === sourceId) &&
        nodes.some((node) => node.id === targetId) &&
        sourceId !== targetId
      ) {
        const id = `rel-${index}-${sourceId}-${targetId}`;
        if (!edges.some((edge) => edge.id === id)) {
          edges.push({ id, source: sourceId, target: targetId, type: 'smoothstep' });
        }
      }
    });
  };
  addRelationEdges(modelRelations(model)?.calls);
  addRelationEdges(modelRelations(model)?.dependencies);

  return { nodes, positions, edges };
}

export function TopologyCard({ model }: { model?: AnalysisModel }) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const { t } = useTranslation();
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  const { nodes, edges, positions } = useMemo(() => buildSystemNodes(model, t), [model, t]);

  const selectedNode = useMemo(
    () => nodes.find((node) => node.id === selectedNodeId) || null,
    [selectedNodeId, nodes],
  );

  const rfNodes = useMemo(
    () =>
      nodes.map((node) => ({
        id: node.id,
        type: 'topologyNode',
        position: positions[node.id] ?? { x: 0, y: 0 },
        data: { node },
        selected: selectedNodeId === node.id,
      })),
    [selectedNodeId, nodes, positions],
  );

  const defaultEdgeOptions = {
    style: { stroke: 'var(--border-strong)', strokeWidth: 1.25 },
    markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--border-strong)', width: 10, height: 10 },
  };

  return (
    <div className="premium-card flex h-full flex-col overflow-hidden p-0">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <Network size={14} className="flex-shrink-0 text-[var(--gold)]" aria-hidden="true" />
          <span className="truncate text-xs font-semibold text-[var(--foreground)]">
            {t.get('topologyCard.title')}
          </span>
          <span className="flex-shrink-0 rounded-full bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-semibold text-[var(--muted-foreground)]">
            {t.get('topologyCard.staticModel')}
          </span>
        </div>
        <span className="hidden flex-shrink-0 text-[10px] text-[var(--faint-foreground)] sm:inline">
          {t.replace(t.get('topologyCard.nodeCount'), { nodes: nodes.length, edges: edges.length })}
        </span>
      </div>

      <div className="relative flex min-h-0 flex-1">
        {nodes.length === 0 ? (
          <div className="flex flex-1 items-center justify-center" style={{ minHeight: 320 }}>
            <span className="text-xs text-[var(--muted-foreground)]">{t.get('topologyCard.empty')}</span>
          </div>
        ) : (
          <div className="flex min-h-0 flex-1">
            <div className="relative h-full flex-1">
              <ReactFlow
                nodes={rfNodes}
                edges={edges}
                nodeTypes={nodeTypes}
                defaultEdgeOptions={defaultEdgeOptions}
                onNodeClick={(_event, node) => setSelectedNodeId(node.id)}
                onPaneClick={() => setSelectedNodeId(null)}
                fitView
                fitViewOptions={{ padding: 0.15 }}
                minZoom={0.4}
                maxZoom={1.5}
                proOptions={{ hideAttribution: true }}
              >
                <Controls
                  showInteractive={false}
                  className="rounded-lg border border-[var(--border)] bg-[var(--surface)]"
                />
                <Background variant={BackgroundVariant.Dots} gap={18} size={1} style={{ fill: 'var(--border)' }} />
              </ReactFlow>
            </div>

            {selectedNode && (
              <div className="flex w-64 flex-col gap-4 overflow-y-auto border-l border-[var(--border)] bg-[var(--surface-muted)] p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <span
                      className="inline-flex rounded-full px-2 py-0.5 text-[10px] font-semibold"
                      style={{
                        backgroundColor: `color-mix(in oklch, ${ACCENT_COLORS[selectedNode.accent]} 14%, transparent)`,
                        color: ACCENT_COLORS[selectedNode.accent],
                      }}
                    >
                      {selectedNode.tech}
                    </span>
                    <h3
                      className="mt-1 truncate text-sm font-semibold text-[var(--foreground)]"
                      title={selectedNode.label}
                    >
                      {selectedNode.label}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedNodeId(null)}
                    className="rounded p-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface)] hover:text-[var(--foreground)]"
                    aria-label={t.get('topologyCard.close')}
                  >
                    <X size={12} aria-hidden="true" />
                  </button>
                </div>

                <dl className="grid grid-cols-2 gap-2">
                  {[
                    { label: t.get('topologyCard.size'), value: selectedNode.requests },
                    { label: t.get('topologyCard.methods'), value: selectedNode.latency },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-2"
                    >
                      <dt className="text-[9px] text-[var(--muted-foreground)]">{item.label}</dt>
                      <dd className="mt-0.5 text-xs font-semibold text-[var(--foreground)]">{item.value}</dd>
                    </div>
                  ))}
                </dl>

                <div className="flex-1 space-y-2 border-t border-[var(--border)] pt-2">
                  <p className="text-[10px] font-semibold text-[var(--muted-foreground)]">
                    {t.get('topologyCard.dependencies')}
                  </p>
                  {selectedNode.dependencies.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {selectedNode.dependencies.map((dependency) => {
                        const dependencyNode = nodes.find((node) => node.id === `sys_${dependency}`);
                        return (
                          <button
                            key={dependency}
                            type="button"
                            onClick={() => setSelectedNodeId(`sys_${dependency}`)}
                            className="max-w-[180px] truncate rounded border border-[var(--border)] bg-[var(--surface)] px-1.5 py-0.5 text-[9px] font-medium text-[var(--foreground)] transition-colors hover:border-[var(--gold)]"
                          >
                            {dependencyNode ? dependencyNode.label : dependency}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-[10px] text-[var(--muted-foreground)]">
                      {t.get('topologyCard.noDependencies')}
                    </p>
                  )}
                </div>

                <button
                  type="button"
                  onClick={() => setActiveSection('risks')}
                  className="btn-secondary mt-auto w-full justify-center py-1.5 text-[10px]"
                >
                  <ShieldCheck size={11} aria-hidden="true" />
                  {t.get('topologyCard.viewFindings')}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border)] px-4 py-2">
        <div className="flex flex-wrap items-center gap-3">
          {ACCENT_LEGEND.map(({ labelKey, color }) => (
            <span key={labelKey} className="flex items-center gap-1.5 text-[10px] text-[var(--muted-foreground)]">
              <span className="h-1.5 w-1.5 rounded-full" style={{ background: color }} aria-hidden="true" />
              {t.get(labelKey)}
            </span>
          ))}
        </div>
        <span className="text-[10px] text-[var(--faint-foreground)]">
          {t.get('topologyCard.selectHint')}
        </span>
      </div>
    </div>
  );
}
