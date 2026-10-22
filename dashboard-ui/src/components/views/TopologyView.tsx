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
import {
  Globe,
  Server,
  Lock,
  Database,
  Radio,
  HardDrive,
  Activity,
  Cpu,
  RefreshCw,
  X,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { useTranslation } from '@/hooks/useTranslation';
import { useDashboardStore } from '@/state/dashboardStore';

interface TopologyNode {
  id: string;
  label: string;
  tech: string;
  icon: typeof Globe;
  accent: string;
  description: string;
  health: number;
  requests: string;
  latency: string;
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
  const accentColor = ACCENT_COLORS[node.accent] || 'var(--muted-foreground)';
  const Icon = node.icon;

  return (
    <div className="relative group cursor-pointer" style={{ minWidth: '180px' }}>
      {/* Category halo behind chip */}
      <div className="absolute inset-0 rounded-2xl blur-2xl transition-opacity"
           style={{ background: accentColor, opacity: 'var(--halo-opacity, 0.22)' }} />
      {/* Glass chip */}
      <div className="relative flex items-center gap-3 rounded-2xl border px-4 py-3 backdrop-blur-xl transition-all"
        style={{
          background: 'color-mix(in oklch, var(--card) 70%, transparent)',
          borderColor: selected ? accentColor : 'var(--border)',
          boxShadow: selected ? `0 0 0 1px ${accentColor}, 0 4px 16px rgba(0,0,0,0.06)` : '0 1px 2px rgba(0,0,0,0.04)',
        }}
      >
        <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
        <div className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--secondary)' }}>
          <Icon size={15} style={{ color: accentColor }} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 truncate text-sm font-medium" style={{ color: 'var(--foreground)' }}>
            <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: accentColor }} />
            {node.label}
          </div>
          <div className="truncate text-[10px] uppercase tracking-wide" style={{ color: 'var(--muted-foreground)' }}>
            {node.tech} · {node.requests}
          </div>
        </div>
        <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
      </div>
    </div>
  );
}

const ICON_MAP: Record<string, typeof Globe> = {
  Globe, Server, Lock, Database, Radio, HardDrive,
};

