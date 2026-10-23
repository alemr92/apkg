import { useMemo } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from '@/hooks/useTranslation';
import type { AnalysisModel, Summary } from '@/types';
import { KpiCard2026 } from '../ui/KpiCard2026.tsx';
import { ExportReportPanel } from '../panels/ExportReportPanel.tsx';

interface KPICardsSectionProps {
  model: AnalysisModel;
  summary: Summary;
}

export function KPICardsSection({ model, summary }: KPICardsSectionProps) {
  const { t } = useTranslation();

  const getScore = (v: unknown, fallback: number): number => {
    if (typeof v === 'number') return v;
    if (v && typeof v === 'object' && 'score' in v) return (v as { score: number }).score;
    return fallback;
  };

  const kpiData = useMemo(() => {
    const score = summary?.score || {};
    // Do not invent fallback values. A missing metric is shown as 0 and the
    // surrounding report can explain that the dimension was not measured.
    const architectureScore = typeof score.overall === 'number' ? Math.round(score.overall) : 0;
    const complexityScore = Math.round(getScore(score.dimensions?.complexity, 0));
    const couplingScore = Math.round(getScore(score.dimensions?.coupling, 0));
    const maintainabilityScore = Math.round(getScore(score.dimensions?.maintainability, 0));
    const hotspots = score.dimensions?.hotspots || 0;
    const risks = score.dimensions?.criticalRisks || (model?.summary?.risks?.length || 0);
    return { architectureScore, complexityScore, couplingScore, maintainabilityScore, hotspots, risks };
  }, [summary, model]);

  // Deltas are intentionally omitted. The dashboard does not have a reliable
  // previous-period baseline here, and the old hardcoded percentages were
  // presented as measured trends.
  const cards = [
    { 
      label: t.get('kpi.architectureScore', 'Architecture Score'), 
      value: kpiData.architectureScore, 
      chart: 'donut' as const, 
      chartValue: kpiData.architectureScore, 
      domain: 'coral' as const,
      tooltip: t.get('kpi.tooltips.architectureScore', 'Calidad general de la arquitectura. Combina métricas de complejidad, acoplamiento, mantenibilidad y salud del código.')
    },
    { 
      label: t.get('kpi.complexity', 'Complexity'), 
      value: kpiData.complexityScore, 
      chart: 'sparkline' as const, 
      chartValue: kpiData.complexityScore,
      domain: 'coral' as const,
      tooltip: t.get('kpi.tooltips.complexity', 'Métrica de complejidad del código. Cuanto más bajo mejor. Mide complejidad ciclomática y volumen de código.')
    },
    { 
      label: t.get('kpi.coupling', 'Coupling'), 
      value: kpiData.couplingScore, 
      chart: 'sparkline' as const, 
      chartValue: kpiData.couplingScore,
      domain: 'coral' as const,
      tooltip: t.get('kpi.tooltips.coupling', 'Nivel de acoplamiento entre componentes. Cuanto más alto, más dependencias entre componentes. Busca bajo acoplamiento.')
    },
    { 
      label: t.get('kpi.maintainability', 'Maintainability'), 
      value: kpiData.maintainabilityScore, 
      chart: 'donut' as const, 
      chartValue: kpiData.maintainabilityScore, 
      domain: 'coral' as const,
      tooltip: t.get('kpi.tooltips.maintainability', 'Índice de mantenibilidad del código. Basado en legibilidad, duplicación de código y documentación.')
    },
    { 
      label: t.get('kpi.hotspots', 'Hotspots'), 
      value: kpiData.hotspots, 
      chart: 'sparkline' as const, 
      chartValue: Math.min(100, kpiData.hotspots * 10),
      domain: 'coral' as const,
      tooltip: t.get('kpi.tooltips.hotspots', 'Áreas de preocupación que necesitan refactorización. Puntuaciones altas indican problemas de calidad de código.')
    },
    { 
      label: t.get('kpi.criticalRisks', 'Critical Risks'), 
      value: kpiData.risks, 
      chart: 'donut' as const, 
      chartValue: Math.max(0, 100 - kpiData.risks * 10), 
      domain: 'coral' as const,
      tooltip: t.get('kpi.tooltips.criticalRisks', 'Problemas críticos detectados: Clases Dios, Dependencias Circulares, Vulnerabilidades de Seguridad, etc.')
    },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.15 } },
  };

  const cardVariants = {
    hidden: { opacity: 0, y: 24, scale: 0.95 },
    visible: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.4, ease: 'easeOut' } },
  };

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="w-full">
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-7 gap-4" style={{ gridAutoRows: '1fr' }}>
        {cards.map((card, i) => (
          <motion.div key={i} variants={cardVariants} className="flex flex-col h-full">
            <KpiCard2026
              className="h-full"
              label={card.label}
              value={card.value}
              domain={card.domain}
              chart={card.chart}
              chartValue={'chartValue' in card ? card.chartValue : undefined}
              tooltip={card.tooltip}
            />
          </motion.div>
        ))}
        <motion.div variants={cardVariants} className="flex flex-col h-full sm:col-span-2 md:col-span-2 lg:col-span-2 xl:col-span-2 2xl:col-span-1">
          <ExportReportPanel />
        </motion.div>
      </div>
    </motion.div>
  );
}
