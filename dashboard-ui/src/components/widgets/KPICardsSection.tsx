import { useMemo } from 'react';
import type { AnalysisModel, Summary } from '@/types';
import { KpiCard2026 } from '../ui/KpiCard2026.tsx';
import { SectionHeader } from '../premium';

interface KPICardsSectionProps {
  model: AnalysisModel;
  summary: Summary;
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

function bandFor(score: number): { label: string; tone: Tone } {
  if (score >= 80) return { label: 'Arquitectura sólida', tone: 'emerald' };
  if (score >= 60) return { label: 'Arquitectura moderada', tone: 'gold' };
  if (score >= 40) return { label: 'Arquitectura en riesgo', tone: 'coral' };
  return { label: 'Arquitectura crítica', tone: 'coral' };
}

export function KPICardsSection({ model, summary }: KPICardsSectionProps) {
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

  const band = bandFor(kpiData.overall);

  const cards: Array<{
    label: string;
    value: number;
    unit?: string;
    hint: string;
    tone: Tone;
    progress?: number;
    tooltip: string;
  }> = [
    {
      label: 'Puntuación',
      value: kpiData.overall,
      unit: '/100',
      hint: band.label,
      tone: band.tone,
      progress: kpiData.overall,
      tooltip:
        'Puntuación global que combina complejidad, acoplamiento, mantenibilidad y salud del código.',
    },
    {
      label: 'Complejidad',
      value: kpiData.complexity,
      unit: '/100',
      hint: 'Cuanto más alta, mejor',
      tone: 'teal',
      progress: kpiData.complexity,
      tooltip: 'Puntuación de la dimensión de complejidad. 100 es el mejor valor posible.',
    },
    {
      label: 'Acoplamiento',
      value: kpiData.coupling,
      unit: '/100',
      hint: 'Dependencias entre componentes',
      tone: 'sky',
      progress: kpiData.coupling,
      tooltip: 'Puntuación de acoplamiento. Un valor bajo indica muchas dependencias entre componentes.',
    },
    {
      label: 'Mantenibilidad',
      value: kpiData.maintainability,
      unit: '/100',
      hint: 'Legibilidad y estructura',
      tone: 'emerald',
      progress: kpiData.maintainability,
      tooltip: 'Índice de mantenibilidad basado en legibilidad, duplicación y documentación.',
    },
    {
      label: 'Hallazgos',
      value: kpiData.totalSmells,
      hint: 'Detectados en el último análisis',
      tone: 'rose',
      tooltip: 'Número total de smells detectados por los analizadores deterministas.',
    },
    {
      label: 'Riesgos críticos',
      value: kpiData.criticalRisks,
      hint: kpiData.criticalRisks > 0 ? 'Requieren atención inmediata' : 'Sin hallazgos críticos',
      tone: 'coral',
      tooltip: 'Hallazgos de severidad crítica, como violaciones de capas o accesos directos a datos.',
    },
  ];

  return (
    <section aria-labelledby="quality-heading" className="space-y-3">
      <SectionHeader
        title={<span id="quality-heading">Calidad medida</span>}
        description="Puntuaciones del último análisis. No hay baseline histórico fiable, así que no se muestran deltas."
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
            tooltip={card.tooltip}
          />
        ))}
      </div>
    </section>
  );
}
