import { useMemo, useState } from 'react';
import type { AnalysisModel } from '@/types';
import { Boxes, Search, X } from 'lucide-react';
import { usePagination } from '@/hooks/usePagination';
import { Pagination } from '@/components/ui/Pagination';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { useDashboardStore } from '@/state/dashboardStore';

interface ClassesViewProps {
  model: AnalysisModel;
  onSelectEntity?: (entity: any) => void;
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

function classLoc(cls: any): number {
  const span = cls?.source_span;
  if (span?.start_line && span?.end_line) {
    return Math.max(0, span.end_line - span.start_line + 1);
  }
  return cls?.lines_of_code || 0;
}

function classComplexity(cls: any): number {
  if (Array.isArray(cls?.methods)) {
    return cls.methods.reduce(
      (total: number, method: any) => total + (method?.complexity?.cyclomatic_complexity || 0),
      0,
    );
  }
  return cls?.complexity || 0;
}

export function ClassesView({ model, onSelectEntity }: ClassesViewProps) {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const componentType = useDashboardStore((s) => s.filters.componentType);
  const setFilters = useDashboardStore((s) => s.setFilters);

  const classes = useMemo(() => {
    const universal = (model as any)?.universal?.classes;
    if (Array.isArray(universal) && universal.length > 0) return universal;
    const entities = (model as any)?.entities || {};
    return [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ];
  }, [model]);

  const smellsByEntity = useMemo(() => {
    const map = new Map<string, string>();
    const smells = (model as any)?.smell_analysis?.smells;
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
      list = list.filter((item: any) => {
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
        (item: any) =>
          (item.name || '').toLowerCase().includes(query) ||
          (item.package || '').toLowerCase().includes(query) ||
          (item.stereotype || item.kind || '').toLowerCase().includes(query),
      );
    }
    return [...list].sort((a: any, b: any) => classLoc(b) - classLoc(a));
  }, [classes, search, componentType]);

  const pagination = usePagination(filtered, 25);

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
                <X size={12} aria-hidden="true" />
              </button>
            )}
            <div className="relative w-56">
            <Search
              size={14}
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

      {filtered.length === 0 ? (
        <EmptyState
          title={t.get('classesView.emptyTitle')}
          description={
            search ? t.get('classesView.emptySearch') : t.get('classesView.emptyNoAnalysis')
          }
          icon={<Boxes size={20} aria-hidden="true" />}
        />
      ) : (
        <PremiumCard className="overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-b border-[var(--border)]">
                  {[
                    'name',
                    'type',
                    'package',
                    'methods',
                    'loc',
                    'complexity',
                    'coupling',
                    'risk',
                  ].map((column) => (
                    <th
                      key={column}
                      className="px-4 py-2.5 text-left text-[11px] font-semibold text-[var(--muted-foreground)]"
                    >
                      {t.get(`classesView.columns.${column}`)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {pagination.pageItems.map((cls: any, index: number) => {
                  const type = cls.stereotype || cls.kind || 'class';
                  const coupling = (cls.coupling_metrics?.fan_in || 0) + (cls.coupling_metrics?.fan_out || 0);
                  const risk = smellsByEntity.get(cls.name);
                  const loc = classLoc(cls);
                  const complexity = classComplexity(cls);
                  return (
                    <tr
                      key={`${cls.package || ''}-${cls.name}-${index}`}
                      onClick={() => onSelectEntity?.(cls)}
                      className="cursor-pointer border-b border-[var(--border)] last:border-0 hover:bg-[var(--surface-muted)]"
                    >
                      <td className="px-4 py-2.5 font-medium text-[var(--foreground)]">{cls.name}</td>
                      <td className="px-4 py-2.5">
                        <span className="font-semibold" style={{ color: typeColor(type.toLowerCase()) }}>
                          {t.get(TYPE_KEYS[type.toLowerCase()] ?? 'classesView.types.class')}
                        </span>
                      </td>
                      <td className="max-w-[220px] truncate px-4 py-2.5 font-mono text-[10px] text-[var(--faint-foreground)]">
                        {cls.package || '—'}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">
                        {cls.methods?.length || 0}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">
                        {loc || '—'}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">
                        {cls.methods?.length ? complexity : '—'}
                      </td>
                      <td className="px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">{coupling}</td>
                      <td className="px-4 py-2.5">
                        {risk ? (
                          <StatusPill tone={risk === 'critical' || risk === 'high' ? 'coral' : risk === 'medium' ? 'gold' : 'teal'}>
                            {t.get(`severity.${risk}`)}
                          </StatusPill>
                        ) : (
                          <span className="text-[var(--faint-foreground)]">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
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
