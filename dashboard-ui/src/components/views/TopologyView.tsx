import { useMemo, useRef, useState } from 'react';
import ReactFlow, {
  Controls,
  Background,
  BackgroundVariant,
  MarkerType,
  type Edge,
} from 'reactflow';
import 'reactflow/dist/style.css';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { DiagramExportControls } from '@/components/ui/DiagramExportControls';
import { downloadFlowAsPng } from '@/lib/diagramExport';
import {
  buildComponentNodes,
  buildLayerNodes,
  buildSystemNodes,
  computeBlastRadius,
} from './topology/graph';
import { TopologyNodeComponent } from './topology/TopologyNode';
import { NodeDetailPanel } from './topology/NodeDetailPanel';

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
  const componentData = useMemo(() => buildComponentNodes(model), [model]);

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
    return computeBlastRadius(selectedNodeId, currentEdges as Edge[]);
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
          <NodeDetailPanel
            node={selectedNode}
            allNodes={currentNodes}
            blastRadiusActive={blastRadiusActive}
            impactedNodes={impactedNodes}
            blastHops={blastHops}
            onClose={() => setSelectedNodeId(null)}
            onToggleBlastRadius={() => setBlastRadiusActive((prev) => !prev)}
            onSelectNode={setSelectedNodeId}
            onViewRisks={() => setActiveSection('risks')}
          />
        )}
      </div>
    </div>
  );
}
