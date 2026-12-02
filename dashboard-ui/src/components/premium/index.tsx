import type { CSSProperties, ReactNode } from 'react';
import { AlertTriangle, CheckCircle2, Circle, Inbox, Info, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

type Tone = 'gold' | 'teal' | 'rose' | 'sky' | 'emerald' | 'coral' | 'neutral';

const TONE_COLOR: Record<Tone, string> = {
  gold: 'var(--gold)',
  teal: 'var(--teal)',
  rose: 'var(--rose)',
  sky: 'var(--sky)',
  emerald: 'var(--emerald)',
  coral: 'var(--coral)',
  neutral: 'var(--muted-foreground)',
};

export function PremiumCard({
  children,
  className = '',
  interactive = false,
  flat = false,
  style,
  as: Tag = 'div',
}: {
  children: ReactNode;
  className?: string;
  interactive?: boolean;
  flat?: boolean;
  style?: CSSProperties;
  as?: 'div' | 'section' | 'article' | 'aside';
}) {
  const base = flat ? 'premium-card-flat' : 'premium-card';
  return (
    <Tag
      className={`${base} ${interactive ? 'premium-card-interactive' : ''} ${className}`}
      style={style}
    >
      {children}
    </Tag>
  );
}

export function GlassPanel({
  children,
  className = '',
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div className={`glass-panel ${className}`} style={style}>
      {children}
    </div>
  );
}

export function PageHeader({
  eyebrow,
  title,
  description,
  actions,
  meta,
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  meta?: ReactNode;
}) {
  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0 space-y-2">
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 className="display-serif text-3xl text-[var(--foreground)] sm:text-4xl">{title}</h1>
        {description && (
          <p className="max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">{description}</p>
        )}
        {meta && <div className="flex flex-wrap items-center gap-x-4 gap-y-2 pt-1">{meta}</div>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2 md:justify-end">{actions}</div>}
    </header>
  );
}

export function SectionHeader({
  title,
  description,
  actions,
  className = '',
}: {
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-wrap items-end justify-between gap-3 ${className}`}>
      <div className="min-w-0">
        <h2 className="text-sm font-semibold tracking-tight text-[var(--foreground)]">{title}</h2>
        {description && <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{description}</p>}
      </div>
      {actions}
    </div>
  );
}

const TONE_ICON: Record<Tone, typeof Info> = {
  gold: AlertTriangle,
  teal: Sparkles,
  rose: Info,
  sky: Info,
  emerald: CheckCircle2,
  coral: XCircle,
  neutral: Circle,
};

export function StatusPill({
  children,
  tone = 'neutral',
  dot = true,
  className = '',
}: {
  children: ReactNode;
  tone?: Tone;
  dot?: boolean;
  className?: string;
}) {
  const color = TONE_COLOR[tone];
  const ToneIcon = TONE_ICON[tone];
  return (
    <span
      data-tone={tone}
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-semibold ${className}`}
      style={{
        color,
        borderColor: `color-mix(in oklch, ${color} 28%, transparent)`,
        background: `color-mix(in oklch, ${color} 10%, transparent)`,
      }}
    >
      {dot && <ToneIcon size={12} aria-hidden="true" className="shrink-0" />}
      {children}
    </span>
  );
}

export function Metric({
  label,
  value,
  hint,
  tone = 'neutral',
}: {
  label: string;
  value: ReactNode;
  hint?: ReactNode;
  tone?: Tone;
}) {
  return (
    <div className="min-w-0">
      <p className="eyebrow truncate">{label}</p>
      <p
        className="mt-1 text-2xl font-semibold tabular-nums tracking-tight"
        style={{ color: tone === 'neutral' ? 'var(--foreground)' : TONE_COLOR[tone] }}
      >
        {value}
      </p>
      {hint && <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">{hint}</p>}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
  className = '',
}: {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}) {
  return (
    <div className={`flex flex-col items-center justify-center rounded-[var(--radius-lg)] border border-dashed border-[var(--border)] px-6 py-12 text-center ${className}`}>
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--surface-muted)] text-[var(--faint-foreground)]">
        {icon ?? <Inbox size={20} aria-hidden="true" />}
      </div>
      <p className="text-sm font-semibold text-[var(--foreground)]">{title}</p>
      {description && <p className="mt-1 max-w-sm text-xs leading-relaxed text-[var(--muted-foreground)]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title,
  description,
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  const { t } = useTranslation();
  const resolvedTitle = title ?? t.get('projectHub.loadError');
  return (
    <div
      className="flex flex-col items-center justify-center rounded-[var(--radius-lg)] border px-6 py-10 text-center"
      style={{
        borderColor: 'color-mix(in oklch, var(--coral) 30%, transparent)',
        background: 'color-mix(in oklch, var(--coral) 8%, transparent)',
      }}
    >
      <AlertTriangle className="mb-3 text-[var(--coral)]" size={22} aria-hidden="true" />
      <p className="text-sm font-semibold text-[var(--foreground)]">{resolvedTitle}</p>
      {description && <p className="mt-1 max-w-md text-xs text-[var(--muted-foreground)]">{description}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-secondary mt-4 px-3 py-1.5 text-xs">
          <RefreshCw size={13} aria-hidden="true" />
          {t.get('projectHub.retry')}
        </button>
      )}
    </div>
  );
}

export function SkeletonBlock({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}

export function Divider({ className = '' }: { className?: string }) {
  return <div className={`h-px w-full bg-[var(--border)] ${className}`} role="presentation" />;
}

export { TONE_COLOR };
export type { Tone };
