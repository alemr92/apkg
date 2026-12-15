import { motion } from 'framer-motion';
import type { AnalysisModel, Summary } from '@/types';
import { useParams } from 'react-router-dom';
import { ArrowUpRight, FileText, ShieldAlert } from 'lucide-react';
import { KPICardsSection } from '../widgets/KPICardsSection.tsx';
import { TopologyCard } from '../charts/TopologyCard.tsx';
import { RiskAlertFeed } from '../widgets/RiskAlertFeed.tsx';
import { AssetsDonut } from '../charts/AssetsDonut.tsx';
import { TrendsChart } from '../charts/TrendsChart.tsx';
import { ComplianceBars } from '../charts/ComplianceBars.tsx';
import { HealthGauge } from '../charts/HealthGauge.tsx';
import { QualityGateCard } from '../widgets/QualityGateCard';
import { QuickInsights } from '../widgets/QuickInsights.tsx';
import { AnalysisTimeline } from '../charts/AnalysisTimeline.tsx';
import { ExportReportPanel } from '../panels/ExportReportPanel.tsx';
import { useTimeline } from '../../hooks';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';
import { SectionHeader, StatusPill } from '@/components/premium';

interface OverviewDashboardProps {
  model: AnalysisModel;
  summary: Summary;
  onProjectClick?: () => void;
}

const containerVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.04, delayChildren: 0.05 } },
};

const itemVariants = {
  hidden: { opacity: 0, y: 8 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2, ease: 'easeOut' } },
};

type Translator = { get: (key: string, fallback?: string) => string };

function scoreBand(score: number | null, t: Translator) {
  if (score === null) return { label: t.get('overviewView.scoreNoData'), tone: 'neutral' as const, color: 'var(--muted-foreground)' };
  if (score >= 80) return { label: t.get('overviewView.scoreSolid'), tone: 'emerald' as const, color: 'var(--emerald)' };
  if (score >= 60) return { label: t.get('overviewView.scoreModerate'), tone: 'gold' as const, color: 'var(--gold)' };
  if (score >= 40) return { label: t.get('overviewView.scoreAtRisk'), tone: 'coral' as const, color: 'var(--coral)' };
  return { label: t.get('overviewView.scoreCritical'), tone: 'coral' as const, color: 'var(--coral)' };
}

function ScoreDial({ score, t }: { score: number | null; t: Translator }) {
  const band = scoreBand(score, t);
  const value = score === null ? 0 : Math.max(0, Math.min(100, score));
  const radius = 54;
  const circumference = 2 * Math.PI * radius;

  return (
    <div className="flex items-center gap-5">
      <div className="relative h-[136px] w-[136px] flex-shrink-0">
        <svg viewBox="0 0 128 128" className="h-full w-full -rotate-90" aria-hidden="true">
          <circle cx="64" cy="64" r={radius} fill="none" stroke="var(--border)" strokeWidth="7" />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="none"
            stroke={band.color}
            strokeWidth="7"
            strokeLinecap="round"
            strokeDasharray={`${(value / 100) * circumference} ${circumference}`}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-4xl font-semibold leading-none tracking-tight tabular-nums text-[var(--foreground)]">
            {score === null ? '—' : Math.round(score)}
          </span>
          <span className="mt-1 text-[11px] font-medium text-[var(--muted-foreground)]">{t.get('overviewView.outOf100')}</span>
        </div>
      </div>
      <div className="min-w-0">
        <p className="eyebrow">{t.get('overviewView.globalScore')}</p>
        <p className="mt-1 text-lg font-semibold" style={{ color: band.color }}>
          {band.label}
        </p>
        <p className="mt-1 max-w-[190px] text-xs leading-relaxed text-[var(--muted-foreground)]">
          {t.get('overviewView.scoreBody')}
        </p>
      </div>
    </div>
  );
}

