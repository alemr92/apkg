import { useMemo, useRef, useState } from 'react';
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
import {
  Globe,
  Server,
  Lock,
  Database,
  Radio,
  HardDrive,
  Activity,
  Cpu,

  X,
  ShieldCheck,
} from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { DiagramExportControls } from '@/components/ui/DiagramExportControls';
import { downloadFlowAsPng } from '@/lib/diagramExport';

interface TopologyNode {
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

const ACCENT_COLORS: Record<string, string> = {
  violet: 'var(--violet)',
  sky: 'var(--sky)',
  teal: 'var(--teal)',
  emerald: 'var(--emerald)',
  amber: 'var(--amber)',
  coral: 'var(--coral)',
};



function TopologyNodeComponent({ data, selected }: NodeProps) {
  const node = data.node as TopologyNode;
  const blastHop = data.blastHop as number | undefined;
  const dimmed = Boolean(data.dimmed);
  const { t } = useTranslation();
  const accentColor =
    typeof blastHop === 'number' && blastHop > 0
      ? 'var(--coral)'
      : ACCENT_COLORS[node.accent] || 'var(--muted-foreground)';
  const Icon = node.icon;
  const techLabel = t.get(`topologyView.types.${node.techKey}`);

  return (
    <div
      className="relative group cursor-pointer transition-opacity"
      style={{ minWidth: '180px', opacity: dimmed ? 0.3 : 1 }}
    >
      <div className="relative flex items-center gap-3 rounded-2xl border px-4 py-3 transition-all"
        style={{
          background: 'color-mix(in oklch, var(--card) 70%, transparent)',
          borderColor: selected || (typeof blastHop === 'number' && blastHop > 0) ? accentColor : 'var(--border)',
          boxShadow: selected ? `0 0 0 1px ${accentColor}, 0 4px 16px rgba(0,0,0,0.06)` : '0 1px 2px rgba(0,0,0,0.04)',
        }}
      >
        <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--secondary)' }}>
          <Icon size={15} style={{ color: accentColor }} />
        </div>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 truncate text-sm font-medium" style={{ color: 'var(--foreground)' }}>
            <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: accentColor }} />
            {node.label}
          </div>
          <div className="truncate text-[10px] uppercase tracking-wide" style={{ color: 'var(--muted-foreground)' }}>
            {techLabel} · {t.replace(t.get('topologyView.loc'), { count: node.loc })}
          </div>
        </div>
        {typeof blastHop === 'number' && blastHop > 0 && (
          <span
            className="rounded-full px-1.5 py-0.5 text-[9px] font-bold uppercase tabular-nums flex-shrink-0"
            style={{
              background: 'color-mix(in oklch, var(--coral) 16%, transparent)',
              color: 'var(--coral)',
            }}
          >
            {blastHop}h
          </span>
        )}
        <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
      </div>
    </div>
  );
}

const ICON_MAP: Record<string, typeof Globe> = {
  Globe, Server, Lock, Database, Radio, HardDrive,
};

