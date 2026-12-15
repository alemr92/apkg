import { useState, useMemo, type ReactNode } from 'react';
import { Columns3, SlidersHorizontal } from 'lucide-react';
import { EmptyState } from '@/components/shared/RouteState';
import { useTranslation } from '@/hooks/useTranslation';

export interface DataTableColumn<T> {
  key: string;
  label: string;
  sortable?: boolean;
  hideable?: boolean;
  render?: (row: T) => ReactNode;
  className?: string;
}

export type DataTableDensity = 'comfortable' | 'compact';

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  defaultSort?: { key: string; dir?: 'asc' | 'desc' };
  onRowClick?: (row: T) => void;
  actions?: (row: T) => ReactNode;
  actionsLabel?: string;
  caption?: string;
  showToolbar?: boolean;
  defaultDensity?: DataTableDensity;
  /** Controlled density (URL-persisted by the caller); omit for local state. */
  density?: DataTableDensity;
  onDensityChange?: (density: DataTableDensity) => void;
  emptyTitle?: string;
  emptyDescription?: string;
  virtualizeThreshold?: number;
  className?: string;
}

export function DataTable2026<T extends Record<string, any>>({
  columns,
  data,
  defaultSort,
  onRowClick,
  actions,
  actionsLabel,
  caption,
  showToolbar = false,
  defaultDensity = 'comfortable',
  density: densityProp,
  onDensityChange,
  emptyTitle,
  emptyDescription,
  virtualizeThreshold = 200,
  className = '',
}: DataTableProps<T>) {
  const { t } = useTranslation();
  const [sortKey, setSortKey] = useState(defaultSort?.key ?? '');
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>(defaultSort?.dir ?? 'asc');
  const [densityState, setDensityState] = useState<DataTableDensity>(defaultDensity);
  const density = densityProp ?? densityState;
  const setDensity = (updater: (d: DataTableDensity) => DataTableDensity) => {
    const next = updater(density);
    if (onDensityChange) onDensityChange(next);
    else setDensityState(next);
  };
  const [hiddenKeys, setHiddenKeys] = useState<string[]>([]);
  const [columnsOpen, setColumnsOpen] = useState(false);
  const [scrollTop, setScrollTop] = useState(0);

  const visibleColumns = useMemo(
    () => columns.filter((col) => !hiddenKeys.includes(col.key)),
    [columns, hiddenKeys],
  );

  const sorted = useMemo(() => {
    if (!sortKey) return data;
    return [...data].sort((a, b) => {
      const aVal = a[sortKey];
      const bVal = b[sortKey];
      if (aVal == null) return 1;
      if (bVal == null) return -1;
      const cmp = aVal < bVal ? -1 : aVal > bVal ? 1 : 0;
      return sortDir === 'asc' ? cmp : -cmp;
    });
  }, [data, sortKey, sortDir]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDir((d) => (d === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDir('asc');
    }
  };

  const toggleColumn = (key: string) => {
    setHiddenKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key],
    );
  };

  const cellPad = density === 'compact' ? 'px-3 py-1.5 text-xs' : 'px-4 py-3 text-sm';
  const rowHeight = density === 'compact' ? 36 : 48;
  const isVirtualized = sorted.length > virtualizeThreshold;
  const visibleWindowCount = 24;
  const startIndex = isVirtualized
    ? Math.max(0, Math.floor(scrollTop / rowHeight) - 4)
    : 0;
  const endIndex = isVirtualized
    ? Math.min(sorted.length, startIndex + visibleWindowCount)
    : sorted.length;
  const renderedRows = isVirtualized ? sorted.slice(startIndex, endIndex) : sorted;
  const topSpacer = isVirtualized ? startIndex * rowHeight : 0;
  const bottomSpacer = isVirtualized ? Math.max(0, (sorted.length - endIndex) * rowHeight) : 0;

  return (
    <div
      className={`overflow-x-auto rounded-xl border ${isVirtualized ? 'max-h-[520px] overflow-y-auto' : ''} ${className}`}
      onScroll={isVirtualized ? (e) => setScrollTop(e.currentTarget.scrollTop) : undefined}
      style={{
        borderColor: 'var(--border)',
        background: 'var(--surface)',
      }}
    >
      {showToolbar && (
        <div
          className="flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2"
          style={{ borderColor: 'var(--border)' }}
        >
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.replace(t.get('dataTable.rows'), { count: sorted.length })}
          </span>
          <div className="relative flex items-center gap-2">
            <button
              type="button"
              onClick={() => setDensity((d) => (d === 'comfortable' ? 'compact' : 'comfortable'))}
              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium text-[var(--foreground)]"
              style={{ borderColor: 'var(--border)' }}
              aria-pressed={density === 'compact'}
            >
              <SlidersHorizontal size={12} aria-hidden="true" />
              {density === 'compact'
                ? t.get('dataTable.densityCompact')
                : t.get('dataTable.densityComfortable')}
            </button>
            <button
              type="button"
              onClick={() => setColumnsOpen((o) => !o)}
              className="inline-flex items-center gap-1 rounded-md border px-2 py-1 text-xs font-medium text-[var(--foreground)]"
              style={{ borderColor: 'var(--border)' }}
              aria-expanded={columnsOpen}
            >
              <Columns3 size={12} aria-hidden="true" />
              {t.get('dataTable.columns')}
            </button>
            {columnsOpen && (
              <div
                className="absolute right-0 top-8 z-20 min-w-[160px] rounded-lg border p-2 shadow-lg"
                style={{ background: 'var(--popover)', borderColor: 'var(--border)' }}
              >
                {columns.map((col) => {
                  const checked = !hiddenKeys.includes(col.key);
                  return (
                    <label
                      key={col.key}
                      className="flex cursor-pointer items-center gap-2 rounded px-2 py-1 text-xs text-[var(--foreground)] hover:bg-[var(--surface-muted)]"
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        disabled={checked && visibleColumns.length <= 1}
                        onChange={() => toggleColumn(col.key)}
                      />
                      <span>{col.label}</span>
                    </label>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <table className="w-full border-collapse">
        {caption && <caption className="sr-only">{caption}</caption>}
        <thead>
          <tr style={{ borderBottom: '1px solid var(--border)' }}>
            {visibleColumns.map((col) => {
              const ariaSort = col.sortable
                ? sortKey === col.key
                  ? sortDir === 'asc'
                    ? 'ascending'
                    : 'descending'
                  : 'none'
                : undefined;

              return (
                <th
                  key={col.key}
                  scope="col"
                  aria-sort={ariaSort}
                  className="text-left px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.1em]"
                  style={{ color: 'var(--muted-foreground)' }}
                >
                  {col.sortable ? (
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className="flex items-center gap-1 hover:opacity-80"
                      style={{ color: 'var(--muted-foreground)' }}
                    >
                      {col.label}
                      {sortKey === col.key && (
                        <span className="text-[10px]" aria-hidden="true">
                          {sortDir === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </button>
                  ) : (
                    col.label
                  )}
                </th>
              );
            })}
            {actions && (
              <th
                scope="col"
                className="text-right px-4 py-3 text-[11px] font-semibold uppercase tracking-[0.1em]"
                style={{ color: 'var(--muted-foreground)' }}
              >
                {actionsLabel || t.get('dataTable.actions')}
              </th>
            )}
          </tr>
        </thead>
        <tbody>
          {sorted.length === 0 ? (
            <tr>
              <td colSpan={visibleColumns.length + (actions ? 1 : 0)} className="p-4">
                <EmptyState
                  title={emptyTitle || t.get('routeState.emptyTitle')}
                  description={emptyDescription || t.get('routeState.emptyDescription')}
                />
              </td>
            </tr>
          ) : (
            <>
              {topSpacer > 0 && (
                <tr aria-hidden="true">
                  <td colSpan={visibleColumns.length + (actions ? 1 : 0)} style={{ height: topSpacer, padding: 0 }} />
                </tr>
              )}
              {renderedRows.map((row, i) => (
              <tr
                key={(row as any).id ?? i}
                onClick={() => onRowClick?.(row)}
                tabIndex={onRowClick ? 0 : undefined}
                onKeyDown={
                  onRowClick
                    ? (e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          onRowClick(row);
                        }
                      }
                    : undefined
                }
                className="transition-colors hover:bg-[var(--surface-muted)]"
                style={{
                  borderBottom: i < sorted.length - 1 ? '1px solid var(--border)' : 'none',
                  cursor: onRowClick ? 'pointer' : 'default',
                }}
              >
                {visibleColumns.map((col) => (
                  <td
                    key={col.key}
                    className={`${cellPad} ${col.className ?? ''}`}
                    style={{ color: 'var(--foreground)' }}
                  >
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
                {actions && (
                  <td
                    className={`${cellPad} text-right`}
                    onClick={(e) => e.stopPropagation()}
                  >
                    {actions(row)}
                  </td>
                )}
              </tr>
            ))}
              {bottomSpacer > 0 && (
                <tr aria-hidden="true">
                  <td colSpan={visibleColumns.length + (actions ? 1 : 0)} style={{ height: bottomSpacer, padding: 0 }} />
                </tr>
              )}
            </>
          )}
        </tbody>
      </table>
    </div>
  );
}
