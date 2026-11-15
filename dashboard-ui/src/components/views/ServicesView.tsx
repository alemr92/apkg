import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Search, Grid3X3, List, Share2, Server } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import ReactFlow, { Background, BackgroundVariant, Controls, MarkerType, type Node, type Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import type { AnalysisModel } from '@/types';
import { Drawer2026, DrawerSection } from '../ui/Drawer2026.tsx';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { computeVirtualWindow } from '@/lib/virtualRows';

const TABLE_ROW_HEIGHT = 37;
const TABLE_VIEWPORT_HEIGHT = 520;
const TABLE_OVERSCAN = 6;

interface ServicesViewProps {
  model: AnalysisModel;
}

type ViewMode = 'grid' | 'table' | 'graph';
type RiskLevel = 'high' | 'medium' | 'low' | 'none';

const TAB_LABELS = ['Resumen', 'Endpoints', 'Dependencias', 'Detalle'];

const CATEGORY_LABELS: Record<string, string> = {
  controllers: 'Controlador',
  services: 'Servicio',
  repositories: 'Repositorio',
  dtos: 'DTO',
  configs: 'Configuración',
  mappers: 'Mapper',
};

const STEREOTYPE_LABELS: Record<string, string> = {
  restcontroller: 'Controlador',
  controller: 'Controlador',
  service: 'Servicio',
  repository: 'Repositorio',
  dto: 'DTO',
  entity: 'Entidad',
  configuration: 'Configuración',
  component: 'Componente',
};

function displayType(entity: any): string {
  const raw = entity?.stereotype || CATEGORY_LABELS[entity?._category] || 'Componente';
  return STEREOTYPE_LABELS[String(raw).toLowerCase()] || raw;
}

function entityLoc(entity: any): number {
  const span = entity?.source_span;
  if (span?.start_line && span?.end_line) {
    return Math.max(0, span.end_line - span.start_line + 1);
  }
  return entity?.lines_of_code || 0;
}

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.25, ease: 'easeOut' } },
};

function riskColor(level: RiskLevel): string {
  if (level === 'high') return 'var(--coral)';
  if (level === 'medium') return 'var(--gold)';
  if (level === 'low') return 'var(--teal)';
  return 'var(--faint-foreground)';
}

function riskLabel(level: RiskLevel): string {
  if (level === 'high') return 'Riesgo alto';
  if (level === 'medium') return 'Riesgo medio';
  if (level === 'low') return 'Riesgo bajo';
  return 'Sin hallazgos';
}

function domainColor(index: number): string {
  const colors = ['var(--sky)', 'var(--teal)', 'var(--gold)', 'var(--rose)', 'var(--emerald)'];
  return colors[index % colors.length]!;
}

