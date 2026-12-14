import { useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CheckCircle2, Download, Info, ShieldAlert, ShieldCheck } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { api } from '@/lib/api';
import { PageHeader, PremiumCard, SectionHeader, StatusPill } from '@/components/premium';
import { EmptyState } from '@/components/shared/RouteState';
import { useTranslation } from '@/hooks/useTranslation';

interface ComplianceViewProps {
  model: AnalysisModel;
}

const DIMENSION_META: Record<string, { labelKey: string; descriptionKey: string; color: string }> = {
  maintainability: {
    labelKey: 'complianceView.dimensionMeta.maintainability.label',
    descriptionKey: 'complianceView.dimensionMeta.maintainability.description',
    color: 'var(--teal)',
  },
  modularity: {
    labelKey: 'complianceView.dimensionMeta.modularity.label',
    descriptionKey: 'complianceView.dimensionMeta.modularity.description',
    color: 'var(--gold)',
  },
  cohesion: {
    labelKey: 'complianceView.dimensionMeta.cohesion.label',
    descriptionKey: 'complianceView.dimensionMeta.cohesion.description',
    color: 'var(--sky)',
  },
  complexity: {
    labelKey: 'complianceView.dimensionMeta.complexity.label',
    descriptionKey: 'complianceView.dimensionMeta.complexity.description',
    color: 'var(--rose)',
  },
  layering: {
    labelKey: 'complianceView.dimensionMeta.layering.label',
    descriptionKey: 'complianceView.dimensionMeta.layering.description',
    color: 'var(--coral)',
  },
  coupling: {
    labelKey: 'complianceView.dimensionMeta.coupling.label',
    descriptionKey: 'complianceView.dimensionMeta.coupling.description',
    color: 'var(--emerald)',
  },
};

function toNumber(value: unknown): number {
  if (typeof value === 'number') return value;
  if (value && typeof value === 'object' && 'score' in value) {
    return Number((value as { score?: unknown }).score) || 0;
  }
  return Number(value) || 0;
}

function statusFor(score: number): 'pass' | 'partial' | 'fail' {
  if (score >= 70) return 'pass';
  if (score >= 50) return 'partial';
  return 'fail';
}

const STATUS_KEYS: Record<'pass' | 'partial' | 'fail', string> = {
  pass: 'complianceView.dimensionStatus.pass',
  partial: 'complianceView.dimensionStatus.partial',
  fail: 'complianceView.dimensionStatus.fail',
};

const STATUS_TONE = {
  pass: 'emerald',
  partial: 'gold',
  fail: 'coral',
} as const;

