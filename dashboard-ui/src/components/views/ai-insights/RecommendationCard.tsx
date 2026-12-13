/**
 * Recommendation card for AIInsightsView (FE-05 split).
 *
 * Presentational extract of the per-recommendation card: header badge,
 * metrics, priority/impact/effort/ROI chips, expandable rationale,
 * actions (preview/dismiss/discuss) and the pending-change preview.
 * All state and handlers stay in AIInsightsView; this receives them.
 */
import { Check, ChevronDown, ChevronRight } from 'lucide-react';
import { Badge } from '../../ui/badge.tsx';
import { PremiumCard } from '@/components/premium';
import type { NormalizedRecommendation } from '@/lib/recommendations';
import {
  IMPACT_COLORS,
  PRIORITY_COLORS,
  categoryBadge,
  categoryLabel,
  type Translator,
} from './config';

export interface PendingPreview {
  recId: string;
  file: string;
  diff: string;
  backup: string | null;
}

interface RecommendationCardProps {
  rec: NormalizedRecommendation;
  t: Translator;
  formatNumber: (value: number) => string;
  metricLabel: (key: string) => string;
  isApplied: boolean;
  expanded: boolean;
  onToggleExpanded: () => void;
  onPreview: () => void;
  onDismiss: () => void;
  onDiscuss: () => void;
  isRefactoring: boolean;
  pendingPreview: PendingPreview | null;
  onConfirm: () => void;
  onCancelPreview: () => void;
}

