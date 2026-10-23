import { useState, type ReactNode } from 'react';

type DomainColor = 'violet' | 'sky' | 'teal' | 'coral' | 'amber' | 'emerald';

interface KpiCardProps {
  label: string;
  value: string | number;
  delta?: { value: string; positive: boolean };
  domain?: DomainColor;
  chart?: 'donut' | 'sparkline';
  chartValue?: number;
  children?: ReactNode;
  className?: string;
  tooltip?: string;
}

const DOMAIN_NAMES: Record<DomainColor, string> = {
  violet: 'var(--violet)',
  sky: 'var(--sky)',
  teal: 'var(--teal)',
  coral: 'var(--coral)',
  amber: 'var(--amber)',
  emerald: 'var(--emerald)',
};

export function KpiCard2026({
  label,
  value,
  delta,
  domain = 'violet',
  chart,
  chartValue = 75,
  children,
  className = '',
  tooltip,
}: KpiCardProps) {
  const color = DOMAIN_NAMES[domain];
  const [hovered, setHovered] = useState(false);

  return (
    <div
      className={`flex flex-col gap-3 relative overflow-hidden h-full transition-all duration-300 hover:-translate-y-1 ${className}`}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        background: `linear-gradient(180deg, var(--surface), color-mix(in oklch, ${color} var(--kpi-blend, 5%), var(--surface)))`,
        border: `1px solid color-mix(in oklch, ${color} var(--kpi-border-blend, 15%), var(--border))`,
        borderBottom: `4px solid color-mix(in oklch, ${color} 75%, var(--border-strong))`,
        borderRadius: 'var(--radius-card)',
        boxShadow: `inset 0 1px 0 rgba(255, 255, 255, 0.05), 0 4px 0 0 color-mix(in oklch, ${color} 20%, var(--border)), 0 6px 12px rgba(0, 0, 0, 0.15)`,
        padding: '20px',
      }}
    >
      {/* Domain tint accent */}
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
        style={{
          background: `radial-gradient(circle, color-mix(in oklch, ${color} 8%, transparent) 0%, transparent 70%)`,
          transform: 'translate(30%, -30%)',
        }}
      />

      <div className="relative z-10 flex items-center justify-between gap-4 h-full w-full">
        {/* Left side: stacked details */}
        <div className="flex flex-col gap-2 flex-1 min-w-0">
          {/* Label with tiny color square */}
          <div className="flex items-start gap-1.5 min-w-0">
            <div className="w-2 h-2 rounded-[2px] flex-shrink-0 mt-1" style={{ backgroundColor: color }} />
            <span
              className="text-[10px] font-bold uppercase tracking-[0.1em] leading-normal break-words"
              style={{ color: 'var(--muted-foreground)' }}
            >
              {label}
            </span>
          </div>

          {/* Value */}
          <div className="flex items-baseline gap-0.5 min-w-0">
            <span
              className="text-3xl font-bold tabular-nums leading-none tracking-tight"
              style={{ color: 'var(--foreground)' }}
            >
              {value}
            </span>
            {(label.toLowerCase().includes('score') || label.toLowerCase().includes('puntuación') || label.toLowerCase().includes('arquitectura')) && (
              <span className="text-sm font-semibold text-[var(--muted-foreground)]">/100</span>
            )}
          </div>

          {/* Trend Delta */}
          {delta && (
            <span
              className="text-[10px] font-semibold tracking-wide whitespace-nowrap"
              style={{ color: delta.positive ? 'var(--emerald)' : 'var(--coral)' }}
            >
              {delta.positive ? '↑' : '↓'} {delta.value}
            </span>
          )}
        </div>

        {/* Right side: Chart representation */}
        <div className="flex-shrink-0 flex items-center justify-center">
          {chart === 'donut' && (
            <div className="relative flex items-center justify-center w-12 h-12">
              <svg width="48" height="48" viewBox="0 0 36 36" className="transform -rotate-90">
                <circle cx="18" cy="18" r="14" fill="none"
                  stroke="var(--surface-muted)" strokeWidth="3.5" />
                <circle cx="18" cy="18" r="14" fill="none"
                  stroke={color} strokeWidth="3.5"
                  strokeDasharray={`${chartValue * 0.88} 100`}
                  strokeLinecap="round" />
              </svg>
              <span className="absolute text-[10px] font-bold" style={{ color }}>
                {chartValue}%
              </span>
            </div>
          )}

          {chart === 'sparkline' && (
            <div className="flex items-end gap-[2px] h-10 w-16">
              {Array.from({ length: 11 }, (_, i) => (
                <div
                  key={i}
                  className="w-[4px] rounded-full"
                  style={{
                    // Decorative, deterministic bars derived from the value.
                    // No random data and no implied historical trend.
                    height: `${20 + ((Math.round(chartValue) + i * 17) % 70)}%`,
                    background: color,
                    opacity: 0.85,
                  }}
                />
              ))}
            </div>
          )}
        </div>
      </div>
      {children}

      {/* Floating Description Tooltip */}
      {tooltip && hovered && (
        <div 
          className="absolute z-50 bg-slate-950/95 text-slate-100 text-[10px] font-medium rounded-lg p-2.5 shadow-2xl border border-slate-800 backdrop-blur-md transition-all duration-150 leading-relaxed pointer-events-none text-left"
          style={{
            bottom: '8px',
            left: '8px',
            right: '8px',
            boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.5)',
          }}
        >
          {tooltip}
        </div>
      )}
    </div>
  );
}

interface MetricCardsRowProps {
  children: ReactNode;
  className?: string;
}

export function MetricCardsRow({ children, className = '' }: MetricCardsRowProps) {
  return (
    <div className={`grid grid-cols-12 gap-4 ${className}`}>
      {children}
    </div>
  );
}

interface MetricCardSlotProps {
  colSpan?: number;
  children: ReactNode;
}

export function MetricCardSlot({ colSpan = 2, children }: MetricCardSlotProps) {
  return (
    <div className={`col-span-${colSpan}`}>
      {children}
    </div>
  );
}
