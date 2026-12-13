import { useMemo } from 'react';
import { AlertTriangle, AlertCircle, Info, ChevronRight } from 'lucide-react';
import { SeverityBadge } from '../ui/badge.tsx';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { EmptyState } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

interface RiskAlertFeedProps {
  model?: AnalysisModel;
}

interface RawRisk {
  id?: string;
  type?: string;
  severity?: string;
  description?: string;
  title?: string;
  message?: string;
  entity?: string;
  component?: string;
  affected_entity?: string;
}

type AlertSeverity = 'critical' | 'high' | 'medium' | 'low';

interface RiskAlert {
  id: string;
  severity: AlertSeverity;
  title: string;
  type: string | null;
  component: string | null;
}

function asRiskArray(value: unknown): RawRisk[] | null {
  return Array.isArray(value) ? (value as RawRisk[]) : null;
}

const SEVERITY_ICONS: Record<string, typeof Info> = {
  critical: AlertTriangle,
  high: AlertCircle,
  medium: Info,
  low: Info,
};

const SEVERITY_ORDER: Record<string, number> = { critical: 0, high: 1, medium: 2, low: 3 };

const SEVERITY_COLOR: Record<string, string> = {
  critical: 'var(--coral)',
  high: 'var(--gold)',
  medium: 'var(--sky)',
  low: 'var(--emerald)',
};

export function RiskAlertFeed({ model }: RiskAlertFeedProps) {
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const { t } = useTranslation();

  const { alerts, total } = useMemo((): { alerts: RiskAlert[]; total: number } => {
    const archSmells = model?.architecture_analysis?.smells as
      | { detected?: unknown; smells?: unknown }
      | undefined;
    const rawModel = model as unknown as { risks?: unknown } | undefined;
    const risks: RawRisk[] =
      asRiskArray(model?.smell_analysis?.smells) ||
      asRiskArray(archSmells?.detected) ||
      asRiskArray(archSmells?.smells) ||
      asRiskArray(rawModel?.risks) ||
      asRiskArray(model?.summary?.risks) ||
      [];

    if (risks.length === 0) return { alerts: [], total: 0 };

    const normalized: RiskAlert[] = risks.map((r, i: number) => {
      const severity = String(r.severity || 'medium').toLowerCase();
      return {
        id: r.id || `${r.type || 'smell'}-${r.entity || i}-${i}`,
        severity: (['critical', 'high', 'medium', 'low'].includes(severity) ? severity : 'medium') as AlertSeverity,
        title: r.description || r.title || r.message || r.type || t.get('riskFeed.fallback'),
        type: r.type || null,
        component: r.entity || r.component || r.affected_entity || null,
      };
    });

    const sorted = normalized.sort(
      (a, b) => (SEVERITY_ORDER[a.severity] ?? 9) - (SEVERITY_ORDER[b.severity] ?? 9),
    );

    return { alerts: sorted.slice(0, 6), total: risks.length };
  }, [model, t]);

  return (
    <div className="premium-card flex h-full flex-col overflow-hidden p-0">
      <div className="flex items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3">
        <div className="flex min-w-0 items-center gap-2">
          <AlertTriangle size={14} className="flex-shrink-0 text-[var(--coral)]" aria-hidden="true" />
          <span className="truncate text-xs font-semibold text-[var(--foreground)]">{t.get('riskFeed.title')}</span>
          <span className="rounded-full bg-[var(--surface-muted)] px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-[var(--muted-foreground)]">
            {total}
          </span>
        </div>
        <span className="flex-shrink-0 text-[10px] text-[var(--faint-foreground)]">{t.get('riskFeed.staticModel')}</span>
      </div>

      <div className="flex-1 overflow-y-auto">
        {alerts.length === 0 ? (
          <div className="p-4">
            <EmptyState
              title={t.get('riskFeed.emptyTitle')}
              description={t.get('riskFeed.emptyDesc')}
              icon={<Info size={18} aria-hidden="true" />}
            />
          </div>
        ) : (
          <ul className="divide-y divide-[var(--border)]">
            {alerts.map((alert) => {
              const Icon = SEVERITY_ICONS[alert.severity] || Info;
              const color = SEVERITY_COLOR[alert.severity] || 'var(--sky)';
              return (
                <li key={alert.id} className="flex items-start gap-3 px-4 py-3">
                  <Icon size={14} style={{ color }} className="mt-0.5 flex-shrink-0" aria-hidden="true" />
                  <div className="min-w-0 flex-1">
                    <SeverityBadge severity={alert.severity} />
                    <p className="mt-1 line-clamp-2 text-xs font-medium leading-relaxed text-[var(--foreground)]">
                      {alert.title}
                    </p>
                    {alert.component && (
                      <p className="mt-1 truncate font-mono text-[10px] text-[var(--faint-foreground)]">
                        {alert.component}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={() => setActiveSection('risks')}
        className="flex items-center justify-center gap-1 border-t border-[var(--border)] px-4 py-2.5 text-xs font-semibold text-[var(--primary)] transition-colors hover:bg-[var(--surface-muted)]"
      >
        {t.get('riskFeed.viewAll')}
        <ChevronRight size={13} aria-hidden="true" />
      </button>
    </div>
  );
}
