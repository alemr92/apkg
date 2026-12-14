/**
 * Tab panels for TimelineView (FE-05 split).
 *
 * Presentational extracts: the version node, the history tab (compare
 * selector, A/B cards, score chart, chronology) and the branches tab
 * (branch pickers, delta chart, summary). Data fetching and state stay
 * in TimelineView; these receive computed props.
 */
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  GitBranch,
  GitCompare,
  GitCommit,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { TimelineVersion } from '@/lib/timeline';
import type { GitCompareResult } from '@/lib/api';
import { EmptyState, PremiumCard, SectionHeader, StatusPill } from '@/components/premium';
import { DimensionTrends } from '@/components/charts/DimensionTrends';
import { useTranslation } from '@/hooks/useTranslation';

type Translator = ReturnType<typeof useTranslation>['t'];

export const VERSION_COLORS = [
  'var(--gold)',
  'var(--sky)',
  'var(--teal)',
  'var(--emerald)',
  'var(--rose)',
  'var(--coral)',
];

export function VersionNode({
  version,
  index,
  isCompareTarget,
  versionsLength,
}: {
  version: TimelineVersion;
  index: number;
  isCompareTarget: boolean;
  versionsLength: number;
}) {
  const { t } = useTranslation();
  const color = VERSION_COLORS[index % VERSION_COLORS.length];
  const delta = version.score - version.prevScore;
  return (
    <div className="relative flex items-start gap-4 pb-8">
      {index < versionsLength - 1 && (
        <div className="absolute bottom-0 left-[17px] top-8 w-px" style={{ background: 'var(--border)' }} />
      )}
      <div className="mt-0.5 flex-shrink-0">
        <div
          className="flex h-9 w-9 items-center justify-center rounded-full"
          style={{
            background: `color-mix(in oklch, ${color} 15%, transparent)`,
            border: `2px solid ${color}`,
          }}
        >
          <GitCommit size={16} style={{ color }} aria-hidden="true" />
        </div>
      </div>
      <div
        className={`min-w-0 flex-1 ${isCompareTarget ? 'rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-4' : ''}`}
      >
        <div className="mb-1 flex flex-wrap items-center gap-3">
          <span className="font-mono text-xs text-[var(--muted-foreground)]">{version.date}</span>
          <span className="font-mono text-[10px] text-[var(--faint-foreground)]">
            {version.author}/{version.commit}
          </span>
          {isCompareTarget && <StatusPill tone="gold">{t.get('timelineView.selected')}</StatusPill>}
        </div>
        <div className="flex items-baseline gap-2">
          <span className="text-lg font-semibold tabular-nums" style={{ color }}>
            {version.version}
          </span>
          <span className="text-2xl font-semibold tabular-nums" style={{ color }}>
            {version.score}
          </span>
          <span className="text-xs text-[var(--muted-foreground)]">/100</span>
          {delta > 0 && (
            <span className="flex items-center gap-0.5 text-xs font-semibold text-[var(--emerald)]">
              <TrendingUp size={16} aria-hidden="true" />+{delta}
            </span>
          )}
          {delta < 0 && (
            <span className="flex items-center gap-0.5 text-xs font-semibold text-[var(--coral)]">
              <TrendingDown size={16} aria-hidden="true" />{delta}
            </span>
          )}
        </div>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {version.metrics
            .filter((metric) => metric.value !== null)
            .map((metric) => (
              <span
                key={metric.label}
                className="inline-flex items-center gap-1 rounded-md border border-[var(--border)] bg-[var(--surface-muted)] px-1.5 py-0.5"
              >
                <span className="text-[10px] text-[var(--muted-foreground)]">{metric.label}</span>
                <span className="text-[10px] font-semibold tabular-nums" style={{ color }}>
                  {metric.value}
                </span>
              </span>
            ))}
        </div>
        <div className="mt-1.5 space-y-0.5">
          {version.changes.slice(0, 3).map((change, changeIndex) => (
            <div key={changeIndex} className="flex items-center gap-1.5">
              <span className="h-1 w-1 rounded-full" style={{ background: color }} aria-hidden="true" />
              <span className="text-[10px] text-[var(--muted-foreground)]">{change}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

interface HistoryPanelProps {
  t: Translator;
  versions: TimelineVersion[];
  timeline: unknown;
  compareA: string;
  compareB: string;
  onCompareAChange: (value: string) => void;
  onCompareBChange: (value: string) => void;
  onShowCompare: () => void;
  showCompare: boolean;
  scoreHistory: Array<{ version: string; score: number }>;
  scoreDomain: [number, number];
}

export function HistoryPanel({
  t,
  versions,
  timeline,
  compareA,
  compareB,
  onCompareAChange,
  onCompareBChange,
  onShowCompare,
  showCompare,
  scoreHistory,
  scoreDomain,
}: HistoryPanelProps) {
  const versionA = versions.find((version) => version.version === compareA);
  const versionB = versions.find((version) => version.version === compareB);
  return (
    <div className="space-y-6">
      {versions.length === 0 ? (
        <EmptyState
          title={t.get('timelineView.emptyTitle')}
          description={t.get('timelineView.emptyDescription')}
          icon={<BarChart3 size={20} aria-hidden="true" />}
        />
      ) : (
        <>
          <PremiumCard className="flex flex-wrap items-center gap-3 p-4">
            <BarChart3 size={16} className="text-[var(--gold)]" aria-hidden="true" />
            <label htmlFor="timeline-compare-a" className="text-xs font-semibold text-[var(--muted-foreground)]">
              {t.get('timelineView.compareLabel')}
            </label>
            <select
              id="timeline-compare-a"
              aria-label={t.get('timelineView.compareAriaA')}
              value={compareA}
              onChange={(event) => onCompareAChange(event.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-xs text-[var(--foreground)] outline-none"
            >
              {versions.map((version) => (
                <option key={version.version} value={version.version}>
                  {version.version}
                </option>
              ))}
            </select>
            <span className="text-xs text-[var(--muted-foreground)]">{t.get('timelineView.versus')}</span>
            <select
              id="timeline-compare-b"
              aria-label={t.get('timelineView.compareAriaB')}
              value={compareB}
              onChange={(event) => onCompareBChange(event.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 text-xs text-[var(--foreground)] outline-none"
            >
              {versions
                .filter((version) => version.version !== compareA)
                .map((version) => (
                  <option key={version.version} value={version.version}>
                    {version.version}
                  </option>
                ))}
            </select>
            <button
              type="button"
              onClick={onShowCompare}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
            >
              <GitCompare size={16} aria-hidden="true" />
              {t.get('timelineView.compare')}
            </button>
          </PremiumCard>

          {showCompare && versionA && versionB && (
            <div className="grid grid-cols-12 gap-4">
              {[versionA, versionB].map((version, index) => {
                const color = index === 0 ? 'var(--gold)' : 'var(--sky)';
                return (
                  <PremiumCard key={version.version} className="col-span-12 p-5 lg:col-span-6">
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold" style={{ color }}>
                        {version.version}
                      </span>
                      <span className="text-2xl font-semibold tabular-nums" style={{ color }}>
                        {Math.round(version.score)}
                      </span>
                      <span className="text-xs text-[var(--muted-foreground)]">/100</span>
                    </div>
                    <div className="mt-4 space-y-2">
                      <p className="text-xs font-semibold text-[var(--muted-foreground)]">{t.get('timelineView.changesTitle')}</p>
                      {version.changes.length > 0 ? (
                        version.changes.map((change, changeIndex) => (
                          <div
                            key={changeIndex}
                            className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-1.5 text-xs text-[var(--foreground)]"
                          >
                            {change}
                          </div>
                        ))
                      ) : (
                        <p className="text-xs text-[var(--muted-foreground)]">{t.get('timelineView.noChanges')}</p>
                      )}
                    </div>
                  </PremiumCard>
                );
              })}
            </div>
          )}

          <PremiumCard className="p-5">
            <SectionHeader title={t.get('timelineView.scoreEvolutionTitle')} description={t.get('timelineView.scoreEvolutionDesc')} />
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={scoreHistory} margin={{ top: 4, right: 4, bottom: 0, left: -16 }} accessibilityLayer>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="version"
                    stroke="var(--muted-foreground)"
                    style={{ fontSize: '10px' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    domain={scoreDomain}
                    stroke="var(--muted-foreground)"
                    style={{ fontSize: '10px' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      fontSize: '11px',
                    }}
                  />
                  <Bar dataKey="score" radius={[4, 4, 0, 0]} fill="var(--gold)" opacity={0.85} maxBarSize={72} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </PremiumCard>

          <DimensionTrends timeline={timeline as never} />

          <PremiumCard className="p-5">
            <SectionHeader title={t.get('timelineView.chronologyTitle')} description={t.get('timelineView.chronologyDesc')} />
            <div className="mt-4 max-w-2xl">
              {versions.map((version, index) => (
                <VersionNode
                  key={version.version}
                  version={version}
                  index={index}
                  versionsLength={versions.length}
                  isCompareTarget={showCompare && (version.version === compareA || version.version === compareB)}
                />
              ))}
            </div>
          </PremiumCard>
        </>
      )}
    </div>
  );
}

interface GitChartEntry {
  dimension: string;
  delta: number;
}

interface BranchesPanelProps {
  t: Translator;
  branches: string[];
  selectedBranch1: string;
  selectedBranch2: string;
  onBranch1Change: (value: string) => void;
  onBranch2Change: (value: string) => void;
  onCompare: () => void;
  loading: boolean;
  error: string | null;
  gitComparison: GitCompareResult | null;
  gitChartData: GitChartEntry[];
}

export function BranchesPanel({
  t,
  branches,
  selectedBranch1,
  selectedBranch2,
  onBranch1Change,
  onBranch2Change,
  onCompare,
  loading,
  error,
  gitComparison,
  gitChartData,
}: BranchesPanelProps) {
  const summaryRows = gitComparison
    ? [
        {
          label: t.get('timelineView.scoreDelta'),
          value: `${gitComparison.comparison?.score?.diff || 0} ${t.get('timelineView.pointsSuffix')}`,
          good: (gitComparison.comparison?.score?.diff || 0) >= 0,
        },
        {
          label: t.get('timelineView.smellsDelta'),
          value: `${gitComparison.comparison?.smells?.diff || 0}`,
          good: (gitComparison.comparison?.smells?.diff || 0) <= 0,
        },
        {
          label: t.get('timelineView.complexityChange'),
          value: `${gitComparison.comparison?.avg_complexity?.diff || 0} CC`,
          good: (gitComparison.comparison?.avg_complexity?.diff || 0) <= 0,
        },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PremiumCard className="flex flex-col gap-4 p-5 md:flex-row md:items-end">
        <div className="flex-1 space-y-1.5">
          <label htmlFor="timeline-base-branch" className="text-xs font-semibold text-[var(--muted-foreground)]">
            {t.get('timelineView.baseBranch')}
          </label>
          <select
            id="timeline-base-branch"
            value={selectedBranch1}
            onChange={(event) => onBranch1Change(event.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
          >
            <option value="">{t.get('timelineView.baseBranchPlaceholder')}</option>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </div>

        <div className="hidden items-center justify-center p-2 text-[var(--muted-foreground)] md:flex">
          <ArrowRight size={20} aria-hidden="true" />
        </div>

        <div className="flex-1 space-y-1.5">
          <label htmlFor="timeline-compare-branch" className="text-xs font-semibold text-[var(--muted-foreground)]">
            {t.get('timelineView.compareBranch')}
          </label>
          <select
            id="timeline-compare-branch"
            value={selectedBranch2}
            onChange={(event) => onBranch2Change(event.target.value)}
            className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
          >
            <option value="">{t.get('timelineView.compareBranchPlaceholder')}</option>
            {branches.map((branch) => (
              <option key={branch} value={branch}>
                {branch}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={onCompare}
          disabled={loading || !selectedBranch1 || !selectedBranch2}
          className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--gold)] px-5 py-2.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
        >
          {loading ? (
            <RefreshCw className="animate-spin" size={16} aria-hidden="true" />
          ) : (
            <GitCompare size={16} aria-hidden="true" />
          )}
          {t.get('timelineView.compareBranches')}
        </button>
      </PremiumCard>

      {error && (
        <div
          className="flex items-center gap-3 rounded-xl border p-4 text-xs"
          style={{
            background: 'color-mix(in oklch, var(--coral) 8%, transparent)',
            borderColor: 'color-mix(in oklch, var(--coral) 20%, transparent)',
            color: 'var(--coral)',
          }}
        >
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {gitComparison ? (
        <div className="grid grid-cols-12 gap-6">
          <PremiumCard className="col-span-12 p-5 lg:col-span-8">
            <SectionHeader title={t.get('timelineView.deltaTitle')} description={t.get('timelineView.deltaDesc')} />
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={gitChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }} accessibilityLayer>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                  <XAxis
                    dataKey="dimension"
                    stroke="var(--muted-foreground)"
                    style={{ fontSize: '10px' }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis stroke="var(--muted-foreground)" style={{ fontSize: '10px' }} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={{
                      background: 'var(--surface)',
                      border: '1px solid var(--border)',
                      borderRadius: '8px',
                      fontSize: '11px',
                    }}
                    labelStyle={{ color: 'var(--foreground)', fontWeight: 'bold' }}
                  />
                  <Bar dataKey="delta" radius={[4, 4, 0, 0]}>
                    {gitChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.delta >= 0 ? 'var(--emerald)' : 'var(--coral)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </PremiumCard>

          <div className="col-span-12 space-y-4 lg:col-span-4">
            <PremiumCard className="space-y-3 p-5">
              <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">{t.get('timelineView.summaryTitle')}</h4>
              <div className="space-y-2 text-xs leading-relaxed">
                {summaryRows.map((item) => (
                  <div
                    key={item.label}
                    className="flex justify-between border-b border-[var(--border)] pb-1.5 last:border-0"
                  >
                    <span className="text-[var(--muted-foreground)]">{item.label}</span>
                    <span
                      className="font-semibold"
                      style={{ color: item.good ? 'var(--emerald)' : 'var(--coral)' }}
                    >
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </PremiumCard>

            <PremiumCard className="flex flex-col gap-2 p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--gold)]">
                <AlertTriangle size={16} aria-hidden="true" />
                <span>{t.get('timelineView.mergeTitle')}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                {(gitComparison.comparison?.smells?.diff ?? 0) > 0
                  ? t.get('timelineView.mergeWarning')
                  : t.get('timelineView.mergeOk')}
              </p>
            </PremiumCard>
          </div>
        </div>
      ) : (
        !loading && (
          <EmptyState
            title={t.get('timelineView.selectTwoBranches')}
            description={t.get('timelineView.selectTwoDesc')}
            icon={<GitBranch size={20} aria-hidden="true" />}
          />
        )
      )}
    </div>
  );
}
