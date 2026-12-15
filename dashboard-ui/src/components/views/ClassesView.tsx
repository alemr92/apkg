import { useMemo, useState } from 'react';
import type { AnalysisModel, Entity, Method } from '@/types';
import { Boxes, Search, X } from 'lucide-react';
import { usePagination } from '@/hooks/usePagination';
import { Pagination } from '@/components/ui/Pagination';
import { DataTable2026, type DataTableColumn } from '@/components/ui/DataTable2026';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useSavedViews } from '@/hooks/useSavedViews';
import { useTranslation } from '@/hooks/useTranslation';
import { useViewFilters } from '@/hooks/useViewFilters';
import { useDashboardStore } from '@/state/dashboardStore';

interface ClassesViewProps {
  model: AnalysisModel;
  projectId?: string;
  onSelectEntity?: (entity: Entity) => void;
}

interface ClassLike extends Entity {
  kind?: string;
  lines_of_code?: number;
  source_span?: { start_line?: number; end_line?: number };
}

interface ClassRow {
  id: string;
  name: string;
  type: string;
  typeLabel: string;
  package: string;
  methods: number;
  loc: number | string;
  complexity: number | string;
  coupling: number;
  risk: string | null;
  raw: ClassLike;
}

const TYPE_KEYS: Record<string, string> = {
  controller: 'classesView.types.controller',
  restcontroller: 'classesView.types.controller',
  service: 'classesView.types.service',
  repository: 'classesView.types.repository',
  dto: 'classesView.types.dto',
  entity: 'classesView.types.entity',
  class: 'classesView.types.class',
  config: 'classesView.types.config',
  mapper: 'classesView.types.mapper',
};

function typeColor(type: string) {
  if (type.includes('controller')) return 'var(--sky)';
  if (type.includes('service')) return 'var(--gold)';
  if (type.includes('repository')) return 'var(--teal)';
  if (type.includes('dto')) return 'var(--rose)';
  return 'var(--muted-foreground)';
}

function classLoc(cls: ClassLike | null | undefined): number {
  const span = cls?.source_span;
  if (span?.start_line && span?.end_line) {
    return Math.max(0, span.end_line - span.start_line + 1);
  }
  return cls?.lines_of_code || cls?.LOC || 0;
}

function methodComplexity(method: Method | ClassLike): number {
  const raw = (method as { complexity?: unknown }).complexity;
  if (typeof raw === 'number') return raw || 0;
  if (raw && typeof raw === 'object') {
    return Number((raw as { cyclomatic_complexity?: unknown }).cyclomatic_complexity) || 0;
  }
  return 0;
}

function classComplexity(cls: ClassLike | null | undefined): number {
  if (Array.isArray(cls?.methods)) {
    return cls.methods.reduce(
      (total: number, method) => total + methodComplexity(method),
      0,
    );
  }
  return cls?.complexity || 0;
}

