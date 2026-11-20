import { type ReactNode } from 'react';
import { useTranslation } from '@/hooks/useTranslation';

const SEVERITY_CONFIG = {
  critical: { color: 'var(--coral)', labelKey: 'severity.critical' },
  high:     { color: 'var(--coral)', labelKey: 'severity.high' },
  medium:   { color: 'var(--amber)', labelKey: 'severity.medium' },
  low:      { color: 'var(--sky)',   labelKey: 'severity.low' },
  info:     { color: 'var(--sky)',   labelKey: 'severity.info' },
  ok:       { color: 'var(--emerald)', labelKey: 'severity.ok' },
  success:  { color: 'var(--emerald)', labelKey: 'severity.success' },
  warning:  { color: 'var(--amber)', labelKey: 'severity.warning' },
  error:    { color: 'var(--coral)', labelKey: 'severity.error' },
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
      className={`inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[11px] font-semibold ${className}`}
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
  const { t } = useTranslation();
  const cfg = SEVERITY_CONFIG[severity] ?? SEVERITY_CONFIG.info;
  return (
    <span
      className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-semibold"
      style={{
        background: `color-mix(in oklch, ${cfg.color} 12%, transparent)`,
        color: cfg.color,
      }}
    >
      {t.get(cfg.labelKey)}
    </span>
  );
}
