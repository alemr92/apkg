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
import { useTranslation } from '@/hooks/useTranslation';
import { useViewFilters } from '@/hooks/useViewFilters';
import { DiagramExportControls } from '@/components/ui/DiagramExportControls';
import { downloadFlowAsPng } from '@/lib/diagramExport';

const TABLE_ROW_HEIGHT = 37;
const TABLE_VIEWPORT_HEIGHT = 520;
const TABLE_OVERSCAN = 6;

interface ServicesViewProps {
  model: AnalysisModel;
}

type ViewMode = 'grid' | 'table' | 'graph';
type RiskLevel = 'high' | 'medium' | 'low' | 'none';
type Translate = (key: string, fallback?: string) => string;

const DRAWER_TABS = ['summary', 'endpoints', 'dependencies', 'detail'] as const;

const TABLE_HEADERS = ['name', 'type', 'methods', 'dependencies', 'loc', 'risk'] as const;

/**
 * Keep the table readable at 320 px by dropping metadata columns before the
 * name and risk, which are the identifying and actionable fields.
 */
const TABLE_HEADER_CLASS: Record<(typeof TABLE_HEADERS)[number], string> = {
  name: '',
  type: 'hidden sm:table-cell',
  methods: 'hidden sm:table-cell',
  dependencies: 'hidden md:table-cell',
  loc: 'hidden lg:table-cell',
  risk: '',
};

