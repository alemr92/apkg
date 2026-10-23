import { useState, useMemo, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Search, Grid3X3, List, Share2, Server } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactFlow, { Background, BackgroundVariant, Controls, MarkerType, type Node, type Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import type { AnalysisModel } from '@/types';
import { DataTable2026 } from '../ui/DataTable2026.tsx';
import { Drawer2026, DrawerSection } from '../ui/Drawer2026.tsx';

interface ServicesViewProps {
  model: AnalysisModel;
}

type ViewMode = 'grid' | 'table' | 'graph';

const TAB_LABELS = ['Overview', 'Endpoints', 'Dependencies', 'Metrics'];

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.3, ease: 'easeOut' } },
};

// This is a static risk indicator, not runtime health. APKG does not connect
// to the running services.
function serviceRisk(service: any): 'low' | 'medium' | 'high' {
  const risk = service.risks?.length || 0;
  if (risk > 3) return 'high';
  if (risk > 0) return 'medium';
  return 'low';
}

function riskColor(level: 'low' | 'medium' | 'high'): string {
  return level === 'low' ? 'var(--emerald)' : level === 'medium' ? 'var(--amber)' : 'var(--coral)';
}

function domainColor(i: number): string {
  const colors = ['var(--sky)', 'var(--teal)', 'var(--violet)', 'var(--emerald)', 'var(--amber)'];
  return colors[i % colors.length]!;
}

function ServiceGraphNode({ data }: { data?: any }) {
  const st = data?.status || 'low';
  const statusColor = riskColor(st);
  const color = data?.color || 'var(--violet)';
  return (
    <div className="rounded-xl px-3 py-2 text-xs font-semibold shadow-md cursor-pointer transition-shadow hover:shadow-lg"
      style={{
        background: 'var(--surface)',
        border: `2px solid ${color}`,
        color: 'var(--foreground)',
      }}>
      <div className="flex items-center gap-1.5">
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor }} />
        {data?.label || 'Service'}
      </div>
    </div>
  );
}

const nodeTypes = { serviceNode: ServiceGraphNode };