export function ComplianceView({ model }: ComplianceViewProps) {
  const { t } = useTranslation();
  const { projectId } = useParams<{ projectId: string }>();
  const [generating, setGenerating] = useState(false);
  const [pdfError, setPdfError] = useState('');

  const dimensions = useMemo(() => {
    const raw = (model?.architecture_analysis?.score?.dimensions || {}) as Record<string, unknown>;
    return Object.entries(DIMENSION_META)
      .filter(([key]) => raw[key] !== undefined && raw[key] !== null)
      .map(([key, meta]) => {
        const score = Math.round(toNumber(raw[key]));
        return {
          key,
          ...meta,
          label: t.get(meta.labelKey),
          description: t.get(meta.descriptionKey),
          score,
          status: statusFor(score),
        };
      })
      .sort((a, b) => a.score - b.score);
  }, [model, t]);

  const smells = useMemo(() => {
    const list = model?.smell_analysis?.smells;
    return Array.isArray(list) ? list : [];
  }, [model]);

  const criticalCount = useMemo(
    () =>
      smells.filter(
        (smell) => (smell as { severity?: string }).severity === 'critical',
      ).length,
    [smells],
  );

  const graph = (model?.architecture_analysis?.graph ?? {}) as {
    num_nodes?: number;
    num_edges?: number;
    num_cycles?: number;
  };
  const classes = model?.universal?.classes?.length || 0;
  const endpoints =
    (Array.isArray(model?.endpoints) ? model.endpoints.length : 0) ||
    (model?.summary as { endpointCount?: number } | undefined)?.endpointCount ||
    model?.entities?.controllers?.reduce(
      (total: number, controller) => total + (controller.endpoints?.length || 0),
      0,
    ) ||
    0;

  const readiness = dimensions.length
    ? Math.round(dimensions.reduce((total, dimension) => total + dimension.score, 0) / dimensions.length)
    : 0;

  const gaps = dimensions.filter((dimension) => dimension.status !== 'pass');

  const handleGenerateReport = async () => {
    if (!projectId || generating) return;
    setGenerating(true);
    setPdfError('');
    try {
      const blob = await api.exportPDF(projectId, 'audit');
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `${projectId}-resumen.pdf`;
      anchor.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setPdfError(err instanceof Error ? err.message : t.get('complianceView.pdfError'));
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('complianceView.eyebrow')}
        title={t.get('complianceView.title')}
        description={t.get('complianceView.description')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.replace(t.get('complianceView.readiness'), { score: readiness })}
          </span>
        }
        actions={
          <StatusPill tone={readiness >= 70 ? 'emerald' : readiness >= 50 ? 'gold' : 'coral'}>
            {t.get(
              readiness >= 70
                ? 'complianceView.statuses.solid'
                : readiness >= 50
                  ? 'complianceView.statuses.improving'
                  : 'complianceView.statuses.fragile',
            )}
          </StatusPill>
        }
      />

      <div className="flex items-start gap-3 rounded-xl border border-[color-mix(in_oklch,var(--gold)_28%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_7%,var(--surface))] p-4">
        <Info size={20} className="mt-0.5 flex-shrink-0 text-[var(--gold)]" aria-hidden="true" />
        <div className="text-xs leading-relaxed text-[var(--muted-foreground)]">
          <p className="font-semibold text-[var(--foreground)]">
            {t.get('complianceView.scopeTitle')}
          </p>
          <p className="mt-1">{t.get('complianceView.scopeBody')}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {dimensions.length === 0 ? (
          <div className="col-span-full">
            <EmptyState
              unknownLabel={t.get('routeState.unknownValue')}
            />
          </div>
        ) : (
        dimensions.map((dimension) => (
          <PremiumCard key={dimension.key} className="p-5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <h3 className="text-sm font-semibold text-[var(--foreground)]">{dimension.label}</h3>
                <p className="mt-1 text-xs leading-relaxed text-[var(--muted-foreground)]">
                  {dimension.description}
                </p>
              </div>
              <span
                className="text-2xl font-semibold tabular-nums"
                style={{ color: dimension.color }}
              >
                {dimension.score}
              </span>
            </div>
            <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-[var(--surface-muted)]">
              <div
                className="h-full rounded-full"
                style={{ width: `${Math.min(100, Math.max(0, dimension.score))}%`, background: dimension.color }}
              />
            </div>
            <div className="mt-3 flex items-center justify-between">
              <span className="text-[11px] text-[var(--muted-foreground)]">
                {t.get('complianceView.scale')}
              </span>
              <StatusPill tone={STATUS_TONE[dimension.status]}>
                {t.get(STATUS_KEYS[dimension.status])}
              </StatusPill>
            </div>
            </PremiumCard>
        ))
        )}
      </div>

      <div className="grid grid-cols-12 gap-4">
        <PremiumCard className="col-span-12 p-5 lg:col-span-7">
          <SectionHeader
            title={t.get('complianceView.gapsTitle')}
            description={t.get('complianceView.gapsDesc')}
          />
          <div className="mt-4 space-y-2">
            {gaps.length === 0 ? (
              <div className="flex items-center gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs text-[var(--emerald)]">
                <CheckCircle2 size={16} aria-hidden="true" />
                {t.get('complianceView.allPass')}
              </div>
            ) : (
              gaps.map((gap) => (
                <div
                  key={gap.key}
                  className="flex items-center gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3"
                  style={{ borderLeft: `3px solid ${gap.color}` }}
                >
                  <span className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg" style={{ color: gap.color, background: `color-mix(in oklch, ${gap.color} 14%, transparent)` }}>
                    <ShieldAlert size={16} aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[var(--foreground)]">{gap.label}</p>
                    <p className="text-[11px] text-[var(--muted-foreground)]">{gap.description}</p>
                  </div>
                  <span className="text-sm font-semibold tabular-nums" style={{ color: gap.color }}>
                    {gap.score}
                  </span>
                </div>
              ))
            )}
          </div>
        </PremiumCard>

        <PremiumCard className="col-span-12 p-5 lg:col-span-5">
          <SectionHeader
            title={t.get('complianceView.indicatorsTitle')}
            description={t.get('complianceView.indicatorsDesc')}
          />
          <div className="mt-4 space-y-2">
            {[
              { label: t.get('complianceView.indicators.classes'), value: classes },
              { label: t.get('complianceView.indicators.endpoints'), value: endpoints },
              { label: t.get('complianceView.indicators.smells'), value: smells.length },
              {
                label: t.get('complianceView.indicators.critical'),
                value: criticalCount,
                danger: criticalCount > 0,
              },
              { label: t.get('complianceView.indicators.nodes'), value: graph.num_nodes ?? 0 },
              { label: t.get('complianceView.indicators.edges'), value: graph.num_edges ?? 0 },
              {
                label: t.get('complianceView.indicators.cycles'),
                value: graph.num_cycles ?? 0,
                danger: (graph.num_cycles ?? 0) > 0,
              },
            ].map((item) => (
              <div
                key={item.label}
                className="flex items-center justify-between rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2"
              >
                <span className="text-xs text-[var(--muted-foreground)]">{item.label}</span>
                <span
                  className="text-sm font-semibold tabular-nums"
                  style={{ color: item.danger ? 'var(--coral)' : 'var(--foreground)' }}
                >
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </PremiumCard>
      </div>

      <div className="flex flex-col items-end gap-2 border-t border-[var(--border)] pt-4">
        {pdfError && <p className="text-[11px] font-semibold text-[var(--coral)]">{pdfError}</p>}
        <button
          type="button"
          onClick={handleGenerateReport}
          disabled={generating}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--gold)] px-4 py-2 text-sm font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {generating ? (
            <ShieldCheck size={16} aria-hidden="true" />
          ) : (
            <Download size={16} aria-hidden="true" />
          )}
          {generating ? t.get('complianceView.generating') : t.get('complianceView.exportSummary')}
        </button>
      </div>
    </div>
  );
}