export function OverviewDashboard({ model, summary }: OverviewDashboardProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const { timeline } = useTimeline(projectId || 'ecommerce-api');
  const setActiveSection = useDashboardStore((s) => s.setActiveSection);
  const { t } = useTranslation();

  const semgrep = (model as unknown as { semgrep_status?: { available?: boolean; error?: string } })
    ?.semgrep_status;

  const scoreRaw = model?.architecture_analysis?.score?.overall;
  const score = typeof scoreRaw === 'number' && Number.isFinite(scoreRaw) ? scoreRaw : null;
  const band = scoreBand(score, t);

  const metadata = model?.metadata as
    | { project_name?: string; generated_at?: string; detection?: { language?: { name?: string } } }
    | undefined;
  const projectName =
    metadata?.project_name ||
    model?.project_name ||
    summary?.projectName ||
    t.get('overviewView.projectFallback');
  const language = metadata?.detection?.language?.name || null;
  const generatedAt = metadata?.generated_at ? new Date(metadata.generated_at) : null;
  const branch =
    (model as unknown as { git?: { current_branch?: string } })?.git?.current_branch || null;
  const classes = model?.universal?.classes?.length || 0;
  const endpoints = model?.endpoints?.length || 0;
  const services = model?.entities?.services?.length || 0;

  // UX27-04: up to three prioritized next actions, each backed by real
  // model evidence (never decorative). Absent evidence → no action row.
  const smellsDetected = model?.architecture_analysis?.smells?.detected;
  const smellCount = Array.isArray(smellsDetected) ? smellsDetected.length : 0;
  const hotspots =
    (model?.architecture_analysis?.graph?.hotspots as unknown[] | undefined) || [];
  const priorityActions: Array<{ section: string; titleKey: string; detail: string }> = [];
  if (smellCount > 0) {
    priorityActions.push({
      section: 'risks',
      titleKey: 'overviewView.reviewRisks',
      detail: `${smellCount}`,
    });
  }
  if (hotspots.length > 0) {
    priorityActions.push({
      section: 'architecture',
      titleKey: 'overviewView.systemMap',
      // QA: say what the number counts instead of a bare "10".
      detail: t.replace(t.get('overviewView.hotspotsCount'), { count: hotspots.length }),
    });
  }
  // Reports stays reachable via the primary hero button above; repeating
  // it here would only duplicate the same accessible name.

  const metaItems = [
    language ? { label: t.get('overviewView.language'), value: language } : null,
    branch ? { label: t.get('overviewView.branch'), value: branch } : null,
    generatedAt
      ? { label: t.get('overviewView.analyzed'), value: generatedAt.toLocaleDateString(undefined, { day: '2-digit', month: 'short', year: 'numeric' }) }
      : null,
  ].filter(Boolean) as Array<{ label: string; value: string }>;

  return (
    <motion.div variants={containerVariants} initial="hidden" animate="visible" className="space-y-6">
      {/* ------------------------------------------------------------------ */}
      {/* Project hero                                                       */}
      {/* ------------------------------------------------------------------ */}
      <motion.section
        variants={itemVariants}
        className="premium-card relative overflow-hidden p-6 sm:p-8"
        aria-labelledby="overview-title"
      >
        <div
          className="pointer-events-none absolute inset-0 opacity-60"
          style={{
            background:
              'radial-gradient(90% 120% at 100% 0%, color-mix(in oklch, var(--teal) 9%, transparent), transparent 55%)',
          }}
          aria-hidden="true"
        />
        <div className="relative grid gap-8 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <p className="eyebrow">{t.get('overviewView.panorama')}</p>
              <StatusPill tone={band.tone}>{band.label}</StatusPill>
            </div>
            <h1
              id="overview-title"
              className="display-serif mt-2 truncate text-3xl text-[var(--foreground)] sm:text-4xl"
              title={projectName}
            >
              {projectName}
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[var(--muted-foreground)]">
              {t.get('overviewView.heroBody')}
            </p>

            {metaItems.length > 0 && (
              <dl className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                {metaItems.map((item) => (
                  <div key={item.label} className="flex items-baseline gap-2">
                    <dt className="text-[11px] text-[var(--faint-foreground)]">{item.label}</dt>
                    <dd className="text-xs font-semibold text-[var(--foreground)]">{item.value}</dd>
                  </div>
                ))}
              </dl>
            )}

            <div className="mt-6 flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveSection('reports')}
                className="btn-primary px-4 py-2 text-xs"
              >
                <FileText size={16} strokeWidth={1.75} aria-hidden="true" />
                {t.get('overviewView.viewReports')}
              </button>
              <button
                type="button"
                onClick={() => setActiveSection('risks')}
                className="btn-secondary px-4 py-2 text-xs"
              >
                <ShieldAlert size={16} strokeWidth={1.75} aria-hidden="true" />
                {t.get('overviewView.reviewRisks')}
                <ArrowUpRight size={16} strokeWidth={1.75} aria-hidden="true" />
              </button>
            </div>

            {priorityActions.length > 0 && (
              <ol className="mt-5 space-y-2" aria-label={t.get('overviewView.reviewRisks')}>
                {priorityActions.slice(0, 3).map((action) => (
                  <li key={action.section}>
                    <button
                      type="button"
                      onClick={() => setActiveSection(action.section)}
                      aria-label={`${t.get(action.titleKey)}: ${action.detail}`}
                      className="flex w-full items-center justify-between gap-3 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-left text-xs transition-colors hover:border-[var(--border-strong)]"
                    >
                      <span className="font-semibold text-[var(--foreground)]">
                        {t.get(action.titleKey)}
                      </span>
                      <span className="tabular-nums text-[var(--muted-foreground)]">
                        {action.detail}
                      </span>
                    </button>
                  </li>
                ))}
              </ol>
            )}
          </div>

          <div className="flex flex-col gap-6 lg:items-end">
            <ScoreDial score={score} t={t} />
            <dl className="grid w-full grid-cols-3 gap-3 lg:w-auto">
              {[
                { label: t.get('overviewView.classes'), value: classes },
                { label: t.get('overviewView.endpoints'), value: endpoints },
                { label: t.get('overviewView.services'), value: services },
              ].map((item) => (
                <div
                  key={item.label}
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2.5 text-center"
                >
                  <dd className="text-lg font-semibold leading-none tabular-nums text-[var(--foreground)]">
                    {item.value}
                  </dd>
                  <dt className="mt-1 text-[10px] text-[var(--muted-foreground)]">{item.label}</dt>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </motion.section>

      {semgrep?.available === false && (
        <motion.div
          variants={itemVariants}
          className="flex flex-wrap items-start gap-2 rounded-[var(--radius-card)] border px-4 py-3 text-xs"
          style={{
            borderColor: 'color-mix(in oklch, var(--gold) 30%, transparent)',
            background: 'color-mix(in oklch, var(--gold) 8%, transparent)',
            color: 'var(--foreground)',
          }}
          role="status"
        >
          <strong className="font-semibold">{t.get('overviewView.semgrepUnavailable')}</strong>
          <span className="text-[var(--muted-foreground)]">
            {t.get('overviewView.semgrepIncomplete')}
          </span>
        </motion.div>
      )}

      <motion.div variants={itemVariants}>
        <KPICardsSection model={model} summary={summary} timeline={timeline} />
      </motion.div>

      {/* ------------------------------------------------------------------ */}
      {/* Instrument: topology + risk rail                                   */}
      {/* ------------------------------------------------------------------ */}
      <motion.div variants={itemVariants} className="space-y-3">
        <SectionHeader
          title={t.get('overviewView.systemMap')}
          description={t.get('overviewView.systemMapDesc')}
        />
        <div className="grid grid-cols-12 gap-4">
          <div className="col-span-12 min-h-[420px] xl:col-span-8 xl:min-h-[500px]">
            <TopologyCard model={model} />
          </div>
          <div className="col-span-12 flex flex-col gap-4 xl:col-span-4">
            <div className="min-h-[300px] flex-1">
              <RiskAlertFeed model={model} />
            </div>
            <HealthGauge model={model} />
            <QualityGateCard model={model} />
          </div>
        </div>
      </motion.div>

      {/* ------------------------------------------------------------------ */}
      {/* Composition and dimensions                                         */}
      {/* ------------------------------------------------------------------ */}
      <motion.div variants={itemVariants} className="grid grid-cols-12 gap-4">
        <div className="col-span-12 min-h-[280px] lg:col-span-4">
          <AssetsDonut model={model} />
        </div>
        <div className="col-span-12 min-h-[280px] lg:col-span-4">
          <ComplianceBars model={model} />
        </div>
        <div className="col-span-12 min-h-[280px] lg:col-span-4">
          <TrendsChart model={model} timeline={timeline} />
        </div>
      </motion.div>

      {/* ------------------------------------------------------------------ */}
      {/* History, insights and delivery                                     */}
      {/* ------------------------------------------------------------------ */}
      <motion.div variants={itemVariants} className="grid grid-cols-12 gap-4">
        <div className="col-span-12 min-h-[200px] lg:col-span-8">
          <AnalysisTimeline model={model} timeline={timeline} />
        </div>
        <div className="col-span-12 flex flex-col gap-4 lg:col-span-4">
          <QuickInsights model={model} />
          <ExportReportPanel model={model} />
        </div>
      </motion.div>
    </motion.div>
  );
}
