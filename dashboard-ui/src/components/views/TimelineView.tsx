import { useState, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  GitBranch,
  GitCommit,
  GitCompare,
  RefreshCw,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';
import { api } from '@/lib/api';
import { buildTimelineVersions, type TimelineLabels, type TimelineVersion } from '@/lib/timeline';
import { EmptyState, PageHeader, PremiumCard, SectionHeader, StatusPill } from '@/components/premium';
import { DimensionTrends } from '@/components/charts/DimensionTrends';
import { useTranslation } from '@/hooks/useTranslation';
import { useTimeline } from '../../hooks';

interface TimelineViewProps {
  model: AnalysisModel;
}

const VERSION_COLORS = [
  'var(--gold)',
  'var(--sky)',
  'var(--teal)',
  'var(--emerald)',
  'var(--rose)',
  'var(--coral)',
];

function VersionNode({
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
          <GitCommit size={14} style={{ color }} aria-hidden="true" />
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
              <TrendingUp size={12} aria-hidden="true" />+{delta}
            </span>
          )}
          {delta < 0 && (
            <span className="flex items-center gap-0.5 text-xs font-semibold text-[var(--coral)]">
              <TrendingDown size={12} aria-hidden="true" />{delta}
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

export function TimelineView({ model }: TimelineViewProps) {
  const { t } = useTranslation();
  const { projectId } = useParams<{ projectId: string }>();
  const [activeTab, setActiveTab] = useState<'versions' | 'branches'>('versions');

  const labels = useMemo<TimelineLabels>(
    () => ({
      classes: t.get('timelineView.labels.classes'),
      endpoints: t.get('timelineView.labels.endpoints'),
      smells: t.get('timelineView.labels.smells'),
      complexity: t.get('timelineView.labels.complexity'),
      coupling: t.get('timelineView.labels.coupling'),
      maintainability: t.get('timelineView.labels.maintainability'),
      cohesion: t.get('timelineView.labels.cohesion'),
      snapshot: t.get('timelineView.labels.snapshot'),
    }),
    [t],
  );

  const { timeline } = useTimeline(projectId || '');
  const versions = useMemo<TimelineVersion[]>(() => {
    const built = buildTimelineVersions(timeline, labels);
    const realFindings = (model as any)?.smell_analysis?.smells?.length;
    if (built.length === 0 || typeof realFindings !== 'number') return built;
    const last = built[built.length - 1]!;
    return [
      ...built.slice(0, -1),
      {
        ...last,
        changes: last.changes.map((change) =>
          change.startsWith(`${labels.smells}:`) ? `${labels.smells}: ${realFindings}` : change,
        ),
      },
    ];
  }, [timeline, model, labels]);

  const [compareA, setCompareA] = useState('');
  const [compareB, setCompareB] = useState('');
  const [showCompare, setShowCompare] = useState(false);

  useEffect(() => {
    if (versions.length >= 2) {
      setCompareA(versions[versions.length - 1]?.version || '');
      setCompareB(versions[versions.length - 2]?.version || '');
    } else if (versions.length === 1) {
      setCompareA(versions[0]?.version || '');
    }
  }, [versions]);

  const [branches, setBranches] = useState<string[]>([]);
  const [selectedBranch1, setSelectedBranch1] = useState('');
  const [selectedBranch2, setSelectedBranch2] = useState('');
  const [gitComparison, setGitComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const versionA = versions.find((version) => version.version === compareA);
  const versionB = versions.find((version) => version.version === compareB);

  const scoreHistory = useMemo(
    () => [...versions].reverse().map((version) => ({ version: version.version, score: version.score })),
    [versions],
  );

  const scoreDomain = useMemo(() => {
    if (scoreHistory.length === 0) return [0, 100] as [number, number];
    const values = scoreHistory.map((item) => item.score);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const pad = Math.max(5, Math.round((max - min) * 0.25));
    return [Math.max(0, min - pad), Math.min(100, max + pad)] as [number, number];
  }, [scoreHistory]);

  useEffect(() => {
    const fetchBranches = async () => {
      if (!projectId) return;
      try {
        const project = await api.getProject(projectId);
        if (project?.path) {
          const res = await api.getBranches(project.path);
          setBranches(res.branches || []);
          if (res.branches && res.branches.length >= 2) {
            setSelectedBranch1(res.current_branch || res.branches[0] || '');
            setSelectedBranch2(res.branches[1] || '');
          } else if (res.branches && res.branches.length === 1) {
            setSelectedBranch1(res.branches[0] || '');
          }
        }
      } catch (err) {
        console.error(t.get('timelineView.branchesLoadError'), err);
      }
    };
    if (activeTab === 'branches') fetchBranches();
  }, [projectId, activeTab, t]);

  const handleGitCompare = async () => {
    if (!projectId || !selectedBranch1 || !selectedBranch2) return;
    setLoading(true);
    setError(null);
    try {
      const project = await api.getProject(projectId);
      const res = await api.compareBranches(
        project.path,
        selectedBranch1,
        selectedBranch2,
        project.language || 'java',
      );
      if (res.error) throw new Error(res.error);
      setGitComparison(res);
    } catch (err: any) {
      console.error(err);
      setError(err?.message || t.get('timelineView.branchesError'));
    } finally {
      setLoading(false);
    }
  };

  const gitChartData = gitComparison?.comparison
    ? [
        { dimension: t.get('timelineView.dimensions.score'), delta: gitComparison.comparison.score?.diff || 0 },
        { dimension: t.get('timelineView.dimensions.components'), delta: gitComparison.comparison.components?.diff || 0 },
        { dimension: t.get('timelineView.dimensions.classes'), delta: gitComparison.comparison.total_classes?.diff || 0 },
        { dimension: t.get('timelineView.dimensions.complexity'), delta: -(gitComparison.comparison.avg_complexity?.diff || 0) },
        { dimension: t.get('timelineView.dimensions.smells'), delta: -(gitComparison.comparison.smells?.diff || 0) },
        { dimension: t.get('timelineView.dimensions.endpoints'), delta: gitComparison.comparison.endpoints?.diff || 0 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('timelineView.eyebrow')}
        title={t.get('timelineView.title')}
        description={t.get('timelineView.description')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {versions.length === 1
              ? t.get('timelineView.versionMetaOne')
              : t.replace(t.get('timelineView.versionsMeta'), { count: versions.length })}
          </span>
        }
        actions={
          <div
            className="flex w-fit gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1"
            role="tablist"
            aria-label={t.get('timelineView.tabsAria')}
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'versions'}
              onClick={() => setActiveTab('versions')}
              className="rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                background: activeTab === 'versions' ? 'var(--surface)' : 'transparent',
                color: activeTab === 'versions' ? 'var(--foreground)' : 'var(--muted-foreground)',
                boxShadow: activeTab === 'versions' ? 'var(--shadow-card)' : 'none',
              }}
            >
              {t.get('timelineView.historyTab')}
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'branches'}
              onClick={() => setActiveTab('branches')}
              className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors"
              style={{
                background: activeTab === 'branches' ? 'var(--surface)' : 'transparent',
                color: activeTab === 'branches' ? 'var(--foreground)' : 'var(--muted-foreground)',
                boxShadow: activeTab === 'branches' ? 'var(--shadow-card)' : 'none',
              }}
            >
              <GitBranch size={13} aria-hidden="true" />
              {t.get('timelineView.branchesTab')}
            </button>
          </div>
        }
      />

      {activeTab === 'versions' && (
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
                  onChange={(event) => setCompareA(event.target.value)}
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
                  onChange={(event) => setCompareB(event.target.value)}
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
                  onClick={() => setShowCompare(true)}
                  className="inline-flex items-center gap-1 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
                >
                  <GitCompare size={13} aria-hidden="true" />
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

              <DimensionTrends timeline={timeline} />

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
      )}

      {activeTab === 'branches' && (
        <div className="space-y-6">
          <PremiumCard className="flex flex-col gap-4 p-5 md:flex-row md:items-end">
            <div className="flex-1 space-y-1.5">
              <label htmlFor="timeline-base-branch" className="text-xs font-semibold text-[var(--muted-foreground)]">
                {t.get('timelineView.baseBranch')}
              </label>
              <select
                id="timeline-base-branch"
                value={selectedBranch1}
                onChange={(event) => setSelectedBranch1(event.target.value)}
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
              <ArrowRight size={18} aria-hidden="true" />
            </div>

            <div className="flex-1 space-y-1.5">
              <label htmlFor="timeline-compare-branch" className="text-xs font-semibold text-[var(--muted-foreground)]">
                {t.get('timelineView.compareBranch')}
              </label>
              <select
                id="timeline-compare-branch"
                value={selectedBranch2}
                onChange={(event) => setSelectedBranch2(event.target.value)}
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
              onClick={handleGitCompare}
              disabled={loading || !selectedBranch1 || !selectedBranch2}
              className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--gold)] px-5 py-2.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
            >
              {loading ? (
                <RefreshCw className="animate-spin" size={13} aria-hidden="true" />
              ) : (
                <GitCompare size={13} aria-hidden="true" />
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
                    {[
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
                    ].map((item) => (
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
                    <AlertTriangle size={15} aria-hidden="true" />
                    <span>{t.get('timelineView.mergeTitle')}</span>
                  </div>
                  <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                    {gitComparison.comparison?.smells?.diff > 0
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
      )}
    </div>
  );
}
