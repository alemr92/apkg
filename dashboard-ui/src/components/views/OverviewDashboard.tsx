import { motion } from 'framer-motion';
import type { AnalysisModel, Summary } from '@/types';
import { KPICardsSection } from '../widgets/KPICardsSection.tsx';
import { TopologyCard } from '../charts/TopologyCard.tsx';
import { RiskAlertFeed } from '../widgets/RiskAlertFeed.tsx';
import { AssetsDonut } from '../charts/AssetsDonut.tsx';
import { TrendsChart } from '../charts/TrendsChart.tsx';
import { ComplianceBars } from '../charts/ComplianceBars.tsx';
import { HealthGauge } from '../charts/HealthGauge.tsx';
import { QuickInsights } from '../widgets/QuickInsights.tsx';
import { AnalysisTimeline } from '../charts/AnalysisTimeline.tsx';

import { useParams } from 'react-router-dom';
import { useTimeline } from '../../hooks';

interface OverviewDashboardProps {
  model: AnalysisModel;
  summary: Summary;
  onProjectClick?: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.06, delayChildren: 0.1 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.4, ease: 'easeOut' } },
};

export function OverviewDashboard({ model, summary }: OverviewDashboardProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const { timeline } = useTimeline(projectId || 'ecommerce-api');
  const semgrep = (model as any)?.semgrep_status as
    | { available?: boolean; error?: string }
    | undefined;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {semgrep?.available === false && (
        <motion.div
          variants={itemVariants}
          className="rounded-xl border px-4 py-3 text-xs"
          style={{
            borderColor: 'var(--amber)',
            background: 'color-mix(in oklch, var(--amber) 10%, transparent)',
            color: 'var(--foreground)',
          }}
        >
          <strong>Semgrep no disponible.</strong> Los hallazgos de seguridad pueden estar incompletos.
          {semgrep.error ? ` (${semgrep.error})` : ''}
        </motion.div>
      )}

      <motion.div variants={itemVariants}>
        <KPICardsSection model={model} summary={summary} />
      </motion.div>

      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-12 md:col-span-8 lg:col-span-8 xl:col-span-9 flex flex-col gap-4 min-w-0">
          <motion.div variants={itemVariants} className="min-h-[300px] lg:min-h-[400px] xl:min-h-[480px]">
            <TopologyCard model={model} />
          </motion.div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            <motion.div variants={itemVariants} className="min-h-[200px] sm:min-h-[220px] lg:min-h-[260px]">
              <AssetsDonut model={model} />
            </motion.div>
            <motion.div variants={itemVariants} className="min-h-[200px] sm:min-h-[220px] lg:min-h-[260px]">
              <TrendsChart model={model} timeline={timeline} />
            </motion.div>
            <motion.div variants={itemVariants} className="min-h-[200px] sm:min-h-[220px] lg:min-h-[260px]">
              <ComplianceBars model={model} />
            </motion.div>
          </div>

          <motion.div variants={itemVariants} className="min-h-[120px] lg:min-h-[180px]">
            <AnalysisTimeline model={model} timeline={timeline} />
          </motion.div>
        </div>

        <div className="col-span-12 md:col-span-4 lg:col-span-4 xl:col-span-3 flex flex-col gap-4 min-w-0">
          <motion.div variants={itemVariants} className="min-h-[300px] lg:min-h-[400px] xl:min-h-[480px]">
            <RiskAlertFeed model={model} />
          </motion.div>
          <motion.div variants={itemVariants} className="min-h-[200px] sm:min-h-[220px] lg:min-h-[260px]">
            <HealthGauge model={model} />
          </motion.div>
          <motion.div variants={itemVariants} className="flex-1">
            <QuickInsights model={model} />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}
