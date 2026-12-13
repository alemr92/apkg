/**
 * Presentational panels for CompareView (FE-05 split).
 *
 * Extracted verbatim: mode tabs, git/snapshot pickers, the delta bar
 * chart, and the summary/merge cards. Fetching and comparison state
 * stay in CompareView.
 */
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  GitBranch,
  GitCompare,
  Layers,
  RefreshCw,
  Star,
} from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { EmptyState, PremiumCard, SectionHeader } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

export type CompareMode = 'git' | 'snapshots';

export const DIMENSION_KEYS: Record<string, string> = {
  maintainability: 'compareView.dimensions.maintainability',
  modularity: 'compareView.dimensions.modularity',
  cohesion: 'compareView.dimensions.cohesion',
  complexity: 'compareView.dimensions.complexity',
  layers: 'compareView.dimensions.layers',
  coupling: 'compareView.dimensions.coupling',
};

type Translator = ReturnType<typeof useTranslation>['t'];

export function formatSnapshotLabel(snapshot: any, t: Translator): string {
  const date = snapshot?.analyzed_at
    ? new Date(snapshot.analyzed_at).toLocaleString()
    : t.get('compareView.noDate');
  const score = typeof snapshot?.score === 'number' ? snapshot.score.toFixed(1) : '—';
  const baseline = snapshot?.is_baseline ? ` · ${t.get('compareView.baseline')}` : '';
  return `${date} · ${score}/100${snapshot?.grade ? ` (${snapshot.grade})` : ''}${baseline}`;
}

interface ModeTabsProps {
  t: Translator;
  mode: CompareMode;
  onModeChange: (mode: CompareMode) => void;
}

export function ModeTabs({ t, mode, onModeChange }: ModeTabsProps) {
  return (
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
            onClick={() => onModeChange(tab.id)}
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
  );
}

interface GitPickerProps {
  t: Translator;
  branches: string[];
  branch1: string;
  branch2: string;
  onBranch1Change: (value: string) => void;
  onBranch2Change: (value: string) => void;
  loading: boolean;
  onCompare: () => void;
}

export function GitPicker({
  t,
  branches,
  branch1,
  branch2,
  onBranch1Change,
  onBranch2Change,
  loading,
  onCompare,
}: GitPickerProps) {
  return (
    <PremiumCard className="flex flex-col gap-4 p-5 md:flex-row md:items-end">
      <div className="flex-1 space-y-1.5">
        <label htmlFor="compare-base-branch" className="text-xs font-semibold text-[var(--muted-foreground)]">
          {t.get('compareView.baseBranch')}
        </label>
        <select
          id="compare-base-branch"
          value={branch1}
          onChange={(event) => onBranch1Change(event.target.value)}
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
          value={branch2}
          onChange={(event) => onBranch2Change(event.target.value)}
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
        onClick={onCompare}
        disabled={loading || !branch1 || !branch2}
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
  );
}

interface SnapshotPickerProps {
  t: Translator;
  snapshots: any[];
  fromId: string;
  toId: string;
  onFromChange: (value: string) => void;
  onToChange: (value: string) => void;
  loading: boolean;
  onCompare: () => void;
  onBaseline: () => void;
  isBaselineTarget: boolean;
}

export function SnapshotPicker({
  t,
  snapshots,
  fromId,
  toId,
  onFromChange,
  onToChange,
  loading,
  onCompare,
  onBaseline,
  isBaselineTarget,
}: SnapshotPickerProps) {
  return (
    <PremiumCard className="flex flex-col gap-4 p-5 md:flex-row md:items-end">
      <div className="flex-1 space-y-1.5">
        <label htmlFor="compare-base-snapshot" className="text-xs font-semibold text-[var(--muted-foreground)]">
          {t.get('compareView.baseSnapshot')}
        </label>
        <select
          id="compare-base-snapshot"
          value={fromId}
          onChange={(event) => onFromChange(event.target.value)}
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
          value={toId}
          onChange={(event) => onToChange(event.target.value)}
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
        onClick={onCompare}
        disabled={loading || !fromId || !toId || snapshots.length < 2}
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
        onClick={onBaseline}
        disabled={!toId}
        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-4 py-2.5 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] disabled:opacity-50"
      >
        <Star
          size={13}
          aria-hidden="true"
          fill={isBaselineTarget ? 'currentColor' : 'none'}
        />
        {isBaselineTarget
          ? t.get('compareView.clearBaseline')
          : t.get('compareView.markBaseline')}
      </button>
    </PremiumCard>
  );
}

export interface DeltaEntry {
  dimension: string;
  delta: number;
}

export interface SummaryRow {
  label: string;
  value: string;
  good: boolean;
}

interface ResultsProps {
  t: Translator;
  mode: CompareMode;
  chartData: DeltaEntry[];
  summaryRows: SummaryRow[];
  smellsDelta: number;
  onDownloadAdr: () => void;
}

export function CompareResults({
  t,
  mode,
  chartData,
  summaryRows,
  smellsDelta,
  onDownloadAdr,
}: ResultsProps) {
  return (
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
            onClick={onDownloadAdr}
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
  );
}

export function CompareEmpty({
  t,
  mode,
}: {
  t: Translator;
  mode: CompareMode;
}) {
  return (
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
  );
}

export function CompareError({ message }: { message: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-[var(--coral)] bg-[color-mix(in_oklch,var(--coral)_8%,transparent)] p-4 text-xs text-[var(--coral)]">
      <AlertCircle size={16} aria-hidden="true" />
      <span>{message}</span>
    </div>
  );
}

export function NeedTwoSnapshotsHint({ t }: { t: Translator }) {
  return (
    <div className="rounded-xl border border-[color-mix(in_oklch,var(--gold)_28%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_7%,var(--surface))] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
      <strong className="text-[var(--foreground)]">{t.get('compareView.needTwoTitle')}</strong>{' '}
      {t.get('compareView.needTwoBody')}
    </div>
  );
}
