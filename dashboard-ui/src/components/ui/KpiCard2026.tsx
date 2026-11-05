import type { ReactNode } from 'react';

type Tone = 'gold' | 'teal' | 'rose' | 'sky' | 'emerald' | 'coral' | 'neutral';

const TONE_COLOR: Record<Tone, string> = {
  gold: 'var(--gold)',
  teal: 'var(--teal)',
  rose: 'var(--rose)',
  sky: 'var(--sky)',
  emerald: 'var(--emerald)',
  coral: 'var(--coral)',
  neutral: 'var(--foreground)',
};

interface KpiCardProps {
  label: string;
  value: string | number;
  unit?: string;
  hint?: string;
  tone?: Tone;
  /** 0-100. Renders a single progress bar, never a decorative mini chart. */
  progress?: number;
  children?: ReactNode;
  className?: string;
  tooltip?: string;
}

export function KpiCard2026({
  label,
  value,
  unit,
  hint,
  tone = 'neutral',
  progress,
  children,
  className = '',
  tooltip,
}: KpiCardProps) {
  const color = TONE_COLOR[tone];
  const boundedProgress =
    typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : undefined;

  return (
    <div
      className={`premium-card flex h-full flex-col justify-between gap-4 ${className}`}
      title={tooltip}
    >
      <div className="flex items-start justify-between gap-2">
        <p className="eyebrow min-w-0 truncate">{label}</p>
        <span
          className="mt-1 h-1.5 w-1.5 flex-shrink-0 rounded-full"
          style={{ background: color }}
          aria-hidden="true"
        />
      </div>

      <div className="min-w-0">
        <p
          className="text-3xl font-semibold leading-none tracking-tight tabular-nums"
          style={{ color: tone === 'neutral' ? 'var(--foreground)' : color }}
        >
          {value}
          {unit && (
            <span className="ml-1 text-sm font-medium text-[var(--muted-foreground)]">{unit}</span>
          )}
        </p>
        {hint && (
          <p className="mt-1.5 text-xs leading-relaxed text-[var(--muted-foreground)]">{hint}</p>
        )}
      </div>

      {boundedProgress !== undefined && (
        <div
          className="h-1 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]"
          role="progressbar"
          aria-valuenow={Math.round(boundedProgress)}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={label}
        >
          <div
            className="h-full rounded-full transition-[width] duration-500"
            style={{ width: `${boundedProgress}%`, background: color }}
          />
        </div>
      )}

      {children}
    </div>
  );
}

interface MetricCardsRowProps {
  children: ReactNode;
  className?: string;
}

export function MetricCardsRow({ children, className = '' }: MetricCardsRowProps) {
  return <div className={`grid grid-cols-12 gap-4 ${className}`}>{children}</div>;
}

interface MetricCardSlotProps {
  colSpan?: number;
  children: ReactNode;
}

export function MetricCardSlot({ colSpan = 2, children }: MetricCardSlotProps) {
  return <div className={`col-span-${colSpan}`}>{children}</div>;
}