export function RecommendationCard({
  rec,
  t,
  formatNumber,
  metricLabel,
  isApplied,
  expanded,
  onToggleExpanded,
  onPreview,
  onDismiss,
  onDiscuss,
  isRefactoring,
  pendingPreview,
  onConfirm,
  onCancelPreview,
}: RecommendationCardProps) {
  const impactColor = rec.impact ? IMPACT_COLORS[rec.impact] || 'var(--muted-foreground)' : null;
  const priorityColor = rec.priority
    ? PRIORITY_COLORS[rec.priority.toLowerCase()] || 'var(--muted-foreground)'
    : null;
  const isStrength = rec.category === 'strength' || rec.category === 'observation';

  return (
    <PremiumCard className="flex flex-col gap-3 p-5">
      <div className="flex items-center justify-between gap-2">
        <Badge severity={categoryBadge(rec.category)}>{categoryLabel(rec.category, t)}</Badge>
        {isApplied && (
          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[var(--emerald)]">
            <Check size={11} aria-hidden="true" />
            {t.get('aiInsights.applied')}
          </span>
        )}
      </div>

      <h3 className="text-base font-semibold text-[var(--foreground)]">
        {rec.title.replace(/\bScore:/g, t.get('aiInsights.scorePrefix'))}
      </h3>

      <p className="flex-1 text-xs leading-relaxed text-[var(--muted-foreground)]">{rec.description}</p>

      {rec.metrics.length > 0 && (
        <ul className="space-y-1" aria-label={t.get('aiInsights.metricsTitle')}>
          {rec.metrics.slice(0, 3).map((metric) => (
            <li
              key={metric.key}
              className="flex flex-wrap items-baseline gap-1.5 text-[10px] text-[var(--muted-foreground)]"
            >
              <span className="font-semibold text-[var(--foreground)]">
                {metricLabel(metric.key)}
              </span>
              {metric.before !== null && (
                <span>
                  {t.replace(t.get('aiInsights.metricBefore'), {
                    value: formatNumber(metric.before),
                  })}
                </span>
              )}
              {metric.after !== null && (
                <span className="text-[var(--emerald)]">
                  {t.replace(t.get('aiInsights.metricAfter'), {
                    value: formatNumber(metric.after),
                  })}
                </span>
              )}
            </li>
          ))}
        </ul>
      )}

      <div className="mt-auto flex flex-wrap items-center gap-2 pt-2">
        {rec.priority && (
          <span
            className="flex-shrink-0 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase"
            style={{
              borderColor: priorityColor || 'var(--border)',
              background: `color-mix(in oklch, ${priorityColor || 'var(--muted-foreground)'} 8%, transparent)`,
              color: priorityColor || 'var(--muted-foreground)',
            }}
          >
            {t.replace(t.get('aiInsights.priority'), {
              priority: t.get(`aiInsights.priorityLabels.${rec.priority}`, rec.priority),
            })}
          </span>
        )}
        {rec.impact && (
          <span
            className="flex-shrink-0 rounded border px-2 py-0.5 text-[10px] font-semibold uppercase"
            style={{
              borderColor: impactColor || 'var(--border)',
              background: `color-mix(in oklch, ${impactColor || 'var(--muted-foreground)'} 8%, transparent)`,
              color: impactColor || 'var(--muted-foreground)',
            }}
          >
            {t.replace(t.get('aiInsights.impact'), {
              impact: t.get(`aiInsights.impactLabels.${rec.impact}`, rec.impact),
            })}
          </span>
        )}
        {rec.effort && (
          <span className="flex-shrink-0 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--muted-foreground)]">
            {t.get(`aiInsights.effort.${rec.effort}`, rec.effort)}
          </span>
        )}
        {rec.roiScore !== null && (
          <span className="flex-shrink-0 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-0.5 text-[10px] font-semibold uppercase text-[var(--muted-foreground)]">
            {t.replace(t.get('aiInsights.roi'), { roi: formatNumber(rec.roiScore) })}
          </span>
        )}
      </div>

      <div className="border-t border-[var(--border)] pt-3">
        <button
          type="button"
          onClick={onToggleExpanded}
          aria-expanded={expanded}
          className="flex items-center gap-1 text-xs font-semibold text-[var(--gold)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
        >
          {expanded ? (
            <ChevronDown size={13} aria-hidden="true" />
          ) : (
            <ChevronRight size={13} aria-hidden="true" />
          )}
          {t.get('aiInsights.why')}
        </button>
        {expanded && (
          <div className="mt-2 space-y-3 rounded bg-[var(--surface-muted)] p-2.5 text-xs leading-relaxed text-[var(--muted-foreground)]">
            {rec.rationale && <p>{rec.rationale}</p>}
            {rec.confidence !== null && (
              <p className="text-[10px] font-semibold uppercase text-[var(--muted-foreground)]">
                {t.replace(t.get('aiInsights.confidence'), {
                  value: formatNumber(Math.round(rec.confidence * 100)),
                })}
              </p>
            )}
            {rec.actionSteps.length > 0 && (
              <div>
                <p className="font-semibold text-[var(--foreground)]">
                  {t.get('aiInsights.actionStepsTitle')}
                </p>
                <ol className="mt-1 list-decimal space-y-1 pl-4">
                  {rec.actionSteps.map((step) => (
                    <li key={step.stepNumber}>
                      {step.description}
                      {step.expectedOutcome && (
                        <span className="block text-[10px] text-[var(--muted-foreground)]">
                          {t.replace(t.get('aiInsights.expectedOutcome'), {
                            outcome: step.expectedOutcome,
                          })}
                        </span>
                      )}
                    </li>
                  ))}
                </ol>
              </div>
            )}
            {rec.affectedEntities.length > 0 && (
              <p>
                {t.replace(t.get('aiInsights.affectedEntities'), {
                  entities: rec.affectedEntities.join(', '),
                })}
              </p>
            )}
            {rec.evidence && Object.keys(rec.evidence).length > 0 && (
              <div>
                <p className="font-semibold text-[var(--foreground)]">
                  {t.get('aiInsights.evidenceTitle')}
                </p>
                <ul className="mt-1 list-disc space-y-0.5 pl-4">
                  {Object.entries(rec.evidence)
                    .filter(
                      ([, value]) =>
                        typeof value === 'number' || typeof value === 'string',
                    )
                    .slice(0, 6)
                    .map(([key, value]) => (
                      <li key={key}>
                        {metricLabel(key)}:{' '}
                        {typeof value === 'number'
                          ? formatNumber(value)
                          : String(value)}
                      </li>
                    ))}
                </ul>
              </div>
            )}
            {!rec.rationale &&
              rec.actionSteps.length === 0 &&
              (!rec.evidence || Object.keys(rec.evidence).length === 0) && (
                <p>{t.get('aiInsights.derivedReasoning')}</p>
              )}
          </div>
        )}
      </div>

      <div className="flex items-center justify-between gap-2 pt-1">
        <div className="flex gap-1.5">
          {!isStrength &&
            (isApplied ? (
              <span className="rounded-lg border border-[color-mix(in_oklch,var(--emerald)_30%,var(--border))] bg-[color-mix(in_oklch,var(--emerald)_10%,transparent)] px-3 py-1.5 text-xs font-semibold text-[var(--emerald)]">
                {t.get('aiInsights.reviewAnnotated')}
              </span>
            ) : (
              <button
                type="button"
                onClick={onPreview}
                disabled={isRefactoring}
                className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
              >
                {isRefactoring
                  ? t.get('aiInsights.preparing')
                  : t.get('aiInsights.previewChange')}
              </button>
            ))}
          <button
            type="button"
            onClick={onDismiss}
            className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
          >
            {t.get('aiInsights.dismiss')}
          </button>
        </div>
        <button
          type="button"
          onClick={onDiscuss}
          className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--gold)] hover:underline"
        >
          {t.get('aiInsights.discuss')}
          <ChevronRight size={12} aria-hidden="true" />
        </button>
      </div>

      {pendingPreview?.recId === rec.id && (
        <div className="mt-3 space-y-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3">
          <div className="flex items-center justify-between gap-2">
            <p className="text-xs font-semibold text-[var(--foreground)]">
              {t.get('aiInsights.changePreview')}
            </p>
            <code className="text-[10px] text-[var(--muted-foreground)]">{pendingPreview.file}</code>
          </div>
          <pre className="max-h-48 overflow-auto rounded bg-[#07110f] p-2 text-[10px] leading-relaxed text-[#d1fae5]">
            {pendingPreview.diff || t.get('aiInsights.noChanges')}
          </pre>
          <p className="text-[10px] text-[var(--muted-foreground)]">
            {t.get('aiInsights.previewNotice')}
          </p>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={onConfirm}
              disabled={isRefactoring}
              className="rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] disabled:opacity-50"
            >
              {isRefactoring
                ? t.get('aiInsights.writing')
                : t.get('aiInsights.confirmWrite')}
            </button>
            <button
              type="button"
              onClick={onCancelPreview}
              className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--foreground)]"
            >
              {t.get('aiInsights.cancel')}
            </button>
          </div>
        </div>
      )}
    </PremiumCard>
  );
}
