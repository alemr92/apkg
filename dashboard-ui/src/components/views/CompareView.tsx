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
} from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useDashboardStore } from '@/state/dashboardStore';
import { api } from '@/lib/api';
import { EmptyState, PageHeader, PremiumCard, SectionHeader } from '@/components/premium';

interface CompareViewProps {
  versionA?: string;
  versionB?: string;
  model: any;
}

type CompareMode = 'git' | 'snapshots';

const DIMENSION_LABELS: Record<string, string> = {
  maintainability: 'Mantenibilidad',
  modularity: 'Modularidad',
  cohesion: 'Cohesión',
  complexity: 'Complejidad',
  layers: 'Capas',
  coupling: 'Acoplamiento',
};

function formatSnapshotLabel(snapshot: any): string {
  const date = snapshot?.analyzed_at ? new Date(snapshot.analyzed_at).toLocaleString() : 'Sin fecha';
  const score = typeof snapshot?.score === 'number' ? snapshot.score.toFixed(1) : '—';
  return `${date} · ${score}/100${snapshot?.grade ? ` (${snapshot.grade})` : ''}`;
}

export function CompareView({ model }: CompareViewProps) {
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
      setGitError(err?.message || 'No se pudieron comparar las ramas.');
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
      setSnapshotError(err?.message || 'No se pudieron comparar los snapshots.');
    } finally {
      setSnapshotLoading(false);
    }
  };

  const gitChartData = useMemo(
    () =>
      gitComparison?.comparison
        ? [
            { dimension: 'Puntuación', delta: gitComparison.comparison.score?.diff || 0 },
            { dimension: 'Componentes', delta: gitComparison.comparison.components?.diff || 0 },
            { dimension: 'Clases', delta: gitComparison.comparison.total_classes?.diff || 0 },
            { dimension: 'Complejidad', delta: -(gitComparison.comparison.avg_complexity?.diff || 0) },
            { dimension: 'Hallazgos', delta: -(gitComparison.comparison.smells?.diff || 0) },
            { dimension: 'Endpoints', delta: gitComparison.comparison.endpoints?.diff || 0 },
          ]
        : [],
    [gitComparison],
  );

  const snapshotChartData = useMemo(
    () =>
      snapshotComparison
        ? [
            { dimension: 'Puntuación', delta: snapshotComparison.score?.delta || 0 },
            { dimension: 'Clases', delta: snapshotComparison.classes_count?.delta || 0 },
            { dimension: 'Hallazgos', delta: -(snapshotComparison.smells_count?.delta || 0) },
            ...Object.entries(snapshotComparison.dimensions || {}).map(([key, value]: [string, any]) => ({
              dimension: DIMENSION_LABELS[key] || key,
              delta: value?.delta || 0,
            })),
          ]
        : [],
    [snapshotComparison],
  );

  const chartData = mode === 'git' ? gitChartData : snapshotChartData;
  const activeError = mode === 'git' ? gitError : snapshotError;
  const activeComparison = mode === 'git' ? gitComparison : snapshotComparison;
  const loading = mode === 'git' ? gitLoading : snapshotLoading;

  const summaryRows =
    mode === 'git'
      ? [
          {
            label: 'Delta de puntuación',
            value: `${gitComparison?.comparison?.score?.diff || 0} pts`,
            good: (gitComparison?.comparison?.score?.diff || 0) >= 0,
          },
          {
            label: 'Delta de hallazgos',
            value: `${gitComparison?.comparison?.smells?.diff || 0}`,
            good: (gitComparison?.comparison?.smells?.diff || 0) <= 0,
          },
          {
            label: 'Cambio de complejidad',
            value: `${gitComparison?.comparison?.avg_complexity?.diff || 0} CC`,
            good: (gitComparison?.comparison?.avg_complexity?.diff || 0) <= 0,
          },
        ]
      : [
          {
            label: 'Delta de puntuación',
            value: `${snapshotComparison?.score?.delta || 0} pts`,
            good: (snapshotComparison?.score?.delta || 0) >= 0,
          },
          {
            label: 'Delta de clases',
            value: `${snapshotComparison?.classes_count?.delta || 0}`,
            good: (snapshotComparison?.classes_count?.delta || 0) <= 0,
          },
          {
            label: 'Delta de hallazgos',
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
        eyebrow="Entrega"
        title="Comparar versiones"
        description={`Análisis diferencial de ${model?.project_name || 'el proyecto'} entre ramas git o snapshots persistidos. Todas las métricas proceden del backend real.`}
        actions={
          <button
            type="button"
            onClick={() => setActiveSection('timeline')}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
          >
            <ArrowLeft size={14} aria-hidden="true" />
            Ir a la línea de tiempo
          </button>
        }
      />

      <div
        role="tablist"
        aria-label="Modo de comparación"
        className="flex w-full max-w-full overflow-x-auto rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1 sm:w-fit"
      >
        {[
          { id: 'git' as CompareMode, label: 'Ramas git', icon: GitBranch },
          { id: 'snapshots' as CompareMode, label: 'Snapshots', icon: Layers },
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
              Rama base
            </label>
            <select
              id="compare-base-branch"
              value={selectedBranch1}
              onChange={(event) => setSelectedBranch1(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">Selecciona la rama base…</option>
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
              Rama a comparar
            </label>
            <select
              id="compare-target-branch"
              value={selectedBranch2}
              onChange={(event) => setSelectedBranch2(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">Selecciona la rama a comparar…</option>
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
            Comparar ramas
          </button>
        </PremiumCard>
      ) : (
        <PremiumCard className="flex flex-col gap-4 p-5 md:flex-row md:items-end">
          <div className="flex-1 space-y-1.5">
            <label htmlFor="compare-base-snapshot" className="text-xs font-semibold text-[var(--muted-foreground)]">
              Snapshot base
            </label>
            <select
              id="compare-base-snapshot"
              value={snapshotFrom}
              onChange={(event) => setSnapshotFrom(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">Selecciona el snapshot base…</option>
              {snapshots.map((snapshot) => (
                <option key={snapshot.id} value={snapshot.id}>
                  {formatSnapshotLabel(snapshot)}
                </option>
              ))}
            </select>
          </div>

          <div className="hidden items-center justify-center p-2 text-[var(--muted-foreground)] md:flex">
            <ArrowRight size={18} aria-hidden="true" />
          </div>

          <div className="flex-1 space-y-1.5">
            <label htmlFor="compare-target-snapshot" className="text-xs font-semibold text-[var(--muted-foreground)]">
              Snapshot a comparar
            </label>
            <select
              id="compare-target-snapshot"
              value={snapshotTo}
              onChange={(event) => setSnapshotTo(event.target.value)}
              className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)] outline-none"
            >
              <option value="">Selecciona el snapshot a comparar…</option>
              {snapshots.map((snapshot) => (
                <option key={snapshot.id} value={snapshot.id}>
                  {formatSnapshotLabel(snapshot)}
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
            Comparar snapshots
          </button>
        </PremiumCard>
      )}

      {mode === 'snapshots' && snapshots.length < 2 && (
        <div className="rounded-xl border border-[color-mix(in_oklch,var(--gold)_28%,var(--border))] bg-[color-mix(in_oklch,var(--gold)_7%,var(--surface))] p-4 text-xs leading-relaxed text-[var(--muted-foreground)]">
          <strong className="text-[var(--foreground)]">Se necesitan al menos dos snapshots.</strong> Ejecuta un nuevo
          análisis para crear un segundo snapshot y poder comparar la evolución real del proyecto.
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
              title="Delta de métricas"
              description={
                mode === 'git'
                  ? 'Diferencia entre la rama base y la rama comparada.'
                  : 'Diferencia entre el snapshot base y el snapshot comparado.'
              }
            />
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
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
              <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">Resumen de la comparación</h4>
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
            </PremiumCard>

            <PremiumCard className="flex flex-col gap-2 p-5">
              <div className="flex items-center gap-1.5 text-xs font-semibold text-[var(--gold)]">
                <AlertTriangle size={15} aria-hidden="true" />
                <span>{mode === 'git' ? 'Recomendación de fusión' : 'Lectura del cambio'}</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                {smellsDelta > 0
                  ? 'Precaución: la comparación introduce nuevos hallazgos arquitectónicos. Conviene refactorizar los hotspots críticos antes de continuar.'
                  : 'La comparación mantiene o mejora las métricas arquitectónicas de la base.'}
              </p>
            </PremiumCard>
          </div>
        </div>
      ) : (
        !loading && (
          <EmptyState
            title={mode === 'git' ? 'Selecciona dos ramas' : 'Selecciona dos snapshots'}
            description={
              mode === 'git'
                ? 'Elige una rama base y una rama a comparar para ejecutar el análisis diferencial.'
                : 'Elige un snapshot base y otro snapshot para comparar su evolución real.'
            }
            icon={mode === 'git' ? <GitBranch size={20} aria-hidden="true" /> : <Layers size={20} aria-hidden="true" />}
          />
        )
      )}
    </div>
  );
}
