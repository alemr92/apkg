import { useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Search, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Drawer2026, DrawerSection } from '../ui/Drawer2026.tsx';
import { usePagination } from '@/hooks/usePagination';
import { Pagination } from '@/components/ui/Pagination';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';

interface RisksViewProps {
  model: AnalysisModel;
}

const SEVERITY_COLORS: Record<string, string> = {
  critical: 'var(--coral)',
  high: 'var(--gold)',
  medium: 'var(--sky)',
  low: 'var(--teal)',
  info: 'var(--muted-foreground)',
};

const SEVERITY_LABELS: Record<string, string> = {
  critical: 'Crítico',
  high: 'Alto',
  medium: 'Medio',
  low: 'Bajo',
  info: 'Informativo',
};

const SMELL_LABELS: Record<string, string> = {
  layer_violation: 'Violación de capas',
  fat_controller: 'Controlador con exceso de responsabilidad',
  god_class: 'Clase con exceso de responsabilidad',
  low_cohesion: 'Baja cohesión',
  cyclic_dependency: 'Dependencia circular',
  circular_dependency: 'Dependencia circular',
  long_method: 'Método largo',
  high_coupling: 'Acoplamiento alto',
  code_duplication: 'Duplicación de código',
  excessive_dependencies: 'Exceso de dependencias',
  security_vulnerability: 'Vulnerabilidad de seguridad',
};

const SEVERITY_KEYS = ['critical', 'high', 'medium', 'low', 'info'];

