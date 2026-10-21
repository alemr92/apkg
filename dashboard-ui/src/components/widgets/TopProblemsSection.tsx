import { useMemo } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle, AlertCircle, CheckCircle,
} from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import type { Entity, Summary } from '@/types';

interface TopProblemsSectionProps {
  summary: Summary;
  onEntityClick?: (entityName: string | Entity) => void;
}

function getSeverityInfo(priority?: string) {
  switch (priority?.toLowerCase()) {
    case 'critical':
      return { label: 'CRITICAL', badge: 'bg-red-500/15 text-red-500', border: 'border-red-500/20', bg: 'bg-red-500/[0.03]', text: 'text-red-400', dot: 'var(--coral)' };
    case 'high':
      return { label: 'HIGH', badge: 'bg-amber-500/15 text-amber-500', border: 'border-amber-500/20', bg: 'bg-amber-500/[0.03]', text: 'text-amber-400', dot: 'var(--amber)' };
    case 'medium':
      return { label: 'MEDIUM', badge: 'bg-blue-500/15 text-blue-500', border: 'border-blue-500/20', bg: 'bg-blue-500/[0.03]', text: 'text-blue-400', dot: 'var(--sky)' };
    default:
      return { label: 'LOW', badge: 'bg-slate-500/15 text-slate-500', border: 'border-slate-500/20', bg: 'bg-slate-500/[0.03]', text: 'text-slate-400', dot: 'var(--muted-foreground)' };
  }
}

export function TopProblemsSection({ summary, onEntityClick }: TopProblemsSectionProps) {
  const setSelectedComponent = useDashboardStore((state) => state.setSelectedComponent);

  const topProblems = useMemo(() => {
    return (summary?.insights || [])
      .filter((i) => i.priority === 'high' || i.priority === 'critical')
      .sort((a, b) => {
        const order = { critical: 0, high: 1, medium: 2, low: 3 };
        return (order[a.priority?.toLowerCase() as keyof typeof order] ?? 3) - (order[b.priority?.toLowerCase() as keyof typeof order] ?? 3);
      })
      .slice(0, 5);
  }, [summary]);

  const handleEntityClick = (entityName: string) => {
    if (onEntityClick) {
      onEntityClick(entityName);
    } else {
      setSelectedComponent({ name: entityName, stereotype: 'unknown', methods: [] });
    }
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1, transition: { staggerChildren: 0.08, delayChildren: 0.1 } },
  };

  const itemVariants = {
    hidden: { opacity: 0, x: -20 },
    visible: { opacity: 1, x: 0, transition: { duration: 0.35, ease: 'easeOut' } },
  };

  if (topProblems.length === 0) {
    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="space-y-4"
      >
        <motion.h2 variants={itemVariants} className="text-xl font-bold text-[var(--theme-text)]">Top Problems</motion.h2>
        <motion.div variants={itemVariants} className="glass-card p-8 text-center">
          <CheckCircle className="h-12 w-12 text-[var(--color-success)] mx-auto mb-3" />
          <p className="font-medium text-[var(--color-success)]">No critical issues detected</p>
          <p className="text-sm text-[var(--theme-text-tertiary)] mt-1">Your architecture is in great shape!</p>
        </motion.div>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="space-y-4"
    >
      <motion.div variants={itemVariants} className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-[var(--theme-text)]">Top Problems</h2>
        <span className="text-xs font-medium text-[var(--theme-text-tertiary)] px-3 py-1 rounded-full glass-panel">
          {topProblems.length} issue{topProblems.length !== 1 ? 's' : ''} requiring attention
        </span>
      </motion.div>

      <motion.div variants={containerVariants} className="space-y-3">
        {topProblems.map((problem, idx) => {
          const severity = getSeverityInfo(problem.priority);
          const affectedEntities = problem.affected_entities || [];

          return (
            <motion.div variants={itemVariants} key={`${problem.type || problem.category}-${idx}`}
              className={`glass-card p-5 ${severity.border}`}
            >
              <div className="flex items-start gap-4">
                <div className="flex-shrink-0 pt-0.5">
                  {problem.priority?.toLowerCase() === 'critical' ? (
                    <AlertCircle className="h-5 w-5" style={{ color: severity.dot }} />
                  ) : (
                    <AlertTriangle className="h-5 w-5" style={{ color: severity.dot }} />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge ${severity.badge}`}>{severity.label}</span>
                  </div>
                  <h3 className="text-sm font-semibold" style={{ color: severity.dot }}>
                    {problem.title || problem.message || `${problem.type || problem.category} detected`}
                  </h3>

                  {problem.description && (
                    <p className="text-sm text-[var(--theme-text-tertiary)] mt-2 leading-relaxed">
                      {problem.description}
                    </p>
                  )}

                  {affectedEntities.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 mt-3">
                      {affectedEntities.slice(0, 3).map((entity) => (
                        <button key={entity}
                          onClick={() => handleEntityClick(entity)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium glass-panel text-[var(--theme-text-secondary)] hover:text-[var(--color-brand-primary)] transition-colors"
                        >
                          {entity}
                          <span className="text-[var(--theme-text-tertiary)]">→</span>
                        </button>
                      ))}
                      {affectedEntities.length > 3 && (
                        <span className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-[var(--theme-text-tertiary)]">
                          +{affectedEntities.length - 3} more
                        </span>
                      )}
                    </div>
                  )}

                  {problem.recommendation && (
                    <p className="text-xs text-[var(--theme-text-tertiary)] mt-3 pt-3 border-t border-[var(--glass-border)]">
                      <span className="font-semibold text-[var(--theme-text-secondary)]">Recommendation:</span> {problem.recommendation}
                    </p>
                  )}
                </div>
              </div>
            </motion.div>
          );
        })}
      </motion.div>
    </motion.div>
  );
}
