import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AlertCircle, AlertTriangle, ArrowLeft, ArrowRight, GitBranch, GitCompare, RefreshCw } from 'lucide-react';
import { BarChart, Bar, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { useDashboardStore } from '@/state/dashboardStore';
import { api } from '@/lib/api';
import { EmptyState, PageHeader, PremiumCard, SectionHeader } from '@/components/premium';

interface CompareViewProps {
  versionA?: string;
  versionB?: string;
  model: any;
}

export function CompareView({ model }: CompareViewProps) {
  const { projectId } = useParams<{ projectId: string }>();
  const setActiveSection = useDashboardStore((state) => state.setActiveSection);

  const [branches, setBranches] = useState<string[]>([]);
  const [selectedBranch1, setSelectedBranch1] = useState('');
  const [selectedBranch2, setSelectedBranch2] = useState('');
  const [gitComparison, setGitComparison] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
      setError(err?.message || 'No se pudieron comparar las ramas.');
    } finally {
      setLoading(false);
    }
  };

  const gitChartData = gitComparison?.comparison
    ? [
        { dimension: 'Puntuación', delta: gitComparison.comparison.score?.diff || 0 },
        { dimension: 'Componentes', delta: gitComparison.comparison.components?.diff || 0 },
        { dimension: 'Clases', delta: gitComparison.comparison.total_classes?.diff || 0 },
        { dimension: 'Complejidad', delta: -(gitComparison.comparison.avg_complexity?.diff || 0) },
        { dimension: 'Hallazgos', delta: -(gitComparison.comparison.smells?.diff || 0) },
        { dimension: 'Endpoints', delta: gitComparison.comparison.endpoints?.diff || 0 },
      ]
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Entrega"
        title="Comparar ramas"
        description={`Análisis diferencial entre dos ramas de ${model?.project_name || 'el proyecto'}. Las métricas proceden del comparador real del backend.`}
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

      {error && (
        <div className="flex items-center gap-3 rounded-xl border border-[var(--coral)] bg-[color-mix(in_oklch,var(--coral)_8%,transparent)] p-4 text-xs text-[var(--coral)]">
          <AlertCircle size={16} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {gitComparison ? (
        <div className="grid grid-cols-12 gap-6">
          <PremiumCard className="col-span-12 p-5 lg:col-span-8">
            <SectionHeader title="Delta de métricas" description="Diferencia entre la rama base y la rama comparada." />
            <div className="mt-3">
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={gitChartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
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
              <h4 className="text-xs font-semibold text-[var(--muted-foreground)]">Resumen de la comparación</h4>
              <div className="space-y-2 text-xs leading-relaxed">
                {[
                  {
                    label: 'Delta de puntuación',
                    value: `${gitComparison.comparison?.score?.diff || 0} pts`,
                    good: (gitComparison.comparison?.score?.diff || 0) >= 0,
                  },
                  {
                    label: 'Delta de hallazgos',
                    value: `${gitComparison.comparison?.smells?.diff || 0}`,
                    good: (gitComparison.comparison?.smells?.diff || 0) <= 0,
                  },
                  {
                    label: 'Cambio de complejidad',
                    value: `${gitComparison.comparison?.avg_complexity?.diff || 0} CC`,
                    good: (gitComparison.comparison?.avg_complexity?.diff || 0) <= 0,
                  },
                ].map((item) => (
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
                <span>Recomendación de fusión</span>
              </div>
              <p className="text-xs leading-relaxed text-[var(--muted-foreground)]">
                {gitComparison.comparison?.smells?.diff > 0
                  ? 'Precaución: la fusión introduce nuevos hallazgos arquitectónicos. Conviene refactorizar los hotspots críticos antes de continuar.'
                  : 'La fusión mantiene o mejora las métricas arquitectónicas de la rama base.'}
              </p>
            </PremiumCard>
          </div>
        </div>
      ) : (
        !loading && (
          <EmptyState
            title="Selecciona dos ramas"
            description="Elige una rama base y una rama a comparar para ejecutar el análisis diferencial."
            icon={<GitBranch size={20} aria-hidden="true" />}
          />
        )
      )}
    </div>
  );
}