function displayType(entity: any, get: Translate): string {
  const category = entity?._category
    ? get(`servicesView.categories.${entity._category}`, entity._category)
    : '';
  const raw = entity?.stereotype || category || get('servicesView.componentFallback');
  return get(`servicesView.stereotypes.${String(raw).toLowerCase()}`, raw);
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

function riskLabel(level: RiskLevel, get: Translate): string {
  return get(`servicesView.riskLevels.${level}`, level);
}

function domainColor(index: number): string {
  const colors = ['var(--sky)', 'var(--teal)', 'var(--gold)', 'var(--rose)', 'var(--emerald)'];
  return colors[index % colors.length]!;
}

function ServiceGraphNode({ data }: { data?: any }) {
  const { t } = useTranslation();
  const color = data?.color || 'var(--gold)';
  return (
    <div
      className="cursor-pointer rounded-xl border-2 bg-[var(--surface)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] shadow-md transition-shadow hover:shadow-lg"
      style={{ borderColor: color }}
    >
      <div className="flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full" style={{ background: riskColor(data?.status || 'none') }} />
        {data?.label || t.get('servicesView.componentFallback')}
      </div>
    </div>
  );
}

const nodeTypes = { serviceNode: ServiceGraphNode };

export function ServicesView({ model }: ServicesViewProps) {
  const { t } = useTranslation();
  const { state: viewState, setState: setViewFilters } = useViewFilters();
  const viewMode: ViewMode =
    viewState.view === 'table' || viewState.view === 'graph' ? viewState.view : 'grid';
  const setViewMode = (mode: ViewMode) => setViewFilters({ view: mode === 'grid' ? '' : mode });
  const search = viewState.q;
  const setSearch = (value: string) => setViewFilters({ q: value });
  const [drawerService, setDrawerService] = useState<any>(null);
  const [drawerTab, setDrawerTab] = useState(0);
  const navigate = useNavigate();
  const { projectId = 'ecommerce-api', snapshotId = 'latest' } = useParams();
  const graphContainerRef = useRef<HTMLDivElement>(null);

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
        t
          .get(`servicesView.categories.${entity._category}`, entity._category || '')
          .toLowerCase()
          .includes(query),
    );
  }, [entities, search, t]);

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
          label: service.name || t.get('servicesView.componentFallback'),
          status: getRisk(service),
          color: domainColor(index),
        },
      })),
    [filtered, getRisk, t],
  );

  const graphEdges: Edge[] = useMemo(() => {
    const edges: Edge[] = [];
    filtered.slice(0, 30).forEach((service: any) => {
      const deps = service.dependencies || [];
      deps.slice(0, 8).forEach((dep: string) => {
        const depName = dep.split('.').pop() ?? dep;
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
                <p className="truncate text-sm font-semibold text-[var(--foreground)]">{service.name || t.get('servicesView.unnamed')}</p>
                <p className="text-[11px] text-[var(--muted-foreground)]">
                  {displayType(service, t.get)}
                </p>
              </div>
              <span className="text-[11px] font-semibold" style={{ color: riskColor(risk) }}>
                {riskLabel(risk, t.get)}
              </span>
            </div>
            <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--muted-foreground)]">
              <span>{t.replace(t.get('servicesView.methodsCount'), { count: service.methods?.length || 0 })}</span>
              <span>{t.replace(t.get('servicesView.dependenciesCount'), { count: service.dependencies?.length || 0 })}</span>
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
              {TABLE_HEADERS.map((key) => (
                <th
                  key={key}
                  className={`px-2.5 py-2.5 text-left text-[11px] font-semibold text-[var(--muted-foreground)] sm:px-4 ${TABLE_HEADER_CLASS[key]}`}
                >
                  {t.get(`servicesView.tableHeaders.${key}`)}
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
                  <td className="whitespace-nowrap px-2.5 py-2.5 font-medium text-[var(--foreground)] sm:px-4">{service.name}</td>
                  <td className="hidden whitespace-nowrap px-2.5 py-2.5 text-[var(--muted-foreground)] sm:table-cell sm:px-4">
                    {displayType(service, t.get)}
                  </td>
                  <td className="hidden whitespace-nowrap px-2.5 py-2.5 tabular-nums text-[var(--muted-foreground)] sm:table-cell sm:px-4">{service.methods?.length || 0}</td>
                  <td className="hidden whitespace-nowrap px-2.5 py-2.5 tabular-nums text-[var(--muted-foreground)] md:table-cell sm:px-4">
                    {service.dependencies?.length || 0}
                  </td>
                  <td className="hidden whitespace-nowrap px-2.5 py-2.5 tabular-nums text-[var(--muted-foreground)] lg:table-cell sm:px-4">{entityLoc(service)}</td>
                  <td className="whitespace-nowrap px-2.5 py-2.5 font-semibold sm:px-4" style={{ color: riskColor(risk) }}>
                    {riskLabel(risk, t.get)}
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

  const handleGraphKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement | null;
    const nodeElement = target?.closest<HTMLElement>('.react-flow__node');
    const nodeId = nodeElement?.getAttribute('data-id');
    if (!nodeId) return;
    event.preventDefault();
    navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${nodeId}`);
  };

  const renderGraph = () => (
    <PremiumCard className="relative h-[520px] overflow-hidden p-0">
      <div className="absolute right-3 top-3 z-10">
        <DiagramExportControls
          onExportPng={() => downloadFlowAsPng(graphContainerRef.current, 'services-graph')}
        />
      </div>
      <div
        ref={graphContainerRef}
        className="h-full w-full"
        role="group"
        aria-label={t.get('servicesView.graphAria')}
        onKeyDown={handleGraphKeyDown}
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
        eyebrow={t.get('servicesView.eyebrow')}
        title={t.get('servicesView.title')}
        description={t.get('servicesView.description')}
        meta={<span className="text-xs text-[var(--muted-foreground)]">{t.replace(t.get('servicesView.meta'), { filtered: filtered.length, total: entities.length })}</span>}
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
            placeholder={t.get('servicesView.searchPlaceholder')}
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            aria-label={t.get('servicesView.searchAria')}
          />
        </div>
        <div className="flex overflow-hidden rounded-lg border border-[var(--border)]" role="group" aria-label={t.get('servicesView.viewModeAria')}>
          {(
            [
              { mode: 'grid' as ViewMode, label: t.get('servicesView.grid'), icon: Grid3X3 },
              { mode: 'table' as ViewMode, label: t.get('servicesView.table'), icon: List },
              { mode: 'graph' as ViewMode, label: t.get('servicesView.graph'), icon: Share2 },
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
          title={t.get('servicesView.emptyTitle')}
          description={search ? t.get('servicesView.emptySearch') : t.get('servicesView.emptyBody')}
          icon={<Server size={20} aria-hidden="true" />}
        />
      ) : viewMode === 'grid' ? (
        renderGrid()
      ) : viewMode === 'table' ? (
        renderTable()
      ) : (
        renderGraph()
      )}

      <Drawer2026 open={!!drawerService} onClose={() => setDrawerService(null)} title={drawerService?.name || t.get('servicesView.componentFallback')} width={520}>
        {drawerService && (
          <div className="flex h-full flex-col">
            <div className="mb-4 flex w-fit gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-0.5">
              {DRAWER_TABS.map((tabKey, index) => (
                <button
                  key={tabKey}
                  type="button"
                  onClick={() => setDrawerTab(index)}
                  className="rounded px-3 py-1.5 text-[11px] font-semibold transition-colors"
                  style={{
                    background: drawerTab === index ? 'var(--surface)' : 'transparent',
                    color: drawerTab === index ? 'var(--foreground)' : 'var(--muted-foreground)',
                    boxShadow: drawerTab === index ? 'var(--shadow-card)' : 'none',
                  }}
                >
                  {t.get(`servicesView.tabs.${tabKey}`)}
                </button>
              ))}
            </div>

            {drawerTab === 0 && (
              <div className="space-y-4">
                <DrawerSection label={t.get('servicesView.typeLabel')}>
                  <span className="text-sm font-medium text-[var(--gold)]">
                    {displayType(drawerService, t.get)}
                  </span>
                </DrawerSection>
                <DrawerSection label={t.get('servicesView.riskLabel')}>
                  <StatusPill tone={getRisk(drawerService) === 'high' ? 'coral' : getRisk(drawerService) === 'medium' ? 'gold' : getRisk(drawerService) === 'low' ? 'teal' : 'neutral'}>
                    {riskLabel(getRisk(drawerService), t.get)}
                  </StatusPill>
                </DrawerSection>
                <DrawerSection label={t.get('servicesView.metricsLabel')}>
                  <div className="grid grid-cols-2 gap-3">
                    {[
                      { value: drawerService.methods?.length || 0, label: t.get('servicesView.metricLabels.methods'), color: 'var(--sky)' },
                      { value: drawerService.dependencies?.length || 0, label: t.get('servicesView.metricLabels.dependencies'), color: 'var(--teal)' },
                      { value: entityLoc(drawerService), label: t.get('servicesView.metricLabels.loc'), color: 'var(--gold)' },
                      { value: drawerService.fields?.length || 0, label: t.get('servicesView.metricLabels.fields'), color: 'var(--rose)' },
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
                  <DrawerSection label={t.get('servicesView.packageLabel')}>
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
                  <p className="text-sm text-[var(--muted-foreground)]">{t.get('servicesView.noEndpoints')}</p>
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
                  <p className="text-sm text-[var(--muted-foreground)]">{t.get('servicesView.noDependencies')}</p>
                )}
              </div>
            )}

            {drawerTab === 3 && (
              <div className="space-y-4">
                <DrawerSection label={t.get('servicesView.couplingMetrics')}>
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
                <DrawerSection label={t.get('servicesView.metricLabels.methods')}>
                  {drawerService.methods?.length > 0 ? (
                    <div className="space-y-1">
                      {drawerService.methods.slice(0, 12).map((method: any, index: number) => {
                        const name = typeof method === 'string' ? method : method.name || t.replace(t.get('servicesView.methodFallback'), { index });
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
                    <p className="text-sm text-[var(--muted-foreground)]">{t.get('servicesView.noMethodDetail')}</p>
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
