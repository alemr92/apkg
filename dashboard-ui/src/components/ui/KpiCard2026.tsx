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
  /** Optional real series (>= 2 points) for an inline trend sparkline. */
  sparkline?: number[];
  /** Optional real delta against the previous snapshot. */
  delta?: number | null;
  onClick?: () => void;
  children?: ReactNode;
  className?: string;
  tooltip?: string;
}

function SparklineSvg({ points, color }: { points: number[]; color: string }) {
  if (points.length < 2) return null;
  const width = 64;
  const height = 20;
  const min = Math.min(...points);
  const max = Math.max(...points);
  const span = max - min || 1;
  const coords = points
    .map((val, idx) => {
      const x = (idx / (points.length - 1)) * (width - 4) + 2;
      const y = height - 2 - ((val - min) / span) * (height - 4);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      className="flex-shrink-0 overflow-visible"
      aria-hidden="true"
    >
      <polyline
        fill="none"
        stroke={color}
        strokeWidth="1.75"
        strokeLinecap="round"
        strokeLinejoin="round"
        points={coords}
      />
    </svg>
  );
}

export function KpiCard2026({
  label,
  value,
  unit,
  hint,
  tone = 'neutral',
  progress,
  sparkline,
  delta,
  onClick,
  children,
  className = '',
  tooltip,
}: KpiCardProps) {
  const color = TONE_COLOR[tone];
  const boundedProgress =
    typeof progress === 'number' ? Math.max(0, Math.min(100, progress)) : undefined;
  const hasSparkline = Array.isArray(sparkline) && sparkline.length >= 2;

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <p className="eyebrow min-w-0 truncate">{label}</p>
        <div className="flex items-center gap-1.5 flex-shrink-0">
          {typeof delta === 'number' && Number.isFinite(delta) && delta !== 0 && (
            <span
              className="rounded-full px-1.5 py-0.5 text-[10px] font-semibold tabular-nums"
              style={{
                background: `color-mix(in oklch, ${color} 14%, transparent)`,
                color,
              }}
            >
              {delta > 0 ? `+${delta}` : delta}
            </span>
          )}
          <span
            className="mt-0.5 h-1.5 w-1.5 flex-shrink-0 rounded-full"
            style={{ background: color }}
            aria-hidden="true"
          />
        </div>
      </div>

      <div className="flex items-end justify-between gap-2 min-w-0">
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
        {hasSparkline && <SparklineSvg points={sparkline} color={color} />}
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
    </>
  );

  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={`premium-card flex h-full w-full flex-col justify-between gap-4 text-left transition-colors hover:border-[var(--border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--ring)] ${className}`}
        title={tooltip}
      >
        {content}
      </button>
    );
  }

  return (
    <div
      className={`premium-card flex h-full flex-col justify-between gap-4 ${className}`}
      title={tooltip}
    >
      {content}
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
