import { type ReactNode } from 'react';

const SEVERITY_CONFIG = {
  critical: { color: 'var(--coral)', label: 'CRITICAL' },
  high:     { color: 'var(--coral)', label: 'HIGH' },
  medium:   { color: 'var(--amber)', label: 'MEDIUM' },
  low:      { color: 'var(--sky)',   label: 'LOW' },
  info:     { color: 'var(--sky)',   label: 'INFO' },
  ok:       { color: 'var(--emerald)', label: 'OK' },
  success:  { color: 'var(--emerald)', label: 'SUCCESS' },
  warning:  { color: 'var(--amber)', label: 'WARNING' },
  error:    { color: 'var(--coral)', label: 'ERROR' },
} as const;

type Severity = keyof typeof SEVERITY_CONFIG;

interface BadgeProps {
  severity?: Severity;
  children?: ReactNode;
  className?: string;
}

export function Badge({ severity = 'info', children, className = '' }: BadgeProps) {
  const cfg = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.info;
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase ${className}`}
      style={{
        background: `color-mix(in oklch, ${cfg.color} 12%, transparent)`,
        color: cfg.color,
      }}
    >
      {children}
    </span>
  );
}

interface SeverityBadgeProps {
  severity: Severity;
}

export function SeverityBadge({ severity }: SeverityBadgeProps) {
  const cfg = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.info;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold uppercase"
      style={{
        background: `color-mix(in oklch, ${cfg.color} 12%, transparent)`,
        color: cfg.color,
      }}
    >
      {cfg.label}
    </span>
  );
}