/** Add edges from model.relations (internal calls), not Java imports. */
function addInternalRelations(model: any, nodes: TopologyNode[], edges: Edge[], prefix: string, edgePrefix: string) {
  const add = (relations: any[] | undefined) => {
    (relations || []).forEach((rel: any, i: number) => {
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
  add(model?.relations?.calls);
  add(model?.relations?.dependencies);
}

function buildSystemNodes(model: any) {
  const entities = model?.entities || {};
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
    items.slice(0, 10).forEach((item: any, i: number) => {
      const id = `sys_${item.name || `${t.key}_${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      nodes.push({
        id, label: item.name || id, techKey: t.techKey,
        icon: ICON_MAP[t.icon] || Server, accent: t.accent,
        description: item.package || undefined,
        loc: item.LOC || 0,
        methodCount: Array.isArray(item.methods) ? item.methods.length : (parseInt(item.methods) || 0),
        dependencies: item.dependencies || [],
      });
      positions[id] = { x: 50 + col * 340, y: 50 + i * 130 };
    });
    col++;
  });
  types.forEach((t) => {
    const items = entities[t.key] || [];
    items.slice(0, 10).forEach((item: any) => {
      const srcId = `sys_${item.name || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      (item.dependencies || []).forEach((dep: string) => {
        const depId = `sys_${dep}`.replace(/[^a-zA-Z0-9_]/g, '_');
        if (nodes.some(n => n.id === depId)) {
          edges.push({ id: `se-${srcId}-${depId}`, source: srcId, target: depId, type: 'smoothstep' });
        }
      });
    });
  });
  addInternalRelations(model, nodes, edges, 'sys', 'se');
  return { nodes, positions, edges };
}

function buildLayerNodes(model: any) {
  const entities = model?.entities || {};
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
    items.slice(0, 8).forEach((item: any, i: number) => {
      const id = `layer_${item.name || `${t.key}_${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      nodes.push({
        id, label: item.name || id, techKey: t.techKey,
        icon: ICON_MAP[t.icon] || Server, accent: t.accent,
        description: item.package || undefined,
        loc: item.LOC || 0,
        methodCount: Array.isArray(item.methods) ? item.methods.length : (parseInt(item.methods) || 0),
        dependencies: item.dependencies || [],
      });
      positions[id] = { x: 50 + colIdx * 340, y: 50 + i * 130 };
    });
  });

  types.forEach((t) => {
    const items = entities[t.key] || [];
    items.slice(0, 8).forEach((item: any) => {
      const srcId = `layer_${item.name || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      (item.dependencies || []).forEach((dep: string) => {
        const depId = `layer_${dep}`.replace(/[^a-zA-Z0-9_]/g, '_');
        if (nodes.some(n => n.id === depId)) {
          edges.push({ id: `e-${srcId}-${depId}`, source: srcId, target: depId, type: 'smoothstep' });
        }
      });
    });
  });
  addInternalRelations(model, nodes, edges, 'layer', 'le');
  return { nodes, positions, edges };
}

function computeBlastRadius(rootId: string | null, edges: Edge[]): Map<string, number> {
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

const nodeTypes = { topologyNode: TopologyNodeComponent };

const TOPOLOGY_TABS = [
  { id: 'system', labelKey: 'system' },
  { id: 'layers', labelKey: 'layers' },
  { id: 'components', labelKey: 'components' },
];

interface TopologyViewProps {
  model?: AnalysisModel;
}

export function TopologyView({ model }: TopologyViewProps) {
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [activeTopologyTab, setActiveTopologyTab] = useState('system');
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const { t } = useTranslation();
  const graphContainerRef = useRef<HTMLDivElement>(null);

  const systemData = useMemo(() => buildSystemNodes(model), [model]);
  const layerData = useMemo(() => buildLayerNodes(model), [model]);
  const componentData = useMemo(() => {
    const entities = model?.entities || {};
    const allItems: any[] = [];
    Object.entries(entities).forEach(([kind, items]: [string, any]) => {
      (items || []).slice(0, 30).forEach((item: any) => {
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
        methodCount: Array.isArray(item.methods) ? item.methods.length : (parseInt(item.methods) || 0),
        dependencies: item.dependencies || [],
      });
      positions[id] = { x: 50 + (i % 5) * 320, y: 50 + Math.floor(i / 5) * 180 };
    });
    ((model as any)?.relations?.calls || []).slice(0, 50).forEach((rel: any, i: number) => {
      const srcId = `comp_${rel.from || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      const tgtId = `comp_${rel.to || ''}`.replace(/[^a-zA-Z0-9_]/g, '_');
      if (nodes.some(n => n.id === srcId) && nodes.some(n => n.id === tgtId)) {
        edges.push({ id: `cr-${i}`, source: srcId, target: tgtId, type: 'smoothstep', animated: true });
      }
    });
    return { nodes, positions, edges };
  }, [model]);

  const currentData = activeTopologyTab === 'system' ? systemData
    : activeTopologyTab === 'layers' ? layerData
    : componentData;
  const currentNodes = currentData?.nodes || [];
  const currentPositions = currentData?.positions || {};
  const currentEdges = currentData?.edges || [];

  // Find currently selected node data
  const selectedNode = useMemo(() => {
    return currentNodes.find((n) => n.id === selectedNodeId) || null;
  }, [selectedNodeId, currentNodes]);

  const [blastRadiusActive, setBlastRadiusActive] = useState(false);

  const blastHops = useMemo(() => {
    if (!blastRadiusActive || !selectedNodeId) return new Map<string, number>();
    return computeBlastRadius(selectedNodeId, currentEdges);
  }, [blastRadiusActive, selectedNodeId, currentEdges]);

  const impactedNodes = useMemo(() => {
    if (!blastRadiusActive || blastHops.size <= 1) return [];
    return currentNodes
      .filter((n) => (blastHops.get(n.id) ?? 0) > 0)
      .sort((a, b) => (blastHops.get(a.id) ?? 99) - (blastHops.get(b.id) ?? 99));
  }, [blastRadiusActive, blastHops, currentNodes]);

  const rfNodes = useMemo(() => {
    return currentNodes.map((n) => ({
      id: n.id,
      type: 'topologyNode',
      position: currentPositions[n.id] ?? { x: 0, y: 0 },
      data: {
        node: n,
        blastHop: blastRadiusActive ? blastHops.get(n.id) : undefined,
        dimmed: blastRadiusActive && Boolean(selectedNodeId) && !blastHops.has(n.id),
      },
      selected: selectedNodeId === n.id,
    }));
  }, [selectedNodeId, currentNodes, currentPositions, blastRadiusActive, blastHops]);

  const defaultEdgeOptions = {
    style: { stroke: 'color-mix(in oklch, var(--muted-foreground) 40%, transparent)', strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--muted-foreground)', width: 10, height: 10 },
  };

  const handleNodeClick = (_event: React.MouseEvent, node: any) => {
    setSelectedNodeId(node.id);
  };

  const handlePaneClick = () => {
    setSelectedNodeId(null);
  };

  const handleExportPng = () =>
    downloadFlowAsPng(graphContainerRef.current, `topology-${activeTopologyTab}`);

  const handleGraphKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'Escape') {
      setSelectedNodeId(null);
      return;
    }
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement | null;
    const nodeElement = target?.closest<HTMLElement>('.react-flow__node');
    const nodeId = nodeElement?.getAttribute('data-id');
    if (!nodeId) return;
    event.preventDefault();
    setSelectedNodeId(nodeId);
  };

  return (
    <div className="flex flex-col gap-6" style={{ height: 'calc(100vh - 180px)', minHeight: '640px' }}>
      <PageHeader
        eyebrow={t.get('topologyView.eyebrow')}
        title={t.get('topologyView.title')}
        description={t.get('topologyView.subtitle')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.replace(t.get('topologyView.nodesCount'), { count: currentNodes.length })} ·{' '}
            {t.replace(t.get('topologyView.relationsCount'), { count: currentEdges.length })}
          </span>
        }
        actions={
          <div
            role="tablist"
            aria-label={t.get('topologyView.tabsAria')}
            className="flex w-full max-w-full overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1 sm:w-fit"
          >
            {TOPOLOGY_TABS.map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={activeTopologyTab === tab.id}
                onClick={() => {
                  setActiveTopologyTab(tab.id);
                  setSelectedNodeId(null);
                }}
                className="whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
                style={{
                  background: activeTopologyTab === tab.id ? 'var(--surface)' : 'transparent',
                  color: activeTopologyTab === tab.id ? 'var(--foreground)' : 'var(--muted-foreground)',
                  boxShadow: activeTopologyTab === tab.id ? 'var(--shadow-card)' : 'none',
                }}
              >
                {t.get(`topologyView.tabs.${tab.labelKey}`)}
              </button>
            ))}
          </div>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: t.get('topologyView.meshNodes'), value: currentNodes.length, accent: 'var(--gold)' },
          { label: t.get('topologyView.connections'), value: currentEdges.length, accent: 'var(--sky)' },
          {
            label: t.get('topologyView.latency'),
            value: currentNodes.reduce((total, node) => total + node.methodCount, 0),
            accent: 'var(--teal)',
          },
          {
            label: t.get('topologyView.streams'),
            value: currentNodes.reduce((total, node) => total + node.loc, 0),
            accent: 'var(--rose)',
          },
        ].map((item) => (
          <PremiumCard key={item.label} className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">{item.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: item.accent }}>
              {item.value}
            </p>
          </PremiumCard>
        ))}
      </div>

      <div className="flex min-h-0 flex-1 gap-5">
        <PremiumCard className="relative flex-1 overflow-hidden p-0">
          <div className="absolute left-4 top-4 z-10">
            <StatusPill tone="teal">{t.get('topologyView.live')}</StatusPill>
          </div>
          <div className="absolute right-4 top-4 z-10">
            <DiagramExportControls onExportPng={handleExportPng} />
          </div>

          <div
            ref={graphContainerRef}
            style={{ height: '100%', width: '100%' }}
            role="group"
            aria-label={t.get('topologyView.graphAria')}
            onKeyDown={handleGraphKeyDown}
          >
            <ReactFlow
              nodes={rfNodes}
              edges={currentEdges}
              nodeTypes={nodeTypes}
              defaultEdgeOptions={defaultEdgeOptions}
              onNodeClick={handleNodeClick}
              onPaneClick={handlePaneClick}
              nodesFocusable
              edgesFocusable
              fitView
              fitViewOptions={{ padding: 0.15 }}
              minZoom={0.5}
              maxZoom={1.8}
              proOptions={{ hideAttribution: true }}
            >
              <Controls showInteractive={false} className="bg-[var(--surface)] border border-[var(--border)] shadow-md" />
              <Background variant={BackgroundVariant.Dots} gap={16} size={1} style={{ fill: 'var(--border)' }} />
            </ReactFlow>
          </div>
        </PremiumCard>

        {selectedNode && (
          <PremiumCard className="flex w-[300px] flex-shrink-0 flex-col gap-5 overflow-y-auto p-5">
            <div>
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span
                    className="rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase"
                    style={{
                      backgroundColor: `color-mix(in oklch, ${ACCENT_COLORS[selectedNode.accent]} 12%, transparent)`,
                      color: ACCENT_COLORS[selectedNode.accent],
                    }}
                  >
                    {t.get(`topologyView.types.${selectedNode.techKey}`)}
                  </span>
                  <h3 className="mt-2 break-words text-lg font-semibold text-[var(--foreground)]">
                    {selectedNode.label}
                  </h3>
                </div>
                <button
                  type="button"
                  aria-label={t.get('topologyView.closeNode')}
                  onClick={() => setSelectedNodeId(null)}
                  className="rounded-lg p-1 text-[var(--muted-foreground)] transition-colors hover:bg-[var(--surface-muted)] hover:text-[var(--foreground)]"
                >
                  <X size={16} aria-hidden="true" />
                </button>
              </div>

              <p className="mt-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
                {selectedNode.description ||
                  t.replace(t.get('topologyView.componentFallback'), {
                    type: t.get(`topologyView.types.${selectedNode.techKey}`),
                  })}
              </p>

              <div className="mt-5 grid grid-cols-2 gap-3">
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
                    <Activity size={12} aria-hidden="true" />
                    <span>{t.get('topologyView.loadRatio')}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[var(--foreground)]">
                    {t.replace(t.get('topologyView.loc'), { count: selectedNode.loc })}
                  </p>
                </div>
                <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2.5">
                  <div className="flex items-center gap-1 text-[10px] font-semibold text-[var(--muted-foreground)]">
                    <Cpu size={12} aria-hidden="true" />
                    <span>{t.get('topologyView.latencyLabel')}</span>
                  </div>
                  <p className="mt-1 text-xs font-semibold text-[var(--foreground)]">
                    {t.replace(t.get('topologyView.methods'), { count: selectedNode.methodCount })}
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 border-t border-[var(--border)] pt-4">
              <div>
                <button
                  type="button"
                  onClick={() => setBlastRadiusActive((prev) => !prev)}
                  aria-pressed={blastRadiusActive}
                  className="flex w-full items-center justify-between rounded-xl border px-3 py-2 text-xs font-semibold transition-colors"
                  style={{
                    borderColor: blastRadiusActive ? 'var(--coral)' : 'var(--border)',
                    background: blastRadiusActive
                      ? 'color-mix(in oklch, var(--coral) 12%, transparent)'
                      : 'var(--surface-muted)',
                    color: blastRadiusActive ? 'var(--coral)' : 'var(--foreground)',
                  }}
                >
                  <span>Simular Blast Radius</span>
                  <span className="font-mono text-[11px] tabular-nums">
                    {blastRadiusActive ? `${impactedNodes.length} impactados` : 'Off'}
                  </span>
                </button>
                {blastRadiusActive && (
                  <div className="mt-2 space-y-1">
                    {impactedNodes.length > 0 ? (
                      impactedNodes.slice(0, 8).map((imp) => (
                        <button
                          key={imp.id}
                          type="button"
                          onClick={() => setSelectedNodeId(imp.id)}
                          className="flex w-full items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1 text-left text-[11px] text-[var(--foreground)] hover:border-[var(--border-strong)]"
                        >
                          <span className="truncate">{imp.label}</span>
                          <span className="font-mono text-[10px] text-[var(--coral)]">
                            {blastHops.get(imp.id)} hop
                          </span>
                        </button>
                      ))
                    ) : (
                      <p className="text-[11px] text-[var(--muted-foreground)]">
                        Sin dependientes transitivos entrantes.
                      </p>
                    )}
                  </div>
                )}
              </div>

              <div>
                <h4 className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted-foreground)]">
                  {t.get('topologyView.dependencies')}
                </h4>
                {selectedNode.dependencies.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.dependencies.map((depId) => {
                      const depNode = currentNodes.find((node) => node.id === depId);
                      return (
                        <button
                          key={depId}
                          type="button"
                          onClick={() => setSelectedNodeId(depId)}
                          className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 text-[9px] font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
                        >
                          {depNode ? depNode.label : depId}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[10px] font-medium text-[var(--muted-foreground)]">
                    {t.get('topologyView.noDependenciesRegistered')}
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() => setActiveSection('risks')}
                className="flex w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--gold)] px-3 py-2 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
              >
                <ShieldCheck size={14} aria-hidden="true" />
                {t.get('topologyView.viewRisks')}
              </button>
            </div>
          </PremiumCard>
        )}
      </div>
    </div>
  );
}
