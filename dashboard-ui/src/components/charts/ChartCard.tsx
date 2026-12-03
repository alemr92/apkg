import type { CSSProperties, ReactNode } from 'react';
import { EmptyState, LoadingState } from '@/components/shared/RouteState';

export const CHART_TOOLTIP_STYLE: CSSProperties = {
  background: 'var(--surface-elevated)',
  border: '1px solid var(--border)',
  borderRadius: '8px',
  fontSize: '12px',
  color: 'var(--foreground)',
};

export interface ChartLegendItem {
  key: string;
  label: string;
  color: string;
  value?: string | number;
  active?: boolean;
  onClick?: () => void;
}

export interface ChartCardProps {
  title: string;
  eyebrow?: string;
  summary?: string;
  loading?: boolean;
  empty?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  legend?: ChartLegendItem[];
  actions?: ReactNode;
  className?: string;
  children: ReactNode;
}

/**
 * Shared accessible chart wrapper with loading, empty, legend, tooltip style, and SR summary (DS-08).
 */
export function ChartCard({
  title,
  eyebrow,
  summary,
  loading = false,
  empty = false,
  emptyTitle,
  emptyDescription,
  legend,
  actions,
  className = '',
  children,
}: ChartCardProps) {
  return (
    <div
      role="region"
      aria-label={title}
      className={`premium-card flex h-full flex-col ${className}`}
    >
      <div className="flex items-baseline justify-between gap-2">
        <div>
          {eyebrow && <p className="eyebrow">{eyebrow}</p>}
          <h3 className="text-sm font-semibold text-[var(--foreground)]">{title}</h3>
        </div>
        {actions}
      </div>

      {summary && <p className="sr-only">{summary}</p>}

      {loading ? (
        <div className="mt-3 flex-1">
          <LoadingState label={title} />
        </div>
      ) : empty ? (
        <div className="mt-3 flex-1">
          <EmptyState title={emptyTitle} description={emptyDescription} />
        </div>
      ) : (
        <>
          <div className="mt-3 flex-1" style={{ minHeight: 0 }}>
            {children}
          </div>

          {legend && legend.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-2">
              {legend.map((item) =>
                item.onClick ? (
                  <button
                    key={item.key}
                    type="button"
                    onClick={item.onClick}
                    aria-pressed={Boolean(item.active)}
                    className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-colors"
                    style={{
                      borderColor: item.active ? item.color : 'var(--border)',
                      background: item.active
                        ? `color-mix(in oklch, ${item.color} 14%, transparent)`
                        : 'var(--surface-muted)',
                      color: 'var(--foreground)',
                    }}
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: item.color }}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                    {item.value !== undefined && (
                      <strong className="tabular-nums">{item.value}</strong>
                    )}
                  </button>
                ) : (
                  <span
                    key={item.key}
                    className="inline-flex items-center gap-1.5 text-[11px] text-[var(--muted-foreground)]"
                  >
                    <span
                      className="h-2 w-2 rounded-full"
                      style={{ background: item.color }}
                      aria-hidden="true"
                    />
                    <span>{item.label}</span>
                    {item.value !== undefined && (
                      <strong className="text-[var(--foreground)] tabular-nums">{item.value}</strong>
                    )}
                  </span>
                ),
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
}