export function RisksView({ model }: RisksViewProps) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('all');
  const [selectedRisk, setSelectedRisk] = useState<any>(null);
  const [reviewedRisks, setReviewedRisks] = useState<string[]>(() => {
    try {
      const saved = sessionStorage.getItem(`reviewed_risks_${model.project_name || 'default'}`);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const setReviewed = (next: string[]) => {
    setReviewedRisks(next);
    try {
      sessionStorage.setItem(`reviewed_risks_${model.project_name || 'default'}`, JSON.stringify(next));
    } catch {
      /* sessionStorage may be unavailable */
    }
  };

  // All findings come from the persisted static analysis. `smell_analysis.smells`
  // is the complete list; `architecture_analysis.smells.detected` only contains a
  // partial subset, so it is not used here.
  const risks = useMemo(() => {
    const smells = (model as any)?.smell_analysis?.smells;
    if (!Array.isArray(smells)) return [];
    return smells.map((smell: any, index: number) => {
      const type = String(smell.type || 'smell');
      const entity = String(smell.entity || 'Entidad desconocida');
      return {
        id: `${type}-${entity}-${index}`,
        type,
        typeLabel: SMELL_LABELS[type] || type,
        severity: String(smell.severity || 'info').toLowerCase(),
        component: entity,
        description: (smell.description || '')
          .replace(/\b1 problemas detectados\b/g, '1 problema detectado')
          .replace(/\b1 problemas\b/g, '1 problema'),
        recommendation: smell.recommendation || '',
        metrics: smell.metrics || null,
        filePath: smell.file_path || null,
      };
    });
  }, [model]);

  const reviewedSet = useMemo(() => new Set(reviewedRisks), [reviewedRisks]);

  const filteredRisks = useMemo(() => {
    const query = search.trim().toLowerCase();
    return risks.filter((risk) => {
      const matchesSearch =
        !query ||
        risk.typeLabel.toLowerCase().includes(query) ||
        risk.component.toLowerCase().includes(query) ||
        risk.description.toLowerCase().includes(query);
      const matchesSeverity = severityFilter === 'all' || risk.severity === severityFilter;
      return matchesSearch && matchesSeverity;
    });
  }, [risks, search, severityFilter]);

  const pagination = usePagination(filteredRisks, 20);

  const counts = useMemo(() => {
    const base: Record<string, number> = { critical: 0, high: 0, medium: 0, low: 0, info: 0 };
    for (const risk of risks) base[risk.severity] = (base[risk.severity] || 0) + 1;
    return base;
  }, [risks]);

  const affectedEntities = useMemo(
    () => new Set(risks.map((risk) => risk.component.split('.')[0])).size,
    [risks],
  );

  const donutData = SEVERITY_KEYS.filter((key) => counts[key] > 0).map((key) => ({
    name: SEVERITY_LABELS[key] || key,
    value: counts[key] || 0,
    color: SEVERITY_COLORS[key],
  }));

  const handleMarkReviewed = (risk: any) => {
    if (!reviewedSet.has(risk.id)) setReviewed([...reviewedRisks, risk.id]);
    setSelectedRisk(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Calidad"
        title="Riesgos y hallazgos"
        description="Hallazgos estáticos deterministas del analizador: violaciones de capas, controladores con exceso de responsabilidad y acoplamiento."
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {risks.length} hallazgos · {affectedEntities} entidades afectadas
          </span>
        }
        actions={<StatusPill tone="coral">{counts.critical || 0} críticos</StatusPill>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Hallazgos totales', value: risks.length, color: 'var(--foreground)' },
          { label: 'Críticos', value: counts.critical || 0, color: 'var(--coral)' },
          { label: 'Medios', value: counts.medium || 0, color: 'var(--sky)' },
          { label: 'Entidades afectadas', value: affectedEntities, color: 'var(--gold)' },
        ].map((stat) => (
          <PremiumCard key={stat.label} className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: stat.color }}>
              {stat.value}
            </p>
          </PremiumCard>
        ))}
      </div>

      <div className="grid grid-cols-12 gap-4">
        <PremiumCard className="col-span-12 p-5 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">Distribución por severidad</h3>
          {donutData.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--muted-foreground)]">Sin hallazgos registrados.</p>
          ) : (
            <>
              <div className="mx-auto mt-2 max-w-[220px]">
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart>
                    <Pie
                      data={donutData}
                      innerRadius={44}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                      isAnimationActive={false}
                    >
                      {donutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-x-3 gap-y-1.5">
                {donutData.map((entry) => (
                  <div key={entry.name} className="flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} aria-hidden="true" />
                    <span className="text-[11px] text-[var(--muted-foreground)]">
                      {entry.name} <strong className="text-[var(--foreground)]">{entry.value}</strong>
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </PremiumCard>

        <PremiumCard className="col-span-12 p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search
                aria-hidden="true"
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--muted-foreground)]"
              />
              <input
                type="text"
                aria-label="Buscar hallazgos"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Buscar por tipo, entidad o descripción…"
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] py-2 pl-8 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
              />
            </div>
            <select
              aria-label="Filtrar por severidad"
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
            >
              <option value="all">Todas las severidades</option>
              <option value="critical">Crítico</option>
              <option value="high">Alto</option>
              <option value="medium">Medio</option>
              <option value="low">Bajo</option>
              <option value="info">Informativo</option>
            </select>
            <span className="text-xs text-[var(--muted-foreground)]">
              {filteredRisks.length} de {risks.length}
            </span>
          </div>

          <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {risks.length === 0 ? (
              <EmptyState
                title="Sin hallazgos"
                description="El análisis no ha registrado problemas estáticos para este proyecto."
                icon={<ShieldAlert size={20} aria-hidden="true" />}
              />
            ) : filteredRisks.length === 0 ? (
              <EmptyState
                title="Sin coincidencias"
                description="Ningún hallazgo coincide con la búsqueda o el filtro de severidad."
                icon={<Search size={20} aria-hidden="true" />}
              />
            ) : (
              pagination.pageItems.map((risk) => {
                const color = SEVERITY_COLORS[risk.severity] || 'var(--muted-foreground)';
                const reviewed = reviewedSet.has(risk.id);
                return (
                  <button
                    type="button"
                    key={risk.id}
                    onClick={() => setSelectedRisk(risk)}
                    className="flex w-full items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)]"
                    style={{ borderLeft: `3px solid ${color}` }}
                  >
                    <span className="mt-0.5 flex-shrink-0" style={{ color }}>
                      {risk.severity === 'critical' || risk.severity === 'high' ? (
                        <AlertTriangle size={16} aria-hidden="true" />
                      ) : (
                        <AlertCircle size={16} aria-hidden="true" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-[var(--foreground)]">
                          {risk.typeLabel}
                        </span>
                        <span
                          className="rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase"
                          style={{ background: `color-mix(in oklch, ${color} 18%, transparent)`, color }}
                        >
                          {SEVERITY_LABELS[risk.severity] || risk.severity}
                        </span>
                        {reviewed && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-[var(--teal)]">
                            <CheckCircle2 size={11} aria-hidden="true" />
                            Revisado
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block truncate font-mono text-[11px] text-[var(--muted-foreground)]">
                        {risk.component}
                      </span>
                      {risk.description && (
                        <span className="mt-1 block truncate text-[11px] text-[var(--muted-foreground)]">
                          {risk.description}
                        </span>
                      )}
                    </span>
                    <Info
                      aria-hidden="true"
                      size={14}
                      className="mt-0.5 flex-shrink-0 text-[var(--muted-foreground)]"
                    />
                  </button>
                );
              })
            )}
          </div>
          {filteredRisks.length > 0 && (
            <Pagination
              page={pagination.page}
              pageCount={pagination.pageCount}
              total={pagination.total}
              startIndex={pagination.startIndex}
              endIndex={pagination.endIndex}
              onPageChange={pagination.setPage}
              label="Paginación de hallazgos"
            />
          )}
        </PremiumCard>
      </div>

      <Drawer2026
        open={!!selectedRisk}
        onClose={() => setSelectedRisk(null)}
        title={selectedRisk?.typeLabel || 'Detalle del hallazgo'}
        width={520}
      >
        {selectedRisk && (
          <div className="space-y-4">
            <DrawerSection label="Severidad">
              <StatusPill
                tone={
                  selectedRisk.severity === 'critical'
                    ? 'coral'
                    : selectedRisk.severity === 'high'
                      ? 'gold'
                      : selectedRisk.severity === 'medium'
                        ? 'sky'
                        : 'teal'
                }
              >
                {SEVERITY_LABELS[selectedRisk.severity] || selectedRisk.severity}
              </StatusPill>
            </DrawerSection>

            <DrawerSection label="Entidad">
              <p className="break-all font-mono text-sm text-[var(--gold)]">{selectedRisk.component}</p>
            </DrawerSection>

            {selectedRisk.filePath && (
              <DrawerSection label="Archivo">
                <p className="break-all font-mono text-xs text-[var(--foreground)]">{selectedRisk.filePath}</p>
              </DrawerSection>
            )}

            <DrawerSection label="Descripción">
              <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                {selectedRisk.description || 'Hallazgo detectado por el analizador estático.'}
              </p>
            </DrawerSection>

            {selectedRisk.metrics?.details?.affected_nodes?.length > 0 && (
              <DrawerSection label="Nodos implicados">
                <div className="space-y-1.5">
                  {selectedRisk.metrics.details.affected_nodes.map((node: string) => (
                    <div
                      key={node}
                      className="rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 font-mono text-xs text-[var(--foreground)]"
                    >
                      {node}
                    </div>
                  ))}
                </div>
              </DrawerSection>
            )}

            <DrawerSection label="Recomendación del analizador">
              {selectedRisk.recommendation ? (
                <div className="space-y-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs leading-relaxed text-[var(--foreground)]">
                  {String(selectedRisk.recommendation)
                    .split('\n')
                    .filter(Boolean)
                    .map((line: string, index: number) => (
                      <p key={index}>{line}</p>
                    ))}
                </div>
              ) : (
                <p className="text-sm text-[var(--muted-foreground)]">
                  El analizador no ha generado una recomendación para este hallazgo.
                </p>
              )}
            </DrawerSection>

            <div className="flex gap-2 border-t border-[var(--border)] pt-2">
              <button
                type="button"
                onClick={() => handleMarkReviewed(selectedRisk)}
                className="flex-1 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
              >
                Marcar como revisado
              </button>
              <button
                type="button"
                onClick={() => setSelectedRisk(null)}
                className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
              >
                Cerrar
              </button>
            </div>
            <p className="text-[10px] leading-relaxed text-[var(--muted-foreground)]">
              El estado de revisión se guarda solo en esta sesión del navegador. No modifica el código ni crea tareas.
            </p>
          </div>
        )}
      </Drawer2026>
    </div>
  );
}
