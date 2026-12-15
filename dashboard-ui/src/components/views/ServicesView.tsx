import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { Search, Grid3X3, List, Share2, Server } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { MarkerType, type Node, type Edge } from 'reactflow';
import 'reactflow/dist/style.css';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader } from '@/components/premium';
import { computeVirtualWindow } from '@/lib/virtualRows';
import { useTranslation } from '@/hooks/useTranslation';
import { useViewFilters } from '@/hooks/useViewFilters';
import {
  TABLE_COMPACT_ROW_HEIGHT,
  TABLE_OVERSCAN,
  TABLE_ROW_HEIGHT,
  TABLE_VIEWPORT_HEIGHT,
  domainColor,
  type RiskLevel,
  type ServiceEntity,
  type ViewMode,
} from './services/config';
import { ServiceGrid, ServiceGraph, ServiceTable } from './services/ServiceViews';
import { ServiceDrawer } from './services/ServiceDrawer';

interface ServicesViewProps {
  model: AnalysisModel;
}

export function ServicesView({ model }: ServicesViewProps) {
  const { t } = useTranslation();
  const { state: viewState, setState: setViewFilters } = useViewFilters();
  const viewMode: ViewMode =
    viewState.view === 'table' || viewState.view === 'graph' ? viewState.view : 'grid';
  const setViewMode = (mode: ViewMode) => setViewFilters({ view: mode === 'grid' ? '' : mode });
  const search = viewState.q;
  const setSearch = (value: string) => setViewFilters({ q: value });
  // UX27-06: per-table density persisted in the URL; Services defaults
  // to comfortable, so only the compact opt-in is stored.
  const density = viewState.density === 'compact' ? 'compact' : 'comfortable';
  const setDensity = (next: 'comfortable' | 'compact') =>
    setViewFilters({ density: next === 'comfortable' ? '' : next });
  const tableRowHeight = density === 'compact' ? TABLE_COMPACT_ROW_HEIGHT : TABLE_ROW_HEIGHT;
  const [drawerService, setDrawerService] = useState<ServiceEntity | null>(null);
  const [drawerTab, setDrawerTab] = useState(0);
  const navigate = useNavigate();
  const { projectId = 'ecommerce-api', snapshotId = 'latest' } = useParams();
  const graphContainerRef = useRef<HTMLDivElement>(null);

  const smellsByEntity = useMemo(() => {
    const map = new Map<string, RiskLevel>();
    const smells = model?.smell_analysis?.smells as
      | Array<{ entity?: string; severity?: string }>
      | undefined;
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

  const entities = useMemo((): ServiceEntity[] => {
    const raw = (model?.entities ?? {}) as unknown as Record<string, unknown>;
    const all: ServiceEntity[] = [];
    for (const key of Object.keys(raw)) {
      const items = Array.isArray(raw[key]) ? (raw[key] as ServiceEntity[]) : [];
      all.push(...items.map((entity) => ({ ...entity, _category: key })));
    }
    return all;
  }, [model]);

  const filtered = useMemo(() => {
    if (!search.trim()) return entities;
    const query = search.toLowerCase();
    return entities.filter(
      (entity: ServiceEntity) =>
        (entity.name || '').toLowerCase().includes(query) ||
        String(entity.stereotype || '').toLowerCase().includes(query) ||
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
        rowHeight: tableRowHeight,
        viewportHeight: TABLE_VIEWPORT_HEIGHT,
        scrollTop: tableScrollTop,
        overscan: TABLE_OVERSCAN,
      }),
    [filtered.length, tableScrollTop, tableRowHeight],
  );

  const visibleRows = filtered.slice(tableWindow.start, tableWindow.end);

  const getRisk = useCallback(
    (entity: ServiceEntity): RiskLevel => smellsByEntity.get(entity.name) || 'none',
    [smellsByEntity],
  );

  const handleServiceClick = useCallback(
    (service: ServiceEntity) => {
      navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${service.name}`);
    },
    [navigate, projectId, snapshotId],
  );

  const graphNodes: Node[] = useMemo(
    () =>
      filtered.slice(0, 30).map((service: ServiceEntity, index: number) => ({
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
    filtered.slice(0, 30).forEach((service: ServiceEntity) => {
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

  const handleGraphKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    const target = event.target as HTMLElement | null;
    const nodeElement = target?.closest<HTMLElement>('.react-flow__node');
    const nodeId = nodeElement?.getAttribute('data-id');
    if (!nodeId) return;
    event.preventDefault();
    navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${nodeId}`);
  };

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
            size={16}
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
              <Icon size={16} aria-hidden="true" />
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
        <ServiceGrid t={t} filtered={filtered} getRisk={getRisk} onSelect={handleServiceClick} />
      ) : viewMode === 'table' ? (
        <ServiceTable
          t={t}
          filtered={filtered}
          density={density}
          onDensityChange={setDensity}
          rowHeight={tableRowHeight}
          visibleRows={visibleRows}
          tableWindow={tableWindow}
          scrollerRef={tableScrollerRef}
          onScrollTop={setTableScrollTop}
          getRisk={getRisk}
          onSelect={handleServiceClick}
        />
      ) : (
        <ServiceGraph
          t={t}
          graphNodes={graphNodes}
          graphEdges={graphEdges}
          containerRef={graphContainerRef}
          onKeyDown={handleGraphKeyDown}
          onNodeSelect={(id) =>
            navigate(`/project/${projectId}/snapshot/${snapshotId}/services/${id}`)
          }
        />
      )}

      <ServiceDrawer
        t={t}
        service={drawerService}
        tab={drawerTab}
        onTabChange={setDrawerTab}
        onClose={() => setDrawerService(null)}
        getRisk={getRisk}
      />
    </div>
  );
}
