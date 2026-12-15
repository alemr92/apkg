import { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import { api, type GitCompareResult } from '@/lib/api';
import type { AnalysisModel, SnapshotCompare, SnapshotSummary } from '@/types';
import { PageHeader } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import {
  CompareEmpty,
  CompareError,
  CompareResults,
  GitPicker,
  ModeTabs,
  NeedTwoSnapshotsHint,
  SnapshotPicker,
  type CompareMode,
} from './compare/Panels';

interface CompareViewProps {
  versionA?: string;
  versionB?: string;
  model: AnalysisModel;
}

export function CompareView({ model }: CompareViewProps) {
  const { t } = useTranslation();
  const { projectId } = useParams<{ projectId: string }>();
  const setActiveSection = useDashboardStore((state) => state.setActiveSection);

  const [mode, setMode] = useState<CompareMode>('git');

  const [branches, setBranches] = useState<string[]>([]);
  const [selectedBranch1, setSelectedBranch1] = useState('');
  const [selectedBranch2, setSelectedBranch2] = useState('');
  const [gitComparison, setGitComparison] = useState<GitCompareResult | null>(null);
  const [gitLoading, setGitLoading] = useState(false);
  const [gitError, setGitError] = useState<string | null>(null);

  const [snapshots, setSnapshots] = useState<SnapshotSummary[]>([]);
  const [snapshotFrom, setSnapshotFrom] = useState('');
  const [snapshotTo, setSnapshotTo] = useState('');
  const [snapshotComparison, setSnapshotComparison] = useState<SnapshotCompare | null>(null);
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
            // D-06: with <2 branches the git mode can never run — the
            // snapshots picker (preselected when available) is the
            // useful default instead of an eternally empty form.
            setMode('snapshots');
          } else {
            setMode('snapshots');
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
    } catch (err) {
      console.error(err);
      setGitError(err instanceof Error ? err.message : t.get('compareView.errorBranches'));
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
    } catch (err) {
      console.error(err);
      setSnapshotError(err instanceof Error ? err.message : t.get('compareView.errorSnapshots'));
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
    } catch (err) {
      console.error(err);
      setSnapshotError(err instanceof Error ? err.message : t.get('compareView.baselineError'));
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
            ...Object.entries(snapshotComparison.dimensions || {}).map(([key, value]) => ({
              dimension: key,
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

  const handleDownloadAdr = () => {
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
  };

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
            <ArrowLeft size={16} aria-hidden="true" />
            {t.get('compareView.timeline')}
          </button>
        }
      />

      <ModeTabs t={t} mode={mode} onModeChange={setMode} />

      {mode === 'git' ? (
        <GitPicker
          t={t}
          branches={branches}
          branch1={selectedBranch1}
          branch2={selectedBranch2}
          onBranch1Change={setSelectedBranch1}
          onBranch2Change={setSelectedBranch2}
          loading={loading}
          onCompare={() => void handleGitCompare()}
        />
      ) : (
        <SnapshotPicker
          t={t}
          snapshots={snapshots}
          fromId={snapshotFrom}
          toId={snapshotTo}
          onFromChange={setSnapshotFrom}
          onToChange={setSnapshotTo}
          loading={loading}
          onCompare={() => void handleSnapshotCompare()}
          onBaseline={() => void handleBaseline()}
          isBaselineTarget={!!selectedTargetSnapshot?.is_baseline}
        />
      )}

      {mode === 'snapshots' && snapshots.length < 2 && (
        <NeedTwoSnapshotsHint t={t} />
      )}

      {activeError && <CompareError message={activeError} />}

      {activeComparison ? (
        <CompareResults
          t={t}
          mode={mode}
          chartData={chartData}
          summaryRows={summaryRows}
          smellsDelta={smellsDelta}
          onDownloadAdr={handleDownloadAdr}
        />
      ) : (
        !loading && <CompareEmpty t={t} mode={mode} />
      )}
    </div>
  );
}