export function ServicesView({ model }: ServicesViewProps) {
  const [viewMode, setViewMode] = useState<ViewMode>('grid');
  const [search, setSearch] = useState('');
  const [drawerService, setDrawerService] = useState<any>(null);
  const [drawerTab, setDrawerTab] = useState(0);
  const navigate = useNavigate();
  const { projectId = 'ecommerce-api', snapshotId = 'latest' } = useParams();

  const handleServiceClick = useCallback((svc: any) => {
    navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${svc.name}`);
  }, [navigate, projectId, snapshotId]);

  const entities = useMemo(() => {
    const raw: Record<string, any[]> = (model?.entities ?? {}) as any;
    const all: any[] = [];
    for (const key of Object.keys(raw)) {
      const items = Array.isArray(raw[key]) ? raw[key] : [];
      all.push(...items.map((e: any) => ({ ...e, _category: key })));
    }
    return all;
  }, [model]);

  const filtered = useMemo(() => {
    if (!search.trim()) return entities;
    const q = search.toLowerCase();
    return entities.filter((e: any) =>
      (e.name || '').toLowerCase().includes(q) ||
      (e.stereotype || '').toLowerCase().includes(q) ||
      (e._category || '').toLowerCase().includes(q)
    );
  }, [entities, search]);

  const graphNodes: Node[] = useMemo(() => {
    return filtered.slice(0, 30).map((svc: any, i: number) => ({
      id: svc.name || `svc-${i}`,
      type: 'serviceNode',
      position: {
        x: 120 + (i % 6) * 160,
        y: 60 + Math.floor(i / 6) * 100,
      },
      data: {
        label: svc.name || 'Service',
        status: serviceRisk(svc),
        color: domainColor(i),
      },
    }));
  }, [filtered]);

  const graphEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = [];
    filtered.slice(0, 30).forEach((svc: any) => {
      const deps = svc.dependencies || [];
      deps.slice(0, 8).forEach((dep: string) => {
        const targetNode = graphNodes.find((n) => n.id === dep);
        if (targetNode) {
          edges.push({
            id: `e-${svc.name}-${dep}`,
            source: svc.name,
            target: dep,
            type: 'smoothstep',
            style: { stroke: 'var(--border)', strokeWidth: 1.5 },
            markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--border)' },
          });
        }
      });
    });
    return edges;
  }, [filtered, graphNodes]);

  const columns = useMemo(() => [
    { key: 'name', label: 'Name', sortable: true, render: (r: any) => (
      <span className="text-sm font-medium" style={{ color: 'var(--foreground)' }}>{r.name || 'Unnamed'}</span>
    )},
    { key: 'stereotype', label: 'Type', sortable: true, render: (r: any) => r.stereotype || r._category || '—' },
    { key: 'layer', label: 'Layer', sortable: true, render: (r: any) => r.layer || '—' },
    { key: 'methods_count', label: 'Methods', sortable: true, render: (r: any) => r.methods?.length || r.methods_count || 0 },
    { key: 'dependencies_count', label: 'Deps', sortable: true, render: (r: any) => r.dependencies?.length || r.dependencies_count || 0 },
    { key: 'status', label: 'Static risk', sortable: false, render: (r: any) => {
      const st = serviceRisk(r);
      const color = riskColor(st);
      return <span style={{ color }} className="text-xs font-semibold">{st} risk</span>;
    }},
  ], []);
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold" style={{ color: 'var(--foreground)' }}>Services</h2>
          <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>{filtered.length} components</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="relative">
            <Search size={13} className="absolute left-2.5 top-1/2 -translate-y-1/2" style={{ color: 'var(--muted-foreground)' }} />
            <input
              className="pl-8 pr-3 py-1.5 rounded-lg text-sm outline-none w-48"
              style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)', color: 'var(--foreground)' }}
              placeholder="Search..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <div className="flex rounded-lg overflow-hidden" style={{ border: '1px solid var(--border)' }}>
            {(['grid', 'table', 'graph'] as ViewMode[]).map((mode) => (
              <button key={mode} onClick={() => setViewMode(mode)}
                className="p-2 transition-colors"
                style={{
                  background: viewMode === mode ? 'var(--surface-muted)' : 'transparent',
                  color: viewMode === mode ? 'var(--foreground)' : 'var(--muted-foreground)',
                }}
                title={mode}>
                {mode === 'grid' ? <Grid3X3 size={15} /> : mode === 'table' ? <List size={15} /> : <Share2 size={15} />}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Empty state */}
      {filtered.length === 0 && (
        <div className="rounded-xl p-12 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
        >
          <p>No services found{search ? ' matching your search' : ''}. Run an analysis to populate service data.</p>
        </div>
      )}

      {/* Grid view */}
      {viewMode === 'grid' && filtered.length > 0 && (
        <motion.div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 lg:grid-cols-3 gap-4"
          initial="hidden" animate="visible"
          variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}>
          {filtered.map((service: any, i: number) => {
            const st = serviceRisk(service);
            const statusColor = riskColor(st);
            const color = domainColor(i);
            return (
              <motion.div
                key={`${service.name || 'svc'}-${i}`}
                variants={itemVariants}
                onClick={() => handleServiceClick(service)}
                className="rounded-2xl p-4 transition-all duration-300 hover:-translate-y-1 cursor-pointer flex flex-col justify-between"
                style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3 w-full">
                    <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: `color-mix(in oklch, ${color} 15%, transparent)`, color }}>
                      <Server size={18} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate" style={{ color: 'var(--foreground)' }}>{service.name || 'Unnamed'}</p>
                      <p className="text-[11px]" style={{ color: 'var(--muted-foreground)' }}>{service.stereotype || service._category || 'Component'}</p>
                    </div>
                    <span className="text-xs font-semibold" style={{ color: statusColor }}>● {st} risk</span>
                  </div>
                </div>
                <div className="flex gap-4 text-xs mb-3" style={{ color: 'var(--muted-foreground)' }}>
                  <span>{service.methods?.length || 0} methods</span>
                  <span>{service.dependencies?.length || 0} deps</span>
                  {service.complexity !== undefined && <span>Complexity: {service.complexity}</span>}
                </div>
                <div className="flex items-end gap-[2px] h-6" aria-hidden="true">
                  {Array.from({ length: 16 }, (_, j) => {
                    const staticSeed = (service.methods?.length || 0) * 7 + (service.dependencies?.length || 0) * 11 + i;
                    return (
                      <div key={j} className="w-[5px] rounded-full"
                        style={{ height: `${20 + ((staticSeed + j * 13) % 70)}%`, background: `color-mix(in oklch, ${color} 35%, transparent)` }} />
                    );
                  })}
                </div>
              </motion.div>
            );
          })}
        </motion.div>
      )}

      {/* Table view */}
      {viewMode === 'table' && filtered.length > 0 && (
        <div className="rounded-xl" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)' }}>
          <DataTable2026 columns={columns} data={filtered} defaultSort={{ key: 'name', dir: 'asc' }} onRowClick={(row) => handleServiceClick(row)} />
        </div>
      )}

      {/* Graph view */}
      {viewMode === 'graph' && filtered.length > 0 && (
        <div className="rounded-xl overflow-hidden" style={{ background: 'var(--surface)', border: '1px solid var(--border)', boxShadow: 'var(--shadow-card)', height: 500 }}>
          <ReactFlow nodes={graphNodes} edges={graphEdges} nodeTypes={nodeTypes} fitView
            onNodeClick={(_e, node) => navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${node.id}`)}
            fitViewOptions={{ padding: 0.15 }} minZoom={0.3} maxZoom={2} proOptions={{ hideAttribution: true }}>
            <Controls showInteractive={false} />
            <Background variant={BackgroundVariant.Dots} gap={16} size={1} style={{ fill: 'var(--border)' }} />
          </ReactFlow>
        </div>
      )}

      {/* Service Drawer */}
      <Drawer2026 open={!!drawerService} onClose={() => setDrawerService(null)} title={drawerService?.name || 'Service'} width={520}>
        {drawerService && (
          <div className="flex flex-col h-full">
            {/* Tabs */}
            <div className="flex gap-1 rounded-lg p-0.5 mb-4" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)', width: 'fit-content' }}>
              {TAB_LABELS.map((label, i) => (
                <button key={label} onClick={() => setDrawerTab(i)}
                  className="px-3 py-1.5 rounded text-[11px] font-semibold transition-all"
                  style={{
                    background: drawerTab === i ? 'var(--surface)' : 'transparent',
                    color: drawerTab === i ? 'var(--foreground)' : 'var(--muted-foreground)',
                    boxShadow: drawerTab === i ? 'var(--shadow-card)' : 'none',
                  }}>
                  {label}
                </button>
              ))}
            </div>

            {/* Overview */}
            {drawerTab === 0 && (
              <div className="space-y-4">
                <DrawerSection label="Type">
                  <span className="text-sm font-medium" style={{ color: 'var(--violet)' }}>{drawerService.stereotype || drawerService._category || 'Component'}</span>
                </DrawerSection>
                <DrawerSection label="Static risk">
                  <span className="text-xs font-semibold" style={{ color: riskColor(serviceRisk(drawerService)) }}>
                    ● {serviceRisk(drawerService)} risk
                  </span>
                </DrawerSection>
                <DrawerSection label="Metrics">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg p-3 text-center" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                      <p className="text-lg font-bold tabular-nums" style={{ color: 'var(--sky)' }}>{drawerService.methods?.length || 0}</p>
                      <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>Methods</p>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                      <p className="text-lg font-bold tabular-nums" style={{ color: 'var(--teal)' }}>{drawerService.dependencies?.length || 0}</p>
                      <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>Dependencies</p>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                      <p className="text-lg font-bold tabular-nums" style={{ color: 'var(--violet)' }}>{drawerService.complexity || 0}</p>
                      <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>Complexity</p>
                    </div>
                    <div className="rounded-lg p-3 text-center" style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                      <p className="text-lg font-bold tabular-nums" style={{ color: 'var(--amber)' }}>{drawerService.coupling || 0}</p>
                      <p className="text-[10px]" style={{ color: 'var(--muted-foreground)' }}>Coupling</p>
                    </div>
                  </div>
                </DrawerSection>
                {drawerService.layer && (
                  <DrawerSection label="Layer">
                    <p className="text-sm" style={{ color: 'var(--foreground)' }}>{drawerService.layer}</p>
                  </DrawerSection>
                )}
                {drawerService.risks && drawerService.risks.length > 0 && (
                  <DrawerSection label={`Risks (${drawerService.risks.length})`}>
                    <div className="space-y-1.5">
                      {drawerService.risks.map((r: any, i: number) => (
                        <div key={i} className="text-xs px-2 py-1 rounded"
                          style={{ background: `color-mix(in oklch, var(--coral) 8%, transparent)`, color: 'var(--muted-foreground)' }}>
                          {r.description || r.type || 'Risk'}
                        </div>
                      ))}
                    </div>
                  </DrawerSection>
                )}
              </div>
            )}

            {/* Endpoints */}
            {drawerTab === 1 && (
              <div>
                {(drawerService.endpoints && drawerService.endpoints.length > 0) ? (
                  <div className="space-y-1.5">
                    {drawerService.endpoints.map((ep: any, i: number) => {
                      const method = (ep.method || ep.httpMethod || 'GET').toUpperCase();
                      const methodColor = method === 'GET' ? 'var(--emerald)' : method === 'POST' ? 'var(--sky)' : method === 'PUT' ? 'var(--amber)' : method === 'DELETE' ? 'var(--coral)' : 'var(--muted-foreground)';
                      return (
                        <div key={i} className="flex items-center gap-2 rounded-lg p-2 text-xs"
                          style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                          <span className="font-bold px-1.5 py-0.5 rounded text-[10px] font-mono" style={{ background: `color-mix(in oklch, ${methodColor} 15%, transparent)`, color: methodColor }}>
                            {method}
                          </span>
                          <span className="font-mono" style={{ color: 'var(--foreground)' }}>{ep.path || ep.route || '/'}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>No endpoints recorded</p>
                )}
              </div>
            )}

            {/* Dependencies */}
            {drawerTab === 2 && (
              <div>
                {(drawerService.dependencies && drawerService.dependencies.length > 0) ? (
                  <div className="space-y-1.5">
                    {drawerService.dependencies.map((dep: any, i: number) => (
                      <div key={i} className="flex items-center gap-2 rounded-lg p-2 text-xs font-mono"
                        style={{ background: `color-mix(in oklch, var(--violet) 6%, transparent)`, border: '1px solid var(--border)', color: 'var(--foreground)' }}>
                        <Share2 size={12} style={{ color: 'var(--violet)' }} />
                        {typeof dep === 'string' ? dep : dep.name || dep}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>No dependencies recorded</p>
                )}
              </div>
            )}

            {/* Metrics */}
            {drawerTab === 3 && (
              <div className="space-y-4">
                <DrawerSection label="Complexity snapshot">
                  <div className="flex items-end gap-[2px] h-20" aria-hidden="true">
                    {Array.from({ length: 24 }, (_, j) => {
                      const complexity = Number(drawerService.complexity || 0);
                      return (
                        <div key={j} className="flex-1 rounded-t-sm"
                          style={{ height: `${15 + ((complexity + j * 7) % 80)}%`, background: `color-mix(in oklch, var(--violet) 35%, transparent)` }} />
                      );
                    })}
                  </div>
                  <p className="text-[10px] mt-1" style={{ color: 'var(--muted-foreground)' }}>
                    Static value: {drawerService.complexity ?? 'not measured'}. No historical measurements are available.
                  </p>
                </DrawerSection>
                <DrawerSection label="Method Details">
                  {drawerService.methods && drawerService.methods.length > 0 ? (
                    <div className="space-y-1">
                      {drawerService.methods.slice(0, 10).map((m: any, i: number) => {
                        const name = typeof m === 'string' ? m : m.name || `method_${i}`;
                        const complexity = typeof m === 'object' ? m.complexity : undefined;
                        return (
                          <div key={i} className="flex items-center justify-between rounded px-2 py-1 text-xs"
                            style={{ background: 'var(--surface-muted)', border: '1px solid var(--border)' }}>
                            <span className="font-mono" style={{ color: 'var(--foreground)' }}>{name}</span>
                            {complexity !== undefined && (
                              <span className="font-bold tabular-nums" style={{ color: complexity > 7 ? 'var(--coral)' : complexity > 4 ? 'var(--amber)' : 'var(--emerald)' }}>
                                {complexity}
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm" style={{ color: 'var(--muted-foreground)' }}>No method details</p>
                  )}
                </DrawerSection>
              </div>
            )}
          </div>
        )}
      </Drawer2026>
    </div>
  );
}
