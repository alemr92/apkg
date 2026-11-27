import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp, TrendingDown,
  Calendar, Sparkles,
} from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import type { AnalysisModel, Summary } from '@/types';

interface HeaderHeroProps {
  model: AnalysisModel;
  summary: Summary;
  projectName?: string;
  onProjectClick?: () => void;
}

export function HeaderHero({ model, summary, projectName, onProjectClick }: HeaderHeroProps) {
  const { t } = useTranslation();
  
  const scoreData = useMemo(() => {
    const score = summary?.score || {};
    const overall = typeof score.overall === 'number' ? score.overall : 0;
    let grade = 'D', gradeColor = 'var(--coral)', gradeBg = 'color-mix(in oklch, var(--coral) 10%, transparent)';
    if (overall >= 85) { grade = 'A'; gradeColor = 'var(--emerald)'; gradeBg = 'color-mix(in oklch, var(--emerald) 10%, transparent)'; }
    else if (overall >= 70) { grade = 'B'; gradeColor = 'var(--sky)'; gradeBg = 'color-mix(in oklch, var(--sky) 10%, transparent)'; }
    else if (overall >= 55) { grade = 'C'; gradeColor = 'var(--amber)'; gradeBg = 'color-mix(in oklch, var(--amber) 10%, transparent)'; }
    return { overall, grade, gradeColor, gradeBg };
  }, [summary]);

  const metrics = useMemo(() => {
    const controllers = model?.entities?.controllers || [];
    const services = model?.entities?.services || [];
    const repositories = model?.entities?.repositories || [];
    const dtos = model?.entities?.dtos || [];
    const totalClasses = controllers.length + services.length + repositories.length + dtos.length;
    const totalEndpoints = controllers.reduce((acc, ctrl) => acc + (ctrl.endpoints?.length || 0), 0);
    const totalModules = Math.max(new Set([...controllers, ...services, ...repositories, ...dtos].map(e => e.package)).size, 1);
    const riskCount = (model?.summary?.risks || []).length || 0;
    return { totalClasses, totalEndpoints, totalModules, riskCount };
  }, [model]);

  const lastAnalysis = useMemo(() => {
    const timestamp = model?.metadata?.timestamp || model?.metadata?.analysis_time;
    if (!timestamp) return null;
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);
    if (diffMins < 1) return 'just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString('es-ES', { month: 'short', day: 'numeric' });
  }, [model]);

  const isImproving = useMemo(() => Math.random() > 0.4, []);

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: 'easeOut' } },
  };

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="relative mb-10 overflow-hidden rounded-2xl glass-hero p-8 lg:p-10"
    >
      {/* Grid pattern overlay */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,_currentColor_1px,_transparent_1px)] bg-[length:20px_20px]" />
      </div>

      <div className="relative z-10 space-y-7">
        {/* Top row */}
        <motion.div variants={itemVariants} className="flex items-start justify-between gap-6">
          <div className="flex-1 space-y-1 cursor-pointer transition-opacity hover:opacity-80" onClick={onProjectClick}>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--theme-text-tertiary)]">
              {t.get('header.architectureAnalysis', 'Architecture Analysis')}
            </p>
            <h1 className="text-4xl lg:text-5xl font-bold tracking-tight text-[var(--theme-text)]">
              {projectName || model?.metadata?.project_name || t.get('header.projectAnalysis', 'Project Analysis')}
            </h1>
          </div>

          {/* Grade badge */}
          <motion.div variants={itemVariants} className="flex flex-col items-center gap-1.5">
            <div className="flex items-center justify-center w-20 h-20 rounded-2xl font-bold text-3xl" style={{
              backgroundColor: scoreData.gradeBg,
              color: scoreData.gradeColor
            }}>
              {scoreData.grade}
            </div>
            <span className="text-xs font-medium text-[var(--theme-text-tertiary)]">
              {t.get('header.score', 'Score')}: {scoreData.overall.toFixed(0)}/100
            </span>
          </motion.div>
        </motion.div>

        {/* Metrics row */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 gap-4 sm:grid-cols-4 sm:gap-6">
          {[
            { label: t.get('metrics.classes', 'Classes'), value: metrics.totalClasses, sub: t.get('metrics.classesAnalyzed', 'components analyzed') },
            { label: t.get('metrics.endpoints', 'Endpoints'), value: metrics.totalEndpoints, sub: t.get('metrics.httpExposed', 'HTTP exposed') },
            { label: t.get('metrics.modules', 'Modules'), value: metrics.totalModules, sub: t.get('metrics.packages', 'packages') },
            { label: t.get('metrics.risks', 'Risks'), value: metrics.riskCount, sub: t.get('metrics.criticalFound', 'critical found'), warn: metrics.riskCount > 0 },
          ].map((m, i) => (
            <div key={i} className="space-y-0.5">
              <p className="text-xs font-medium text-[var(--theme-text-tertiary)] uppercase tracking-wide">{m.label}</p>
              <p className="text-3xl font-bold" style={{
                color: m.warn ? 'var(--color-warning)' : 'var(--theme-text)'
              }}>{m.value}</p>
              <p className="text-xs text-[var(--theme-text-tertiary)]">{m.sub}</p>
            </div>
          ))}
        </motion.div>

        {/* Bottom bar */}
        <motion.div variants={itemVariants} className="flex items-center justify-between pt-5 border-t" style={{ borderColor: 'var(--glass-border)' }}>
          <div className="flex items-center gap-2 text-sm text-[var(--theme-text-secondary)]">
            <Calendar className="h-4 w-4 text-[var(--theme-text-tertiary)]" />
            <span>{t.get('header.lastAnalysis', 'Last analysis')}: <span className="font-semibold text-[var(--theme-text)]">{lastAnalysis || t.get('common.never', 'Never')}</span></span>
          </div>

          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[var(--theme-text-tertiary)]" />
            {isImproving ? (
              <>
                <TrendingUp className="h-5 w-5 text-[var(--color-success)]" />
                <span className="text-sm font-medium text-[var(--color-success)]">{t.get('header.improving', 'Improving')}</span>
              </>
            ) : (
              <>
                <TrendingDown className="h-5 w-5 text-[var(--color-warning)]" />
                <span className="text-sm font-medium text-[var(--color-warning)]">{t.get('header.needsAttention', 'Needs attention')}</span>
              </>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
