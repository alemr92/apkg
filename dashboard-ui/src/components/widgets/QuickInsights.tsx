import { useMemo } from 'react';
import { ArrowRight, Info } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { EmptyState } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

interface QuickInsightsProps {
  model?: AnalysisModel;
}

export function QuickInsights({ model }: QuickInsightsProps) {
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const { t } = useTranslation();

  const insights = useMemo(() => {
    const archInsights = model?.architecture_analysis?.insights as unknown;
    const archRecord =
      archInsights && typeof archInsights === 'object' && !Array.isArray(archInsights)
        ? (archInsights as { top_insights?: unknown; all?: unknown })
        : null;
    const list: unknown =
      archInsights != null
        ? Array.isArray(archInsights)
          ? archInsights
          : archRecord?.top_insights || archRecord?.all || null
        : model?.summary?.insights;

    if (!Array.isArray(list)) return [];
    return list.slice(0, 4).map((rawInsight: unknown) => {
      const insight = (rawInsight ?? {}) as {
        title?: string;
        message?: string;
        description?: string;
        priority?: string;
      };
      return {
        title: insight.title || insight.message || insight.description || t.get('insightsWidget.fallback'),
        priority: String(insight.priority || 'info').toLowerCase(),
      };
    });
  }, [model, t]);

  const priorityColor = (priority: string) => {
    if (priority === 'critical') return 'var(--coral)';
    if (priority === 'high') return 'var(--gold)';
    return 'var(--teal)';
  };

  return (
    <div className="premium-card flex h-full flex-col justify-between gap-4">
      <div>
        <p className="eyebrow">{t.get('insightsWidget.eyebrow')}</p>
        {insights.length === 0 ? (
          <div className="mt-3">
            <EmptyState
              title={t.get('insightsWidget.emptyTitle')}
              description={t.get('insightsWidget.emptyDesc')}
              icon={<Info size={18} aria-hidden="true" />}
            />
          </div>
        ) : (
          <ul className="mt-3 flex flex-col gap-2.5">
            {insights.map((insight) => (
              <li key={insight.title} className="flex items-start gap-2.5">
                <span
                  className="mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full"
                  style={{ background: priorityColor(insight.priority) }}
                  aria-hidden="true"
                />
                <span className="text-xs leading-relaxed text-[var(--foreground)]">{insight.title}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <button
        type="button"
        onClick={() => setActiveSection('architecture')}
        className="flex items-center gap-1 self-start text-[11px] font-semibold text-[var(--primary)] transition-colors hover:text-[var(--foreground)]"
      >
        {t.get('insightsWidget.viewArchitecture')}
        <ArrowRight size={12} aria-hidden="true" />
      </button>
    </div>
  );
}