function ServiceGraphNode({ data }: { data?: any }) {
  const color = data?.color || 'var(--gold)';
  return (
    <div
      className="cursor-pointer rounded-xl border-2 bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] shadow-md transition-shadow hover:shadow-lg"
      style={{ borderColor: color }}
    >
      <div className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: riskColor(data?.status || 'none') }} />
        {data?.label || 'Componente'}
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

  const smellsByEntity = useMemo(() => {
    const map = new Map<string, RiskLevel>();
    const smells = (model as any)?.smell_analysis?.smells;
    if (!Array.isArray(smells)) return map;
    for (const smell of smells) {
      const entity = String(smell.entity || '').split('.')[0];
      if (!entity) continue;
      const severity = smell.severity;
      const current = map.get(entity) || 'none';
      const next: RiskLevel =
        severity === 'critical' ? 'high' : severity === 'high' ? 'medium' : 'low';
      const rank: Record<RiskLevel, number> = { none: 0, low: 1, medium: 2, high: 3 };
      if (rank[next] > rank[current]) map.set(entity, next);
    }
    return map;
  }, [model]);

  const entities = useMemo(() => {
    const raw: Record<string, any[]> = (model?.entities ?? {}) as any;
    const all: any[] = [];
    for (const key of Object.keys(raw)) {
      const items = Array.isArray(raw[key]) ? raw[key] : [];
      all.push(...items.map((entity: any) => ({ ...entity, _category: key })));
    }
    return all;
  }, [model]);

  const filtered = useMemo(() => {
    if (!search.trim()) return entities;
    const query = search.toLowerCase();
    return entities.filter(
      (entity: any) =>
        (entity.name || '').toLowerCase().includes(query) ||
        (entity.stereotype || '').toLowerCase().includes(query) ||
        (CATEGORY_LABELS[entity._category] || entity._category || '').toLowerCase().includes(query),
    );
  }, [entities, search]);

  const [tableScrollTop, setTableScrollTop] = useState(0);
  const tableScrollerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setTableScrollTop(0);
    if (tableScrollerRef.current) {
      tableScrollerRef.current.scrollTop = 0;
    }
  }, [search]);

  const tableWindow = useMemo(
    () =>
      computeVirtualWindow({
        count: filtered.length,
        rowHeight: TABLE_ROW_HEIGHT,
        viewportHeight: TABLE_VIEWPORT_HEIGHT,
        scrollTop: tableScrollTop,
        overscan: TABLE_OVERSCAN,
      }),
    [filtered.length, tableScrollTop],
  );

  const visibleRows = filtered.slice(tableWindow.start, tableWindow.end);

  const getRisk = useCallback(
    (entity: any): RiskLevel => smellsByEntity.get(entity.name) || 'none',
    [smellsByEntity],
  );

  const handleServiceClick = useCallback(
    (service: any) => {
      navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${service.name}`);
    },
    [navigate, projectId, snapshotId],
  );

  const graphNodes: Node[] = useMemo(
    () =>
      filtered.slice(0, 30).map((service: any, index: number) => ({
        id: service.name || `svc-${index}`,
        type: 'serviceNode',
        position: { x: 120 + (index % 6) * 170, y: 60 + Math.floor(index / 6) * 110 },
        data: {
          label: service.name || 'Componente',
          status: getRisk(service),
          color: domainColor(index),
        },
      })),
    [filtered, getRisk],
  );

  const graphEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = [];
    filtered.slice(0, 30).forEach((service: any) => {
      const deps = service.dependencies || [];
      deps.slice(0, 8).forEach((dep: string) => {
        const depName = dep.split('.').pop();
        const targetNode = graphNodes.find((node) => node.id === depName);
        if (targetNode) {
          edges.push({
            id: `e-${service.name}-${depName}`,
            source: service.name,
            target: depName,
            type: 'smoothstep',
            style: { stroke: 'var(--border-strong)', strokeWidth: 1.5 },
            markerEnd: { type: MarkerType.ArrowClosed, color: 'var(--border-strong)' },
          });
        }
      });
    });
    return edges;
  }, [filtered, graphNodes]);

  const renderGrid = () => (
    <motion.div
      className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
      initial="hidden"
      animate="visible"
      variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.04 } } }}
    >
      {filtered.map((service: any, index: number) => {
        const risk = getRisk(service);
        const color = domainColor(index);
        return (
          <motion.button
            key={`${service.name || 'svc'}-${index}`}
            type="button"
            variants={itemVariants}
            onClick={() => handleServiceClick(service)}
            className="premium-card flex flex-col gap-4 p-4 text-left transition-transform hover:-translate-y-0.5"
          >
            <div className="flex items-start gap-3">
              <div
                className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl"
                style={{ background: `color-mix(in oklch, ${color} 14%, transparent)`, color }}
              >
                <Server size={18} aria-hidden="true" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-semibold text-[var(--foreground)]">{service.name || 'Sin nombre'}</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  {displayType(service)}
                </p>
              </div>
              <span className="text-[11px] font-semibold" style={{ color: riskColor(risk) }}>
                {riskLabel(risk)}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">
              <span>{service.methods?.length || 0} métodos</span>
              <span>{service.dependencies?.length || 0} dependencias</span>
              {entityLoc(service) ? <span>{entityLoc(service)} LOC</span> : null}
            </div>
          </motion.button>
        );
      })}
    </motion.div>
  );

  const renderTable = () => (
    <PremiumCard className="overflow-hidden">
      <div
        ref={tableScrollerRef}
        className="max-h-[520px] overflow-auto"
        onScroll={(event) => setTableScrollTop(event.currentTarget.scrollTop)}
      >
        <table
          className="w-full border-collapse text-xs"
          aria-rowcount={filtered.length + 1}
        >
          <thead className="sticky top-0 z-10" style={{ background: 'var(--surface)' }}>
            <tr className="border-b border-[var(--border)]">
              {['Nombre', 'Tipo', 'Métodos', 'Dependencias', 'LOC', 'Riesgo estático'].map((label) => (
                <th key={label} className="px-4 py-2.5 text-left text-[11px] font-semibold text-[var(--muted-foreground)]">
                  {label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {tableWindow.topPadding > 0 && (
              <tr aria-hidden="true" style={{ height: tableWindow.topPadding }}>
                <td colSpan={6} style={{ padding: 0, border: 0 }} />
              </tr>
            )}
            {visibleRows.map((service: any, offset: number) => {
              const risk = getRisk(service);
              const rowIndex = tableWindow.start + offset;
              return (
                <tr
                  key={`${service._category || 'entity'}-${service.name || 'row'}-${rowIndex}`}
                  aria-rowindex={rowIndex + 2}
                  onClick={() => handleServiceClick(service)}
                  style={{ height: TABLE_ROW_HEIGHT }}
                  className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-muted)]"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 font-medium text-[var(--foreground)]">{service.name}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-[var(--muted-foreground)]">
                    {displayType(service)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">{service.methods?.length || 0}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">
                    {service.dependencies?.length || 0}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">{entityLoc(service)}</td>
                  <td className="whitespace-nowrap px-4 py-2.5 font-semibold" style={{ color: riskColor(risk) }}>
                    {riskLabel(risk)}
                  </td>
                </tr>
              );
            })}
            {tableWindow.bottomPadding > 0 && (
              <tr aria-hidden="true" style={{ height: tableWindow.bottomPadding }}>
                <td colSpan={6} style={{ padding: 0, border: 0 }} />
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </PremiumCard>
  );

  const renderGraph = () => (
    <PremiumCard className="h-[520px] overflow-hidden p-0">
      <div
        className="h-full w-full"
        role="group"
        aria-label="Grafo interactivo de servicios"
      >
        <ReactFlow
          nodes={graphNodes}
          edges={graphEdges}
          nodeTypes={nodeTypes}
          nodesFocusable
          edgesFocusable
          fitView
          onNodeClick={(_event, node) =>
            navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${node.id}`)
          }
          fitViewOptions={{ padding: 0.15 }}
          minZoom={0.3}
          maxZoom={2}
          proOptions={{ hideAttribution: true }}
        >
          <Controls showInteractive={false} />
          <Background variant={BackgroundVariant.Dots} gap={16} size={1} style={{ fill: 'var(--border)' }} />
        </ReactFlow>
      </div>
    </PremiumCard>
  );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Arquitectura"
        title="Servicios y componentes"
        description="Entidades detectadas en el análisis, con su tipo, tamaño y hallazgos estáticos asociados."
        meta={<span className="text-xs text-[var(--muted-foreground)]">{filtered.length} de {entities.length} componentes</span>}
      />

      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-[200px] flex-1 sm:max-w-xs">
          <Search
            size={14}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
            aria-hidden="true"
          />
          <input
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] py-2 pl-8 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
            placeholder="Buscar componentes..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label="Buscar componentes"
          />
        </div>
        <div className="flex overflow-hidden rounded-lg border border-[var(--border)]" role="group" aria-label="Modo de vista">
          {(
            [
              { mode: 'grid' as ViewMode, label: 'Cuadrícula', icon: Grid3X3 },
              { mode: 'table' as ViewMode, label: 'Tabla', icon: List },
              { mode: 'graph' as ViewMode, label: 'Grafo', icon: Share2 },
            ] as const
          ).map(({ mode, label, icon: Icon }) => (
            <button
              key={mode}
              type="button"
              onClick={() => setViewMode(mode)}
              className="p-2 transition-colors"
              style={{
                background: viewMode === mode ? 'var(--surface-muted)' : 'transparent',
                color: viewMode === mode ? 'var(--foreground)' : 'var(--muted-foreground)',
              }}
              title={label}
              aria-label={label}
              aria-pressed={viewMode === mode}
            >
              <Icon size={15} aria-hidden="true" />
            </button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title="Sin componentes"
          description={search ? 'Ningún componente coincide con la búsqueda.' : 'Ejecuta un análisis para poblar los componentes.'}
          icon={<Server size={20} aria-hidden="true" />}
        />
      ) : viewMode === 'grid' ? (
        renderGrid()
      ) : viewMode === 'table' ? (
        renderTable()
      ) : (
        renderGraph()
      )}

      <Drawer2026 open={!!drawerService} onClose={() => setDrawerService(null)} title={drawerService?.name || 'Componente'} width={520}>
        {drawerService && (
          <div className="flex h-full flex-col">
            <div className="mb-4 flex w-fit gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
              {TAB_LABELS.map((label, index) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setDrawerTab(index)}
                  className="rounded px-3 py-1.5 text-[11px] font-semibold transition-colors"
                  style={{
                    background: drawerTab === index ? 'var(--surface)' : 'transparent',
                    color: drawerTab === index ? 'var(--foreground)' : 'var(--muted-foreground)',
                    boxShadow: drawerTab === index ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  {label}
                </button>
              ))}
            </div>

            {drawerTab === 0 && (
              <div className="space-y-4">
                <DrawerSection label="Tipo">
                  <span className="text-sm font-medium text-[var(--gold)]">
                    {displayType(drawerService)}
                  </span>
                </DrawerSection>
                <DrawerSection label="Riesgo estático">
                  <StatusPill tone={getRisk(drawerService) === 'high' ? 'coral' : getRisk(drawerService) === 'medium' ? 'gold' : getRisk(drawerService) === 'low' ? 'teal' : 'neutral'}>
                    {riskLabel(getRisk(drawerService))}
                  </StatusPill>
                </DrawerSection>
                <DrawerSection label="Métricas">
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: drawerService.methods?.length || 0, label: 'Métodos', color: 'var(--sky)' },
                      { value: drawerService.dependencies?.length || 0, label: 'Dependencias', color: 'var(--teal)' },
                      { value: entityLoc(drawerService), label: 'Líneas de código', color: 'var(--gold)' },
                      { value: drawerService.fields?.length || 0, label: 'Campos', color: 'var(--rose)' },
                    ].map((metric) => (
                      <div key={metric.label} className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-center">
                        <p className="text-lg font-semibold tabular-nums" style={{ color: metric.color }}>
                          {metric.value}
                        </p>
                        <p className="text-[10px] text-[var(--muted-foreground)]">{metric.label}</p>
                      </div>
                    ))}
                  </div>
                </DrawerSection>
                {drawerService.package && (
                  <DrawerSection label="Paquete">
                    <p className="break-all font-mono text-xs text-[var(--foreground)]">{drawerService.package}</p>
                  </DrawerSection>
                )}
              </div>
            )}

            {drawerTab === 1 && (
              <div>
                {drawerService.endpoints?.length > 0 ? (
                  <div className="space-y-1.5">
                    {drawerService.endpoints.map((endpoint: any, index: number) => {
                      const method = (endpoint.method || endpoint.httpMethod || 'GET').toUpperCase();
                      const methodColor =
                        method === 'GET'
                          ? 'var(--emerald)'
                          : method === 'POST'
                            ? 'var(--sky)'
                            : method === 'PUT'
                              ? 'var(--gold)'
                              : method === 'DELETE'
                                ? 'var(--coral)'
                                : 'var(--muted-foreground)';
                      return (
                        <div
                          key={index}
                          className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2 text-xs"
                        >
                          <span
                            className="rounded px-1.5 py-0.5 font-mono text-[10px] font-bold"
                            style={{ background: `color-mix(in oklch, ${methodColor} 15%, transparent)`, color: methodColor }}
                          >
                            {method}
                          </span>
                          <span className="font-mono text-[var(--foreground)]">{endpoint.path || endpoint.route || '/'}</span>
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--muted-foreground)]">Sin endpoints registrados.</p>
                )}
              </div>
            )}

            {drawerTab === 2 && (
              <div>
                {drawerService.dependencies?.length > 0 ? (
                  <div className="space-y-1.5">
                    {drawerService.dependencies.map((dependency: any, index: number) => (
                      <div
                        key={index}
                        className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-2 font-mono text-xs text-[var(--foreground)]"
                      >
                        <Share2 size={12} className="text-[var(--gold)]" aria-hidden="true" />
                        {typeof dependency === 'string' ? dependency : dependency.name || dependency}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-[var(--muted-foreground)]">Sin dependencias registradas.</p>
                )}
              </div>
            )}

            {drawerTab === 3 && (
              <div className="space-y-4">
                <DrawerSection label="Métricas de acoplamiento">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-center">
                      <p className="text-lg font-semibold tabular-nums text-[var(--sky)]">
                        {drawerService.coupling_metrics?.fan_in ?? 0}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Fan-in</p>
                    </div>
                    <div className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-center">
                      <p className="text-lg font-semibold tabular-nums text-[var(--rose)]">
                        {drawerService.coupling_metrics?.fan_out ?? 0}
                      </p>
                      <p className="text-[10px] text-[var(--muted-foreground)]">Fan-out</p>
                    </div>
                  </div>
                </DrawerSection>
                <DrawerSection label="Métodos">
                  {drawerService.methods?.length > 0 ? (
                    <div className="space-y-1">
                      {drawerService.methods.slice(0, 12).map((method: any, index: number) => {
                        const name = typeof method === 'string' ? method : method.name || `método_${index}`;
                        const loc = typeof method === 'object' ? method.lines_of_code ?? method.loc : undefined;
                        return (
                          <div
                            key={index}
                            className="flex items-center justify-between rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-xs"
                          >
                            <span className="font-mono text-[var(--foreground)]">{name}</span>
                            {loc !== undefined && <span className="tabular-nums text-[var(--muted-foreground)]">{loc} LOC</span>}
                          </div>
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-sm text-[var(--muted-foreground)]">Sin detalle de métodos.</p>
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
