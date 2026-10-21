import { useMemo, useState } from 'react';
import ReactFlow, { Controls, Background, BackgroundVariant, MarkerType, Handle, Position, type NodeProps, type Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import { Globe, Server, Lock, Database, Radio, HardDrive, RefreshCw, X, ShieldCheck, Zap } from 'lucide-react';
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

const ACCENT_LEGEND = [
  { label: 'API / Controller', color: 'var(--violet)' },
  { label: 'Service', color: 'var(--sky)' },
  { label: 'Data / Repository', color: 'var(--emerald)' },
  { label: 'DTO', color: 'var(--amber)' },
];

const ICON_MAP: Record<string, typeof Globe> = {
  Globe, Server, Lock, Database, Radio, HardDrive,
};

function TopologyNodeComponent({ data, selected }: NodeProps) {
  const node = data.node as TopologyNode;
  const accentColor = ACCENT_COLORS[node.accent] || 'var(--muted-foreground)';
  const Icon = node.icon;

  return (
    <div className="relative group cursor-pointer" style={{ minWidth: '160px' }}>
      {/* Category halo behind chip */}
      <div className="absolute inset-0 rounded-2xl blur-2xl transition-opacity"
           style={{ background: accentColor, opacity: 'var(--halo-opacity, 0.22)' }} />
      {/* Glass chip */}
      <div className="relative flex items-center gap-3 rounded-2xl border px-3 py-2.5 backdrop-blur-xl transition-all"
        style={{
          background: 'color-mix(in oklch, var(--card) 70%, transparent)',
          borderColor: selected ? accentColor : 'var(--border)',
          boxShadow: selected ? `0 0 0 1px ${accentColor}, 0 4px 16px rgba(0,0,0,0.06)` : '0 1px 2px rgba(0,0,0,0.04)',
        }}
      >
        <Handle type="target" position={Position.Left} style={{ opacity: 0 }} />
        <div className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
          style={{ background: 'var(--secondary)' }}>
          <Icon size={14} style={{ color: accentColor }} />
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5 truncate text-[11px] font-semibold" style={{ color: 'var(--foreground)' }}>
            <span className="h-1.5 w-1.5 rounded-full flex-shrink-0" style={{ background: accentColor }} />
            {node.label}
          </div>
          <div className="truncate text-[9px] uppercase tracking-wide" style={{ color: 'var(--muted-foreground)' }}>
            {node.tech} · {node.requests}
          </div>
        </div>
        <Handle type="source" position={Position.Right} style={{ opacity: 0 }} />
      </div>
    </div>
  );
}

const nodeTypes = { topologyNode: TopologyNodeComponent };

function buildSystemNodes(model: any) {
  const entities = model?.entities || {};
  const types = [
    { key: 'controllers', accent: 'violet', icon: 'Server', label: 'API' },
    { key: 'services', accent: 'sky', icon: 'Lock', label: 'Service' },
    { key: 'repositories', accent: 'emerald', icon: 'Data' },
    { key: 'dtos', accent: 'amber', icon: 'HardDrive', label: 'DTO' },
  ];
  
  const nodes: TopologyNode[] = [];
  const positions: Record<string, { x: number; y: number }> = {};
  const edges: Edge[] = [];
  let col = 0;
  
  types.forEach((t) => {
    const items = entities[t.key] || [];
    if (items.length === 0) return;
    items.slice(0, 6).forEach((item: any, i: number) => {
      const id = `sys_${item.name || `${t.key}_${i}`}`.replace(/[^a-zA-Z0-9_]/g, '_');
      
      const methodsVal = item.methods;
      const methodsCount = Array.isArray(methodsVal) 
        ? methodsVal.length 
        : (parseInt(methodsVal) || 0);

      nodes.push({
        id, label: item.name || id, tech: t.key.slice(0, -1).toUpperCase(),
        icon: ICON_MAP[t.icon] || Server, accent: t.accent,
        description: item.package || `${t.key} component`,
        health: Math.max(50, 95 - (item.complexity || 0)),
        requests: `${item.LOC || 0} LOC`,
        latency: `${methodsCount} methods`,
        dependencies: item.dependencies || [],
      });
      positions[id] = { x: 40 + col * 200, y: 30 + i * 70 };
    });
    col++;
  });
  
  types.forEach((t) => {
    const items = entities[t.key] || [];
    items.slice(0, 6).forEach((item: any) => {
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

export function TopologyCard({ model }: { model?: AnalysisModel }) {
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  const { t } = useTranslation();
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  const { nodes, edges, positions } = useMemo(() => buildSystemNodes(model), [model]);

  const selectedNode = useMemo(() => {
    return nodes.find((n) => n.id === selectedNodeId) || null;
  }, [selectedNodeId, nodes]);

  const rfNodes = useMemo(() => {
    return nodes.map((n) => ({
      id: n.id,
      type: 'topologyNode',
      position: positions[n.id] ?? { x: 0, y: 0 },
      data: { node: n },
      selected: selectedNodeId === n.id,
    }));
  }, [selectedNodeId, nodes, positions]);

  const defaultEdgeOptions = {
    style: { stroke: 'var(--border-strong)', strokeWidth: 1.5 },
    markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--border-strong)', width: 12, height: 12 },
  };

  const handleNodeClick = (_event: React.MouseEvent, node: any) => {
    setSelectedNodeId(node.id);
  };

  const handlePaneClick = () => {
    setSelectedNodeId(null);
  };

  return (
    <div className="flex flex-col rounded-2xl overflow-hidden h-full relative"
      style={{
        background: 'color-mix(in oklch, var(--card) 70%, transparent)',
        backdropFilter: 'blur(16px)',
        WebkitBackdropFilter: 'blur(16px)',
        border: '1px solid var(--border)',
        boxShadow: '0 8px 30px rgba(0,0,0,.12)'
      }}
    >
      <div className="absolute -top-24 -left-24 h-72 w-72 opacity-[var(--halo-opacity,0.22)] blur-3xl rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--halo-violet, var(--violet)) 0%, transparent 70%)' }} />
      <div className="absolute -bottom-24 -right-24 h-72 w-72 opacity-[var(--halo-opacity,0.22)] blur-3xl rounded-full pointer-events-none"
        style={{ background: 'radial-gradient(circle, var(--halo-cyan, var(--sky)) 0%, transparent 70%)' }} />
      
      {/* Header */}
      <div className="flex items-center justify-between px-4 py-3 relative z-[1]" style={{ borderBottom: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5">
            <Zap size={14} style={{ color: 'var(--violet)' }} />
            <span className="text-xs font-semibold" style={{ color: 'var(--foreground)' }}>
              {t.get('topologyView.title', 'Architecture Topology')}
            </span>
          </div>
          <span className="flex items-center gap-1 text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: 'color-mix(in oklch, var(--emerald) 15%, transparent)', color: 'var(--emerald)' }}>
            <span className="w-1 h-1 rounded-full bg-current animate-pulse" />LIVE
          </span>
        </div>
      </div>

      {/* Main Content Area: Split ReactFlow / Side Panel */}
      <div className="flex flex-1 min-h-0 relative z-[1]">
        {nodes.length === 0 ? (
          <div className="flex-1 flex items-center justify-center" style={{ height: 320 }}>
            <span className="text-xs" style={{ color: 'var(--muted-foreground)' }}>No topology data</span>
          </div>
        ) : (
          <div className="flex-1 flex min-h-0">
            {/* ReactFlow Canvas */}
            <div className="flex-1 relative h-full">
              <ReactFlow
                nodes={rfNodes}
                edges={edges}
                nodeTypes={nodeTypes}
                defaultEdgeOptions={defaultEdgeOptions}
                onNodeClick={handleNodeClick}
                onPaneClick={handlePaneClick}
                fitView
                fitViewOptions={{ padding: 0.15 }}
                minZoom={0.4}
                maxZoom={1.5}
                proOptions={{ hideAttribution: true }}
              >
                <Controls showInteractive={false} className="bg-[var(--surface)] border border-[var(--border)] shadow-md" />
                <Background variant={BackgroundVariant.Dots} gap={16} size={1} style={{ fill: 'var(--border)' }} />
              </ReactFlow>
            </div>

            {/* Compact Selected Node Details panel inside the card */}
            {selectedNode && (
              <div 
                className="w-64 border-l p-4 flex flex-col gap-4 overflow-y-auto animate-in fade-in slide-in-from-right-4 duration-300"
                style={{ 
                  background: 'var(--surface)', 
                  borderColor: 'var(--border)',
                  boxShadow: `-4px 0 16px rgba(0,0,0,0.06)`
                }}
              >
                <div className="flex items-start justify-between">
                  <div>
                    <span className="text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 rounded-full" style={{
                      backgroundColor: `color-mix(in oklch, ${ACCENT_COLORS[selectedNode.accent]} 12%, transparent)`,
                      color: ACCENT_COLORS[selectedNode.accent]
                    }}>
                      {selectedNode.tech}
                    </span>
                    <h3 className="text-sm font-bold mt-1 text-[var(--foreground)] truncate max-w-[170px]">{selectedNode.label}</h3>
                  </div>
                  <button 
                    onClick={() => setSelectedNodeId(null)}
                    className="p-1 rounded hover:bg-[var(--surface-muted)] text-[var(--muted-foreground)]"
                  >
                    <X size={12} />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded p-2 border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                    <span className="text-[9px] font-bold block" style={{ color: 'var(--muted-foreground)' }}>LOAD</span>
                    <span className="text-xs font-black text-[var(--foreground)]">{selectedNode.requests}</span>
                  </div>
                  <div className="rounded p-2 border" style={{ background: 'var(--surface-muted)', borderColor: 'var(--border)' }}>
                    <span className="text-[9px] font-bold block" style={{ color: 'var(--muted-foreground)' }}>METHODS</span>
                    <span className="text-xs font-black text-[var(--foreground)]">{selectedNode.latency}</span>
                  </div>
                </div>

                {/* Health Index */}
                <div className="space-y-1">
                  <div className="flex justify-between text-[9px] font-bold">
                    <span style={{ color: 'var(--muted-foreground)' }}>Health</span>
                    <span style={{ color: selectedNode.health >= 90 ? 'var(--emerald)' : 'var(--coral)' }}>{selectedNode.health}%</span>
                  </div>
                  <div className="h-1 w-full rounded-full" style={{ background: 'var(--surface-muted)' }}>
                    <div className="h-full rounded-full" style={{ width: `${selectedNode.health}%`, backgroundColor: selectedNode.health >= 90 ? 'var(--emerald)' : 'var(--coral)' }} />
                  </div>
                </div>

                {/* Dependencies list */}
                <div className="flex-1 space-y-2 border-t pt-2" style={{ borderColor: 'var(--border)' }}>
                  <span className="text-[9px] font-bold uppercase tracking-wider block" style={{ color: 'var(--muted-foreground)' }}>
                    Dependencies
                  </span>
                  {selectedNode.dependencies.length > 0 ? (
                    <div className="flex flex-wrap gap-1">
                      {selectedNode.dependencies.map((depId) => {
                        const depNode = nodes.find(n => n.id === `sys_${depId}`);
                        return (
                          <button
                            key={depId}
                            onClick={() => setSelectedNodeId(`sys_${depId}`)}
                            className="text-[8px] font-bold px-1.5 py-0.5 rounded border hover:border-[var(--violet)] transition-colors truncate max-w-[180px]"
                            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                          >
                            {depNode ? depNode.label : depId}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <span className="text-[8px] text-[var(--muted-foreground)] block">No dependencies mapped.</span>
                  )}
                </div>

                <button 
                  onClick={() => setActiveSection('risks')}
                  className="btn-primary w-full py-1 text-[10px] flex items-center justify-center gap-1 mt-auto"
                >
                  <ShieldCheck size={11} />
                  <span>Inspect Audit Smells</span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Footer / Legend */}
      <div className="flex items-center justify-between px-4 py-2 relative z-[1]" style={{ borderTop: '1px solid var(--border)', background: 'var(--surface-muted)' }}>
        <div className="flex items-center gap-2 flex-wrap">
          {ACCENT_LEGEND.map(({ label, color }) => (
            <div key={label} className="flex items-center gap-1">
              <div className="w-1.5 h-1.5 rounded-full" style={{ background: color }} />
              <span className="text-[9px] font-medium" style={{ color: 'var(--muted-foreground)' }}>{label}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-3">
          <span className="text-[9px] font-medium px-1.5 py-0.5 rounded" style={{ background: 'var(--surface)', color: 'var(--muted-foreground)', border: '1px solid var(--border)' }}>
            {nodes.length} nodes · {edges.length} connections
          </span>
          <button onClick={() => setAutoRefresh(!autoRefresh)} className="flex items-center gap-1 text-[9px] font-semibold transition-colors" style={{ color: autoRefresh ? 'var(--emerald)' : 'var(--muted-foreground)' }}>
            <RefreshCw size={10} className={autoRefresh ? 'animate-spin' : ''} />
            Auto
          </button>
        </div>
      </div>
    </div>
  );
}