export function ClassesView({ model, projectId, onSelectEntity }: ClassesViewProps) {
  const { t } = useTranslation();
  const { state: viewState, setState: setViewFilters } = useViewFilters();
  const search = viewState.q;
  const setSearch = (value: string) => setViewFilters({ q: value });
  // UX27-06: per-table density persisted in the URL; Classes defaults to
  // compact (its historical default), so only the opt-out is stored.
  const density = viewState.density === 'comfortable' ? 'comfortable' : 'compact';
  const setDensity = (next: 'comfortable' | 'compact') =>
    setViewFilters({ density: next === 'compact' ? '' : next });
  const [viewName, setViewName] = useState('');
  const [activePreset, setActivePreset] = useState('');
  const { presets, saveView, deleteView } = useSavedViews(projectId, 'classes');
  const componentType = useDashboardStore((s) => s.filters.componentType);
  const setFilters = useDashboardStore((s) => s.setFilters);

  const classes = useMemo((): ClassLike[] => {
    const universal = model?.universal?.classes as ClassLike[] | undefined;
    if (Array.isArray(universal) && universal.length > 0) return universal;
    const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
    return [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ];
  }, [model]);

  const smellsByEntity = useMemo(() => {
    const map = new Map<string, string>();
    const smells = model?.smell_analysis?.smells as
      | Array<{ entity?: string; severity?: string }>
      | undefined;
    if (!Array.isArray(smells)) return map;
    for (const smell of smells) {
      const name = String(smell.entity || '').split('.')[0];
      if (!name) continue;
      const severity = smell.severity || 'info';
      const current = map.get(name);
      const rank: Record<string, number> = { info: 0, low: 1, medium: 2, high: 3, critical: 4 };
      if (!current || (rank[severity] ?? 0) > (rank[current] ?? 0)) map.set(name, severity);
    }
    return map;
  }, [model]);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    let list = classes;
    if (componentType) {
      const target = componentType.toLowerCase();
      list = list.filter((item: ClassLike) => {
        const rawType = String(item.stereotype || item.kind || item.type || '').toLowerCase();
        if (target === 'other') {
          return !['controller', 'restcontroller', 'service', 'repository', 'dto', 'config'].some((k) =>
            rawType.includes(k),
          );
        }
        return rawType.includes(target);
      });
    }
    if (query) {
      list = list.filter(
        (item: ClassLike) =>
          (item.name || '').toLowerCase().includes(query) ||
          (item.package || '').toLowerCase().includes(query) ||
          String(item.stereotype || item.kind || '').toLowerCase().includes(query),
      );
    }
    return [...list].sort((a, b) => classLoc(b) - classLoc(a));
  }, [classes, search, componentType]);

  const pagination = usePagination(filtered, 25);

  const applyPreset = (id: string) => {
    setActivePreset(id);
    const preset = presets.find((item) => item.id === id);
    if (!preset) return;
    setSearch(preset.query);
    setFilters({ componentType: preset.filters.componentType || null });
  };

  const handleSaveView = () => {
    const saved = saveView(viewName, {
      query: search,
      filters: { componentType: componentType || '' },
    });
    if (saved) {
      setActivePreset(saved.id);
      setViewName('');
    }
  };

  const handleDeleteView = () => {
    if (!activePreset) return;
    deleteView(activePreset);
    setActivePreset('');
  };

  const rows: ClassRow[] = pagination.pageItems.map((cls: ClassLike, index: number) => {
    const type = cls.stereotype || cls.kind || 'class';
    const loc = classLoc(cls);
    const complexity = classComplexity(cls);
    return {
      id: `${cls.package || ''}-${cls.name}-${index}`,
      name: cls.name,
      type,
      typeLabel: t.get(TYPE_KEYS[type.toLowerCase()] ?? 'classesView.types.class'),
      package: cls.package || '—',
      methods: cls.methods?.length || 0,
      loc: loc || '—',
      complexity: cls.methods?.length ? complexity : '—',
      coupling: (cls.coupling_metrics?.fan_in || 0) + (cls.coupling_metrics?.fan_out || 0),
      risk: smellsByEntity.get(cls.name) || null,
      raw: cls,
    };
  });

  const columns: DataTableColumn<ClassRow>[] = [
    {
      key: 'name',
      label: t.get('classesView.columns.name'),
      render: (row) => <span className="font-medium text-[var(--foreground)]">{row.name}</span>,
    },
    {
      key: 'typeLabel',
      label: t.get('classesView.columns.type'),
      render: (row) => (
        <span className="font-semibold" style={{ color: typeColor(row.type.toLowerCase()) }}>
          {row.typeLabel}
        </span>
      ),
    },
    {
      key: 'package',
      label: t.get('classesView.columns.package'),
      render: (row) => (
        <span className="block max-w-[220px] truncate font-mono text-[10px] text-[var(--faint-foreground)]">
          {row.package}
        </span>
      ),
    },
    {
      key: 'methods',
      label: t.get('classesView.columns.methods'),
      render: (row) => <span className="tabular-nums text-[var(--muted-foreground)]">{row.methods}</span>,
    },
    {
      key: 'loc',
      label: t.get('classesView.columns.loc'),
      render: (row) => <span className="tabular-nums text-[var(--muted-foreground)]">{row.loc}</span>,
    },
    {
      key: 'complexity',
      label: t.get('classesView.columns.complexity'),
      render: (row) => <span className="tabular-nums text-[var(--muted-foreground)]">{row.complexity}</span>,
    },
    {
      key: 'coupling',
      label: t.get('classesView.columns.coupling'),
      render: (row) => <span className="tabular-nums text-[var(--muted-foreground)]">{row.coupling}</span>,
    },
    {
      key: 'risk',
      label: t.get('classesView.columns.risk'),
      render: (row) =>
        row.risk ? (
          <StatusPill
            tone={row.risk === 'critical' || row.risk === 'high' ? 'coral' : row.risk === 'medium' ? 'gold' : 'teal'}
          >
            {t.get(`severity.${row.risk}`)}
          </StatusPill>
        ) : (
          <span className="text-[var(--faint-foreground)]">—</span>
        ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('classesView.eyebrow')}
        title={t.get('classesView.title')}
        description={t.get('classesView.description')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.replace(t.get('classesView.analyzed'), { count: classes.length })}
          </span>
        }
        actions={
          <div className="flex items-center gap-2">
            {componentType && (
              <button
                type="button"
                onClick={() => setFilters({ componentType: null })}
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2.5 py-1.5 text-xs font-medium text-[var(--foreground)] hover:border-[var(--border-strong)]"
              >
                <span>{componentType}</span>
                <X size={16} aria-hidden="true" />
              </button>
            )}
            <div className="relative w-56">
            <Search
              size={16}
              className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              aria-hidden="true"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder={t.get('classesView.searchPlaceholder')}
              aria-label={t.get('classesView.searchAria')}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] py-2 pl-8 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
            />
          </div>
          </div>
        }
      />

      <div className="flex flex-wrap items-center gap-2" data-testid="saved-views">
        <select
          aria-label={t.get('classesView.savedViews.label')}
          value={activePreset}
          onChange={(event) => applyPreset(event.target.value)}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
        >
          <option value="">{t.get('classesView.savedViews.placeholder')}</option>
          {presets.map((preset) => (
            <option key={preset.id} value={preset.id}>
              {preset.name}
            </option>
          ))}
        </select>
        <input
          value={viewName}
          onChange={(event) => setViewName(event.target.value)}
          placeholder={t.get('classesView.savedViews.namePlaceholder')}
          aria-label={t.get('classesView.savedViews.namePlaceholder')}
          className="w-44 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
        />
        <button
          type="button"
          onClick={handleSaveView}
          disabled={!viewName.trim()}
          className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-40"
        >
          {t.get('classesView.savedViews.save')}
        </button>
        {activePreset && (
          <button
            type="button"
            onClick={handleDeleteView}
            className="rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            {t.get('classesView.savedViews.delete')}
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          title={t.get('classesView.emptyTitle')}
          description={
            search ? t.get('classesView.emptySearch') : t.get('classesView.emptyNoAnalysis')
          }
          icon={<Boxes size={20} aria-hidden="true" />}
        />
      ) : (
        <PremiumCard className="overflow-hidden p-0">
          <DataTable2026
            columns={columns}
            data={rows}
            showToolbar
            defaultDensity="compact"
            density={density}
            onDensityChange={setDensity}
            onRowClick={(row) => onSelectEntity?.(row.raw)}
            caption={t.get('classesView.title')}
          />
          <Pagination
            page={pagination.page}
            pageCount={pagination.pageCount}
            total={pagination.total}
            startIndex={pagination.startIndex}
            endIndex={pagination.endIndex}
            onPageChange={pagination.setPage}
            label={t.get('classesView.pagination')}
          />
        </PremiumCard>
      )}
    </div>
  );
}
