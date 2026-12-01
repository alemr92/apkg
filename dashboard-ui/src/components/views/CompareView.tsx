import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  GitBranch,
  GitCompare,
  Layers,
  RefreshCw,
  Star,
} from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useDashboardStore } from '@/state/dashboardStore';
import { api } from '@/lib/api';
import { EmptyState, PageHeader, PremiumCard, SectionHeader } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

interface CompareViewProps {
  versionA?: string;
  versionB?: string;
  model: any;
}

type CompareMode = 'git' | 'snapshots';

const DIMENSION_KEYS: Record<string, string> = {
  maintainability: 'compareView.dimensions.maintainability',
  modularity: 'compareView.dimensions.modularity',
  cohesion: 'compareView.dimensions.cohesion',
  complexity: 'compareView.dimensions.complexity',
  layers: 'compareView.dimensions.layers',
  coupling: 'compareView.dimensions.coupling',
};

type Translator = ReturnType<typeof useTranslation>['t'];

function formatSnapshotLabel(snapshot: any, t: Translator): string {
  const date = snapshot?.analyzed_at
    ? new Date(snapshot.analyzed_at).toLocaleString()
    : t.get('compareView.noDate');
  const score = typeof snapshot?.score === 'number' ? snapshot.score.toFixed(1) : '—';
  const baseline = snapshot?.is_baseline ? ` · ${t.get('compareView.baseline')}` : '';
  return `${date} · ${score}/100${snapshot?.grade ? ` (${snapshot.grade})` : ''}${baseline}`;
}

