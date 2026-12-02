import { useMemo } from 'react';
import type { AnalysisModel, Summary } from '@/types';
import { KpiCard2026 } from '../ui/KpiCard2026.tsx';
import { SectionHeader } from '../premium';
import { useTranslation } from '@/hooks/useTranslation';
import { useDashboardStore } from '@/state/dashboardStore';

interface KPICardsSectionProps {
  model: AnalysisModel;
  summary: Summary;
  timeline?: Array<{ score?: number | null }>;
}

type Tone = 'gold' | 'teal' | 'rose' | 'sky' | 'emerald' | 'coral' | 'neutral';

function readScore(value: unknown): number {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.round(value);
  if (value && typeof value === 'object' && 'score' in value) {
    const nested = (value as { score?: unknown }).score;
    if (typeof nested === 'number' && Number.isFinite(nested)) return Math.round(nested);
  }
  return 0;
}

function bandFor(score: number, t: { get: (key: string) => string }): { label: string; tone: Tone } {
  if (score >= 80) return { label: t.get('kpiCards.solid'), tone: 'emerald' };
  if (score >= 60) return { label: t.get('kpiCards.moderate'), tone: 'gold' };
  if (score >= 40) return { label: t.get('kpiCards.atRisk'), tone: 'coral' };
  return { label: t.get('kpiCards.critical'), tone: 'coral' };
}

export function KPICardsSection({ model, summary, timeline = [] }: KPICardsSectionProps) {
  const { t } = useTranslation();
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);

  const scoreSparkline = useMemo(
    () =>
      timeline
        .map((snap) => snap?.score)
        .filter((s): s is number => typeof s === 'number' && Number.isFinite(s))
        .slice(-8),
    [timeline],
  );

  const scoreDelta = useMemo(() => {
    if (scoreSparkline.length < 2) return null;
    const prev = scoreSparkline[scoreSparkline.length - 2];
    const curr = scoreSparkline[scoreSparkline.length - 1];
    return Math.round(curr - prev);
  }, [scoreSparkline]);
  const kpiData = useMemo(() => {
    const score = summary?.score || {};
    const overall = typeof score.overall === 'number' ? Math.round(score.overall) : 0;
    const dimensions = score.dimensions || {};
    const smellAnalysis = (model as any)?.smell_analysis;
    const detectedSmells = Array.isArray(smellAnalysis?.smells) ? smellAnalysis.smells.length : 0;
    const totalSmells =
      typeof smellAnalysis?.total_count === 'number' ? smellAnalysis.total_count : detectedSmells;
    const criticalRisks = (() => {
      const bySeverity = smellAnalysis?.by_severity?.critical;
      if (Array.isArray(bySeverity)) return bySeverity.length;
      if (typeof bySeverity === 'number') return bySeverity;
      if (Array.isArray(smellAnalysis?.smells)) {
        return smellAnalysis.smells.filter(
          (smell: any) => String(smell?.severity || '').toLowerCase() === 'critical',
        ).length;
      }
      if (Array.isArray(smellAnalysis?.critical)) return smellAnalysis.critical.length;
      return 0;
    })();

    return {
      overall,
      complexity: readScore(dimensions.complexity),
      coupling: readScore(dimensions.coupling),
      maintainability: readScore(dimensions.maintainability),
      totalSmells,
      criticalRisks,
    };
  }, [summary, model]);

  const band = bandFor(kpiData.overall, t);

  const cards: Array<{
    label: string;
    value: number;
    unit?: string;
    hint: string;
    tone: Tone;
    progress?: number;
    sparkline?: number[];
    delta?: number | null;
    tooltip: string;
    targetSection: string;
  }> = [
    {
      label: t.get('kpiCards.score'),
      value: kpiData.overall,
      unit: '/100',
      hint: band.label,
      tone: band.tone,
      progress: kpiData.overall,
      sparkline: scoreSparkline,
      delta: scoreDelta,
      tooltip: t.get('kpiCards.scoreTooltip'),
      targetSection: 'architecture',
    },
    {
      label: t.get('kpiCards.complexity'),
      value: kpiData.complexity,
      unit: '/100',
      hint: t.get('kpiCards.complexityHint'),
      tone: 'teal',
      progress: kpiData.complexity,
      tooltip: t.get('kpiCards.complexityTooltip'),
      targetSection: 'architecture',
    },
    {
      label: t.get('kpiCards.coupling'),
      value: kpiData.coupling,
      unit: '/100',
      hint: t.get('kpiCards.couplingHint'),
      tone: 'sky',
      progress: kpiData.coupling,
      tooltip: t.get('kpiCards.couplingTooltip'),
      targetSection: 'topology',
    },
    {
      label: t.get('kpiCards.maintainability'),
      value: kpiData.maintainability,
      unit: '/100',
      hint: t.get('kpiCards.maintainabilityHint'),
      tone: 'emerald',
      progress: kpiData.maintainability,
      tooltip: t.get('kpiCards.maintainabilityTooltip'),
      targetSection: 'architecture',
    },
    {
      label: t.get('kpiCards.findings'),
      value: kpiData.totalSmells,
      hint: t.get('kpiCards.findingsHint'),
      tone: 'rose',
      tooltip: t.get('kpiCards.findingsTooltip'),
      targetSection: 'risks',
    },
    {
      label: t.get('kpiCards.criticalRisks'),
      value: kpiData.criticalRisks,
      hint: kpiData.criticalRisks > 0 ? t.get('kpiCards.criticalYes') : t.get('kpiCards.criticalNo'),
      tone: 'coral',
      tooltip: t.get('kpiCards.criticalTooltip'),
      targetSection: 'risks',
    },
  ];

  return (
    <section aria-labelledby="quality-heading" className="space-y-3">
      <SectionHeader
        title={<span id="quality-heading">{t.get('kpiCards.sectionTitle')}</span>}
        description={t.get('kpiCards.sectionDesc')}
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        {cards.map((card) => (
          <KpiCard2026
            key={card.label}
            label={card.label}
            value={card.value}
            unit={card.unit}
            hint={card.hint}
            tone={card.tone}
            progress={card.progress}
            sparkline={card.sparkline}
            delta={card.delta}
            tooltip={card.tooltip}
            onClick={() => setActiveSection(card.targetSection)}
          />
        ))}
      </div>
    </section>
  );
}