function buildSystemNodes(model: any) {
  const entities = model?.entities || {};
  const types = [
    { key: 'controllers', accent: 'violet', icon: 'Server', label: 'API' },
    { key: 'services', accent: 'sky', icon: 'Lock', label: 'Service' },
    { key: 'repositories', accent: 'emerald', icon: 'Database', label: 'Data' },
    { key: 'dtos', accent: 'amber', icon: 'HardDrive', label: 'DTO' },
    { key: 'events', accent: 'teal', icon: 'Radio', label: 'Event' },
    { key: 'configs', accent: 'teal', icon: 'HardDrive', label: 'Config' },
    { key: 'mappers', accent: 'violet', icon: 'Server', label: 'Mapper' },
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
        id, label: item.name || id, tech: t.label,
        icon: ICON_MAP[t.icon] || Server, accent: t.accent,
        description: item.package || `${t.label} component`,
        health: Math.max(50, 95 - (item.complexity || 0)),
        requests: `${item.LOC || 0} LOC`, latency: `${Array.isArray(item.methods) ? item.methods.length : (parseInt(item.methods) || 0)} methods`,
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
  return { nodes, positions, edges };
}

function buildLayerNodes(model: any) {
  const entities = model?.entities || {};
  const types = [
    { key: 'controllers', accent: 'violet', icon: 'Server', label: 'Controller' },
    { key: 'services', accent: 'sky', icon: 'Lock', label: 'Service' },
    { key: 'repositories', accent: 'emerald', icon: 'Database', label: 'Repository' },
    { key: 'dtos', accent: 'amber', icon: 'HardDrive', label: 'DTO' },
  ];
  const nodes: TopologyNode[] = [];
  const positions: Record<string, { x: number; y: number }> = {};
  const edges: Edge[] = [];
  
  types.forEach((t, colIdx) => {
    const items = entities[t.key] || [];
    items.slice(0, 8).forEach((item: any, i: number) => {
      const id = `layer_${item.name || `${t.key}_${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      nodes.push({
        id, label: item.name || id, tech: t.label,
        icon: ICON_MAP[t.icon] || Server, accent: t.accent,
        description: item.package || `${t.label} component`,
        health: Math.max(50, 95 - (item.complexity || 0)), requests: `${item.LOC || 0} LOC`,
        latency: `${Array.isArray(item.methods) ? item.methods.length : (parseInt(item.methods) || 0)} methods`, dependencies: item.dependencies || [],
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
  return { nodes, positions, edges };
}

const nodeTypes = { topologyNode: TopologyNodeComponent };

const TOPOLOGY_TABS = [
  { id: 'system', label: 'System Topology' },
  { id: 'layers', label: 'Layer Topology' },
  { id: 'components', label: 'Component Map' },
];

interface TopologyViewProps {
  model?: AnalysisModel;
}

export function TopologyView({ model }: TopologyViewProps) {
  const { t } = useTranslation();
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [activeTopologyTab, setActiveTopologyTab] = useState('system');
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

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
    allItems.forEach((item, i) => {
      const id = `comp_${item.name || `e${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      const kind = item._kind || 'services';
      const iconKey = kind === 'controllers' ? 'Server' : kind === 'services' ? 'Lock' : kind === 'repositories' ? 'Database' : 'HardDrive';
      nodes.push({
        id, label: item.name || id, tech: kind.slice(0, -1).replace('ies', 'y') || 'Component',
        icon: ICON_MAP[iconKey] || Server, accent: accentMap[kind] || 'sky',
        description: item.package || `${kind} component`,
        health: 90, requests: `${item.LOC || 0} LOC`,
        latency: `${Array.isArray(item.methods) ? item.methods.length : (parseInt(item.methods) || 0)} methods`, dependencies: item.dependencies || [],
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

  const rfNodes = useMemo(() => {
    return currentNodes.map((n) => ({
      id: n.id,
      type: 'topologyNode',
      position: currentPositions[n.id] ?? { x: 0, y: 0 },
      data: { node: n },
      selected: selectedNodeId === n.id,
    }));
  }, [selectedNodeId, currentNodes, currentPositions]);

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

  return (
    <div className="flex flex-col gap-6" style={{ height: 'calc(100vh - 220px)', minHeight: '600px' }}>
      {/* Page Header */}
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="min-w-0">
          <h2 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: 'var(--foreground)' }}>
            <Zap aria-hidden="true" className="h-6 w-6 text-[var(--violet)] animate-pulse" />
            <span>{t.get('topologyView.title', 'Interactive Architecture Topology')}</span>
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {t.get('topologyView.subtitle', 'Interactive dependency mesh representing system connections, caching layouts, and message channels.')}
          </p>
        </div>
        {/* Topology tabs */}
        <div
          role="tablist"
          aria-label="Topology views"
          className="flex p-1 rounded-xl border w-full sm:w-fit max-w-full overflow-x-auto scrollbar-hide"
          style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}
        >
          {TOPOLOGY_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTopologyTab === tab.id}
              onClick={() => { setActiveTopologyTab(tab.id); setSelectedNodeId(null); }}
              className="px-3 py-1.5 rounded-lg text-xs font-semibold transition-all whitespace-nowrap"
              style={{
                background: activeTopologyTab === tab.id ? 'var(--surface)' : 'transparent',
                color: activeTopologyTab === tab.id ? 'var(--foreground)' : 'var(--muted-foreground)',
                boxShadow: activeTopologyTab === tab.id ? 'var(--shadow-card)' : 'none',
              }}
            >{tab.label}</button>
          ))}
        </div>
      </div>

      {/* Top 3D summary KPI row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: t.get('topologyView.meshNodes', 'System Mesh Nodes'), value: currentNodes.length, accent: 'var(--violet)' },
          { label: t.get('topologyView.connections', 'Cluster Connections'), value: currentEdges.length, accent: 'var(--sky)' },
          { label: t.get('topologyView.latency', 'Total Methods'), value: currentNodes.reduce((s, n) => s + (parseInt(n.latency) || 0), 0), accent: 'var(--teal)' },
          { label: t.get('topologyView.streams', 'Total LOC'), value: currentNodes.reduce((s, n) => s + (parseInt(n.requests) || 0), 0), accent: 'var(--amber)' },
        ].map((item, idx) => (
          <div
            key={idx}
            className="rounded-xl p-4 border flex items-center justify-between transition-all duration-300 hover:scale-[1.02]"
            style={{
              background: 'var(--surface)',
              borderColor: 'var(--border)',
              // 3D bevel look
              boxShadow: `0 4px 0 0 color-mix(in oklch, ${item.accent} 25%, var(--border)), 0 6px 12px rgba(0, 0, 0, 0.1)`,
              transform: 'translateY(-1px)',
            }}
          >
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: 'var(--muted-foreground)' }}>
                {item.label}
              </p>
              <p className="text-xl font-black mt-1.5" style={{ color: 'var(--foreground)' }}>
                {item.value}
              </p>
            </div>
            <div 
              className="w-1.5 h-6 rounded-full" 
              style={{ backgroundColor: item.accent }} 
            />
          </div>
        ))}
      </div>

      {/* ReactFlow Board — flex row that fills all remaining height */}
      <div className="flex gap-5 flex-1 min-h-0">
        {/* ReactFlow canvas — always fills available width */}
        <div 
          className="flex-1 rounded-2xl overflow-hidden border relative"
          style={{ 
            background: 'color-mix(in oklch, var(--card) 60%, transparent)',
            backdropFilter: 'blur(16px)',
            WebkitBackdropFilter: 'blur(16px)',
            borderColor: 'var(--border)',
          }}
        >
          {/* Ambient halos */}
          <div className="pointer-events-none absolute -top-24 -left-24 h-72 w-72 rounded-full blur-3xl"
               style={{ background: 'var(--halo-violet)', opacity: 0.18 }} />
          <div className="pointer-events-none absolute -bottom-24 -right-24 h-72 w-72 rounded-full blur-3xl"
               style={{ background: 'var(--halo-cyan)', opacity: 0.18 }} />
          {/* Legend and top refresh */}
          <div className="absolute top-4 left-4 z-10 flex items-center gap-3 p-2 rounded-lg bg-[var(--surface)] border shadow-md" style={{ borderColor: 'var(--border)' }}>
            <span className="flex items-center gap-1.5 text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{
              background: `color-mix(in oklch, var(--emerald) 15%, transparent)`,
              color: 'var(--emerald)',
            }}>
              <span className="w-1 h-1 rounded-full bg-current animate-pulse" />
              {t.get('topologyView.live', 'LIVE')}
            </span>
            <button
              onClick={() => setAutoRefresh(!autoRefresh)}
              className="flex items-center gap-1 text-[9px] font-bold text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
            >
              <RefreshCw size={10} className={autoRefresh ? 'animate-spin' : ''} />
              {autoRefresh ? t.get('topologyView.autoSync', 'Auto Sync') : t.get('topologyView.static', 'Static')}
            </button>
          </div>

          {/* ReactFlow fills the entire parent container */}
          <div style={{ height: '100%', width: '100%' }}>
            <ReactFlow
              nodes={rfNodes}
              edges={currentEdges}
              nodeTypes={nodeTypes}
              defaultEdgeOptions={defaultEdgeOptions}
              onNodeClick={handleNodeClick}
              onPaneClick={handlePaneClick}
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
        </div>

        {/* Selected node Detail panel — 25% width, only when a node is selected */}
        {selectedNode && (
          <div 
            className="rounded-xl border p-5 flex flex-col gap-5 overflow-y-auto animate-in fade-in slide-in-from-right-4 duration-300"
            style={{ 
              width: '300px',
              flexShrink: 0,
              background: 'var(--surface)', 
              borderColor: 'var(--border)',
              boxShadow: `0 6px 0 0 ${ACCENT_COLORS[selectedNode.accent]}, 0 12px 24px rgba(0, 0, 0, 0.2)`
            }}
          >
            {/* Header info */}
            <div>
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-0.5 rounded-full" style={{
                    backgroundColor: `color-mix(in oklch, ${ACCENT_COLORS[selectedNode.accent]} 12%, transparent)`,
                    color: ACCENT_COLORS[selectedNode.accent]
                  }}>
                    {selectedNode.tech}
                  </span>
                  <h3 className="text-lg font-black mt-2 text-[var(--foreground)]">{selectedNode.label}</h3>
                </div>
                <button 
                  onClick={() => setSelectedNodeId(null)}
                  className="p-1 rounded-lg hover:bg-[var(--surface-muted)] text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Description */}
              <p className="text-xs leading-relaxed mt-4" style={{ color: 'var(--muted-foreground)' }}>
                {selectedNode.description}
              </p>

              {/* Stats / Performance meters */}
              <div className="grid grid-cols-2 gap-3 mt-5">
                <div className="rounded-lg p-2.5 border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-1 text-[10px] font-bold" style={{ color: 'var(--muted-foreground)' }}>
                    <Activity size={12} />
                    <span>{t.get('topologyView.loadRatio', 'LOAD RATIO')}</span>
                  </div>
                  <p className="text-xs font-black mt-1 text-[var(--foreground)]">{selectedNode.requests}</p>
                </div>
                <div className="rounded-lg p-2.5 border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                  <div className="flex items-center gap-1 text-[10px] font-bold" style={{ color: 'var(--muted-foreground)' }}>
                    <Cpu size={12} />
                    <span>{t.get('topologyView.latencyLabel', 'LATENCY')}</span>
                  </div>
                  <p className="text-xs font-black mt-1 text-[var(--foreground)]">{selectedNode.latency}</p>
                </div>
              </div>

              {/* Health Meter bar */}
              <div className="mt-5 space-y-1">
                <div className="flex items-center justify-between text-[10px] font-bold">
                  <span style={{ color: 'var(--muted-foreground)' }}>{t.get('topologyView.healthIndex', 'Node Health Index')}</span>
                  <span style={{ color: selectedNode.health >= 90 ? 'var(--emerald)' : 'var(--coral)' }}>{selectedNode.health}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full" style={{ background: 'var(--surface-muted)' }}>
                  <div 
                    className="h-full rounded-full transition-all duration-300"
                    style={{ 
                      width: `${selectedNode.health}%`, 
                      backgroundColor: selectedNode.health >= 90 ? 'var(--emerald)' : 'var(--coral)' 
                    }}
                  />
                </div>
              </div>
            </div>

            {/* Actions / dependencies list */}
            <div className="space-y-4 border-t pt-4" style={{ borderColor: 'var(--border)' }}>
              <div>
                <h4 className="text-[10px] font-bold uppercase tracking-wider mb-2" style={{ color: 'var(--muted-foreground)' }}>
                  {t.get('topologyView.dependencies', 'Direct Dependencies')}
                </h4>
                {selectedNode.dependencies.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {selectedNode.dependencies.map((depId) => {
                      const depNode = currentNodes.find(n => n.id === depId);
                      return (
                        <button
                          key={depId}
                          onClick={() => setSelectedNodeId(depId)}
                          className="text-[9px] font-bold px-2 py-1 rounded border hover:border-[var(--violet)] transition-colors"
                          style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                        >
                          {depNode ? depNode.label : depId}
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-[10px] font-medium" style={{ color: 'var(--muted-foreground)' }}>{t.get('topologyView.noDependencies', 'No dependencies mapped.')}</p>
                )}
              </div>

              <div className="flex gap-2">
                <button 
                  onClick={() => setActiveSection('risks')}
                  className="btn-primary w-full text-xs flex items-center justify-center gap-1.5"
                >
                  <ShieldCheck size={14} />
                  <span>{t.get('topologyView.inspectSmells', 'Inspect Audit Smells')}</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