export function CompareView({ model }: CompareViewProps) {
  const { t } = useTranslation();
  const { projectId } = useParams<{ projectId: string }>();
  const setActiveSection = useDashboardStore((state) => state.setActiveSection);

  const [mode, setMode] = useState<CompareMode>('git');

  const [branches, setBranches] = useState<string[]>([]);
  const [selectedBranch1, setSelectedBranch1] = useState('');
  const [selectedBranch2, setSelectedBranch2] = useState('');
  const [gitComparison, setGitComparison] = useState<any>(null);
  const [gitLoading, setGitLoading] = useState(false);
  const [gitError, setGitError] = useState<string | null>(null);

  const [snapshots, setSnapshots] = useState<any[]>([]);
  const [snapshotFrom, setSnapshotFrom] = useState('');
  const [snapshotTo, setSnapshotTo] = useState('');
  const [snapshotComparison, setSnapshotComparison] = useState<any>(null);
  const [snapshotLoading, setSnapshotLoading] = useState(false);
  const [snapshotError, setSnapshotError] = useState<string | null>(null);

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
        console.error('No se pudieron cargar las ramas:', err);
      }
    };
    fetchBranches();
  }, [projectId]);

  useEffect(() => {
    const fetchSnapshots = async () => {
      if (!projectId) return;
      try {
        const list = await api.getSnapshots(projectId, 50, 0);
        setSnapshots(list);
        if (list.length >= 2) {
          setSnapshotFrom(list[1].id);
          setSnapshotTo(list[0].id);
        } else if (list.length === 1) {
          setSnapshotTo(list[0].id);
        }
      } catch (err) {
        console.error('No se pudieron cargar los snapshots:', err);
      }
    };
    fetchSnapshots();
  }, [projectId]);

  const handleGitCompare = async () => {
    if (!projectId || !selectedBranch1 || !selectedBranch2) return;
    setGitLoading(true);
    setGitError(null);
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
      setGitError(err?.message || t.get('compareView.errorBranches'));
    } finally {
      setGitLoading(false);
    }
  };

  const handleSnapshotCompare = async () => {
    if (!projectId || !snapshotFrom || !snapshotTo) return;
    setSnapshotLoading(true);
    setSnapshotError(null);
    try {
      const res = await api.compareSnapshots(projectId, snapshotFrom, snapshotTo);
      setSnapshotComparison(res);
    } catch (err: any) {
      console.error(err);
      setSnapshotError(err?.message || t.get('compareView.errorSnapshots'));
    } finally {
      setSnapshotLoading(false);
    }
  };

  const selectedTargetSnapshot = snapshots.find((snapshot) => snapshot.id === snapshotTo);

  const handleBaseline = async () => {
    if (!projectId || !snapshotTo) return;
    setSnapshotError(null);
    try {
      if (selectedTargetSnapshot?.is_baseline) {
        await api.clearBaseline(projectId, snapshotTo);
      } else {
        await api.setBaseline(projectId, snapshotTo);
      }
      const list = await api.getSnapshots(projectId, 50, 0);
      setSnapshots(list);
    } catch (err: any) {
      console.error(err);
      setSnapshotError(err?.message || t.get('compareView.baselineError'));
    }
  };

  const gitChartData = useMemo(
    () =>
      gitComparison?.comparison
        ? [
            { dimension: t.get('compareView.dimensions.score'), delta: gitComparison.comparison.score?.diff || 0 },
            { dimension: t.get('compareView.dimensions.components'), delta: gitComparison.comparison.components?.diff || 0 },
            { dimension: t.get('compareView.dimensions.classes'), delta: gitComparison.comparison.total_classes?.diff || 0 },
            {
              dimension: t.get('compareView.dimensions.complexity'),
              delta: -(gitComparison.comparison.avg_complexity?.diff || 0),
            },
            {
              dimension: t.get('compareView.dimensions.findings'),
              delta: -(gitComparison.comparison.smells?.diff || 0),
            },
            { dimension: t.get('compareView.dimensions.endpoints'), delta: gitComparison.comparison.endpoints?.diff || 0 },
          ]
        : [],
    [gitComparison, t],
  );

  const snapshotChartData = useMemo(
    () =>
      snapshotComparison
        ? [
            { dimension: t.get('compareView.dimensions.score'), delta: snapshotComparison.score?.delta || 0 },
            { dimension: t.get('compareView.dimensions.classes'), delta: snapshotComparison.classes_count?.delta || 0 },
            {
              dimension: t.get('compareView.dimensions.findings'),
              delta: -(snapshotComparison.smells_count?.delta || 0),
            },
            ...Object.entries(snapshotComparison.dimensions || {}).map(([key, value]: [string, any]) => ({
              dimension: DIMENSION_KEYS[key] ? t.get(DIMENSION_KEYS[key]) : key,
              delta: value?.delta || 0,
            })),
          ]
        : [],
    [snapshotComparison, t],
  );

  const chartData = mode === 'git' ? gitChartData : snapshotChartData;
  const activeError = mode === 'git' ? gitError : snapshotError;
  const activeComparison = mode === 'git' ? gitComparison : snapshotComparison;
  const loading = mode === 'git' ? gitLoading : snapshotLoading;

  const summaryRows =
    mode === 'git'
      ? [
          {
            label: t.get('compareView.summaryScoreDelta'),
            value: t.replace(t.get('compareView.points'), {
              value: gitComparison?.comparison?.score?.diff || 0,
            }),
            good: (gitComparison?.comparison?.score?.diff || 0) >= 0,
          },
          {
            label: t.get('compareView.summaryFindingsDelta'),
            value: `${gitComparison?.comparison?.smells?.diff || 0}`,
            good: (gitComparison?.comparison?.smells?.diff || 0) <= 0,
          },
          {
            label: t.get('compareView.summaryComplexityChange'),
            value: t.replace(t.get('compareView.complexityUnit'), {
              value: gitComparison?.comparison?.avg_complexity?.diff || 0,
            }),
            good: (gitComparison?.comparison?.avg_complexity?.diff || 0) <= 0,
          },
        ]
      : [
          {
            label: t.get('compareView.summaryScoreDelta'),
            value: t.replace(t.get('compareView.points'), {
              value: snapshotComparison?.score?.delta || 0,
            }),
            good: (snapshotComparison?.score?.delta || 0) >= 0,
          },
          {
            label: t.get('compareView.summaryClassesDelta'),
            value: `${snapshotComparison?.classes_count?.delta || 0}`,
            good: (snapshotComparison?.classes_count?.delta || 0) <= 0,
          },
          {
            label: t.get('compareView.summaryFindingsDelta'),
            value: `${snapshotComparison?.smells_count?.delta || 0}`,
            good: (snapshotComparison?.smells_count?.delta || 0) <= 0,
          },
        ];

  const smellsDelta =
    mode === 'git'
      ? gitComparison?.comparison?.smells?.diff || 0
      : snapshotComparison?.smells_count?.delta || 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('compareView.eyebrow')}
        title={t.get('compareView.title')}
        description={t.replace(t.get('compareView.description'), {
          project: model?.project_name || t.get('overviewView.projectFallback'),
        })}
        actions={
          <button
            type="button"
            onClick={() => setActiveSection('timeline')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            {t.get('compareView.timeline')}
          </button>
        }
      />

      <div
        role="tablist"
        aria-label={t.get('compareView.modeAria')}
        className="flex w-full max-w-full overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1 sm:w-fit"
      >
        {[
          { id: 'git' as CompareMode, label: t.get('compareView.modeGit'), icon: GitBranch },
          { id: 'snapshots' as CompareMode, label: t.get('compareView.modeSnapshots'), icon: Layers },
        ].map((tab) => {
          const Icon = tab.icon;
          const selected = mode === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => setMode(tab.id)}
              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors sm:flex-none"
              style={{
                background: selected ? 'var(--surface)' : 'transparent',
                color: selected ? 'var(--foreground)' : 'var(--muted-foreground)',
              }}
            >
              <Icon size={14} aria-hidden="true" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {mode === 'git' ? (
        <PremiumCard className="flex flex-col gap-4 p-5 md:flex-row md:items-end">
          <div className="flex-1 space-y-1.5">
            <label htmlFor="compare-base-branch" className="text-xs font-semibold text-[var(--muted-foreground)]">
              {t.get('compareView.baseBranch')}
            </label>
            <select
              id="compare-base-branch"
              value={selectedBranch1}
              onChange={(event) => setSelectedBranch1(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">{t.get('compareView.selectBaseBranch')}</option>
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
            <label htmlFor="compare-target-branch" className="text-xs font-semibold text-[var(--muted-foreground)]">
              {t.get('compareView.targetBranch')}
            </label>
            <select
              id="compare-target-branch"
              value={selectedBranch2}
              onChange={(event) => setSelectedBranch2(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">{t.get('compareView.selectTargetBranch')}</option>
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
            {t.get('compareView.compareBranches')}
          </button>
        </PremiumCard>
      ) : (
        <PremiumCard className="flex flex-col gap-4 p-5 md:flex-row md:items-end">
          <div className="flex-1 space-y-1.5">
            <label htmlFor="compare-base-snapshot" className="text-xs font-semibold text-[var(--muted-foreground)]">
              {t.get('compareView.baseSnapshot')}
            </label>
            <select
              id="compare-base-snapshot"
              value={snapshotFrom}
              onChange={(event) => setSnapshotFrom(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">{t.get('compareView.selectBaseSnapshot')}</option>
              {snapshots.map((snapshot) => (
                <option key={snapshot.id} value={snapshot.id}>
                  {formatSnapshotLabel(snapshot, t)}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden items-center justify-center p-2 text-[var(--muted-foreground)] md:flex">
            <ArrowRight size={18} aria-hidden="true" />
          </div>

          <div className="flex-1 space-y-1.5">
            <label htmlFor="compare-target-snapshot" className="text-xs font-semibold text-[var(--muted-foreground)]">
              {t.get('compareView.targetSnapshot')}
            </label>
            <select
              id="compare-target-snapshot"
              value={snapshotTo}
              onChange={(event) => setSnapshotTo(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">{t.get('compareView.selectTargetSnapshot')}</option>
              {snapshots.map((snapshot) => (
                <option key={snapshot.id} value={snapshot.id}>
                  {formatSnapshotLabel(snapshot, t)}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={handleSnapshotCompare}
            disabled={loading || !snapshotFrom || !snapshotTo || snapshots.length < 2}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-[var(--gold)] px-5 py-2.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90 disabled:opacity-50"
          >
            {loading ? (
              <RefreshCw className="animate-spin" size={13} aria-hidden="true" />
            ) : (
              <GitCompare size={13} aria-hidden="true" />
            )}
            {t.get('compareView.compareSnapshots')}
          </button>

          <button
            type="button"
            onClick={handleBaseline}
            disabled={!snapshotTo}
            className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
          >
            <Star
              size={13}
              aria-hidden="true"
              fill={selectedTargetSnapshot?.is_baseline ? 'currentColor' : 'none'}
            />
            {selectedTargetSnapshot?.is_baseline
              ? t.get('compareView.clearBaseline')
              : t.get('compareView.markBaseline')}
          </button>
        </PremiumCard>
      )}

      {mode === 'snapshots' && snapshots.length < 2 && (
        <div className="rounded-xl border border-[color-mix(in_oklch,var(--gold)_28%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_7%,var(--surface))] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
          <strong className="text-[var(--foreground)]">{t.get('compareView.needTwoTitle')}</strong>{' '}
          {t.get('compareView.needTwoBody')}
        </div>
      )}

      {activeError && (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--coral)] bg-[color-mix(in_oklch,var(--coral)_8%,transparent)] p-4 text-xs text-[var(--coral)]">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{activeError}</span>
        </div>
      )}

      {activeComparison ? (
        <div className="grid grid-cols-12 gap-6">
          <PremiumCard className="col-span-12 p-5 lg:col-span-8">
            <SectionHeader
              title={t.get('compareView.deltaTitle')}
              description={t.get(
                mode === 'git'
                  ? 'compareView.deltaDescGit'
                  : 'compareView.deltaDescSnapshots',
              )}
            />
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }} accessibilityLayer>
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
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.delta >= 0 ? 'var(--emerald)' : 'var(--coral)'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </PremiumCard>

          <div className="col-span-12 space-y-4 lg:col-span-4">
            <PremiumCard className="space-y-3 p-5">
              <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">
                {t.get('compareView.summaryTitle')}
              </h4>
              <div className="space-y-2 text-xs leading-relaxed">
                {summaryRows.map((item) => (
                  <div key={item.label} className="flex justify-between border-b border-[var(--border)] pb-1.5 last:border-0">
                    <span className="text-[var(--muted-foreground)]">{item.label}</span>
                    <span className="font-semibold" style={{ color: item.good ? 'var(--emerald)' : 'var(--coral)' }}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
              <button
                type="button"
                onClick={() => {
                  const lines = [
                    `# ADR: Comparación arquitectónica (${mode === 'git' ? `${selectedBranch1} → ${selectedBranch2}` : `${snapshotFrom} → ${snapshotTo}`})`,
                    '',
                    `- **Fecha:** ${new Date().toISOString().slice(0, 10)}`,
                    '- **Estado:** Propuesto (APKG)',
                    '',
                    '## Cambios detectados',
                    ...summaryRows.map((r) => `- **${r.label}:** ${r.value}`),
                    '',
                  ].join('\n');
                  const blob = new Blob([lines], { type: 'text/markdown' });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `adr-compare-${Date.now()}.md`;
                  a.click();
                  URL.revokeObjectURL(url);
                }}
                className="btn-secondary w-full justify-center py-2 text-xs"
              >
                ADR (.md)
              </button>
            </PremiumCard>

            <PremiumCard className="flex flex-col gap-2 p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--gold)]">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>
                  {t.get(
                    mode === 'git'
                      ? 'compareView.mergeRecommendation'
                      : 'compareView.changeReading',
                  )}
                </span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                {t.get(
                  smellsDelta > 0 ? 'compareView.caution' : 'compareView.improvement',
                )}
              </p>
            </PremiumCard>
          </div>
        </div>
      ) : (
        !loading && (
          <EmptyState
            title={t.get(
              mode === 'git'
                ? 'compareView.emptyGitTitle'
                : 'compareView.emptySnapshotTitle',
            )}
            description={t.get(
              mode === 'git'
                ? 'compareView.emptyGitDesc'
                : 'compareView.emptySnapshotDesc',
            )}
            icon={mode === 'git' ? <GitBranch size={20} aria-hidden="true" /> : <Layers size={20} aria-hidden="true" />}
          />
        )
      )}
    </div>
  );
}
