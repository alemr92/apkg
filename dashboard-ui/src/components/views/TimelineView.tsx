import { useState, useMemo, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { GitBranch } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { api, type GitCompareResult } from '@/lib/api';
import { buildTimelineVersions, type TimelineLabels, type TimelineVersion } from '@/lib/timeline';
import { PageHeader } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { useTimeline } from '../../hooks';
import { BranchesPanel, HistoryPanel } from './timeline/Panels';

interface TimelineViewProps {
  model: AnalysisModel;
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
    const realFindings = model?.smell_analysis?.smells?.length;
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
  const [gitComparison, setGitComparison] = useState<GitCompareResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    } catch (err: unknown) {
      console.error(err);
      setError(err instanceof Error ? err.message : t.get('timelineView.branchesError'));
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
              <GitBranch size={16} aria-hidden="true" />
              {t.get('timelineView.branchesTab')}
            </button>
          </div>
        }
      />

      {activeTab === 'versions' && (
        <HistoryPanel
          t={t}
          versions={versions}
          timeline={timeline}
          compareA={compareA}
          compareB={compareB}
          onCompareAChange={setCompareA}
          onCompareBChange={setCompareB}
          onShowCompare={() => setShowCompare(true)}
          showCompare={showCompare}
          scoreHistory={scoreHistory}
          scoreDomain={scoreDomain}
        />
      )}

      {activeTab === 'branches' && (
        <BranchesPanel
          t={t}
          branches={branches}
          selectedBranch1={selectedBranch1}
          selectedBranch2={selectedBranch2}
          onBranch1Change={setSelectedBranch1}
          onBranch2Change={setSelectedBranch2}
          onCompare={() => void handleGitCompare()}
          loading={loading}
          error={error}
          gitComparison={gitComparison}
          gitChartData={gitChartData}
        />
      )}
    </div>
  );
}
