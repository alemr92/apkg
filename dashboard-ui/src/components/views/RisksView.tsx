import { useMemo, useState } from 'react';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Search, ShieldAlert } from 'lucide-react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { Drawer2026, DrawerSection } from '../ui/Drawer2026.tsx';
import { usePagination } from '@/hooks/usePagination';
import { Pagination } from '@/components/ui/Pagination';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { FindingProvenance } from '@/components/shared/FindingProvenance';
import { useTranslation } from '@/hooks/useTranslation';
import { useViewFilters } from '@/hooks/useViewFilters';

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

const SMELL_KEYS: Record<string, string> = {
  layer_violation: 'risksView.smells.layer_violation',
  fat_controller: 'risksView.smells.fat_controller',
  god_class: 'risksView.smells.god_class',
  low_cohesion: 'risksView.smells.low_cohesion',
  cyclic_dependency: 'risksView.smells.cyclic_dependency',
  circular_dependency: 'risksView.smells.circular_dependency',
  long_method: 'risksView.smells.long_method',
  high_coupling: 'risksView.smells.high_coupling',
  code_duplication: 'risksView.smells.code_duplication',
  excessive_dependencies: 'risksView.smells.excessive_dependencies',
  security_vulnerability: 'risksView.smells.security_vulnerability',
};

const SEVERITY_KEYS = ['critical', 'high', 'medium', 'low', 'info'];

export function RisksView({ model }: RisksViewProps) {
  const { t } = useTranslation();
  const { state: viewState, setState: setViewFilters } = useViewFilters();
  const search = viewState.q;
  const severityFilter = viewState.severity || 'all';
  const setSearch = (value: string) => setViewFilters({ q: value });
  const setSeverityFilter = (value: string | ((previous: string) => string)) => {
    const next = typeof value === 'function' ? value(severityFilter) : value;
    setViewFilters({ severity: next === 'all' ? '' : next });
  };
  const [onlySolid, setOnlySolid] = useState(false);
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
      const entity = String(smell.entity || t.get('risksView.unknownEntity'));
      return {
        id: `${type}-${entity}-${index}`,
        type,
        typeLabel: SMELL_KEYS[type] ? t.get(SMELL_KEYS[type]) : type,
        severity: String(smell.severity || 'info').toLowerCase(),
        component: entity,
        description: (smell.description || '')
          .replace(/\b1 problemas detectados\b/g, '1 problema detectado')
          .replace(/\b1 problemas\b/g, '1 problema'),
        recommendation: smell.recommendation || '',
        metrics: smell.metrics || null,
        solidPrinciple: (smell.metrics?.solid_principle as string | undefined) || null,
        filePath: smell.file_path || null,
      };
    });
  }, [model, t]);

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
      const matchesSolid = !onlySolid || Boolean(risk.solidPrinciple);
      return matchesSearch && matchesSeverity && matchesSolid;
    });
  }, [risks, search, severityFilter, onlySolid]);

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

  const duplicationAnalysis = (model as any)?.duplication_analysis as
    | { duplication_pct?: number; total_lines?: number; blocks?: any[] }
    | null
    | undefined;
  const deadCodeAnalysis = (model as any)?.dead_code_analysis as
    | { findings?: any[]; count?: number }
    | null
    | undefined;
  const duplicationBlocks = Array.isArray(duplicationAnalysis?.blocks)
    ? duplicationAnalysis?.blocks ?? []
    : [];
  const deadCodeFindings = Array.isArray(deadCodeAnalysis?.findings)
    ? deadCodeAnalysis?.findings ?? []
    : [];

  const donutData = SEVERITY_KEYS.filter((key) => counts[key] > 0).map((key) => ({
    key,
    name: t.get(`risksView.severities.${key}`),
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
        eyebrow={t.get('risksView.eyebrow')}
        title={t.get('risksView.title')}
        description={t.get('risksView.description')}
        meta={
          <span className="text-xs text-[var(--muted-foreground)]">
            {t.replace(t.get('risksView.meta'), {
              findings: risks.length,
              entities: affectedEntities,
            })}
          </span>
        }
        actions={
          <StatusPill tone="coral">
            {t.replace(t.get('risksView.criticalPill'), { count: counts.critical || 0 })}
          </StatusPill>
        }
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: t.get('risksView.stats.total'), value: risks.length, color: 'var(--foreground)' },
          { label: t.get('risksView.stats.critical'), value: counts.critical || 0, color: 'var(--coral)' },
          { label: t.get('risksView.stats.medium'), value: counts.medium || 0, color: 'var(--sky)' },
          { label: t.get('risksView.stats.affected'), value: affectedEntities, color: 'var(--gold)' },
        ].map((stat) => (
          <PremiumCard key={stat.label} className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: stat.color }}>
              {stat.value}
            </p>
          </PremiumCard>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" data-testid="quality-signals">
        <PremiumCard className="p-5">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            {t.get('risksView.quality.duplicationTitle')}
          </h3>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            {t.get('risksView.quality.duplicationDesc')}
          </p>
          {duplicationAnalysis === null || duplicationAnalysis === undefined ? (
            <p className="mt-3 text-xs text-[var(--muted-foreground)]">
              {t.get('risksView.quality.duplicationUnavailable')}
            </p>
          ) : (
            <>
              <div className="mt-3 flex flex-wrap items-baseline gap-3">
                <span className="text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                  {Number(duplicationAnalysis.duplication_pct || 0).toFixed(2)}%
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">
                  {t.get('risksView.quality.duplicationPct')}
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">
                  {t.replace(t.get('risksView.quality.duplicationBlocks'), {
                    count: duplicationBlocks.length,
                  })}
                </span>
              </div>
              {duplicationBlocks.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                  {t.get('risksView.quality.duplicationEmpty')}
                </p>
              ) : (
                <ul className="mt-3 space-y-1.5">
                  {duplicationBlocks.slice(0, 3).map((block, index) => (
                    <li
                      key={`${block.file_a}-${block.start_line_a}-${index}`}
                      className="rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 font-mono text-[10px] text-[var(--foreground)]"
                    >
                      {t.replace(t.get('risksView.quality.blockLocation'), {
                        a: block.file_a || t.get('risksView.quality.noFile'),
                        la: block.start_line_a ?? '?',
                        b: block.file_b || t.get('risksView.quality.noFile'),
                        lb: block.start_line_b ?? '?',
                      })}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </PremiumCard>

        <PremiumCard className="p-5">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            {t.get('risksView.quality.deadCodeTitle')}
          </h3>
          <p className="mt-1 text-xs text-[var(--muted-foreground)]">
            {t.get('risksView.quality.deadCodeDesc')}
          </p>
          {deadCodeAnalysis === null || deadCodeAnalysis === undefined ? (
            <p className="mt-3 text-xs text-[var(--muted-foreground)]">
              {t.get('risksView.quality.deadCodeUnavailable')}
            </p>
          ) : (
            <>
              <div className="mt-3 flex items-baseline gap-2">
                <span className="text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                  {deadCodeFindings.length}
                </span>
                <span className="text-xs text-[var(--muted-foreground)]">
                  {t.get('risksView.quality.deadCodeCount')}
                </span>
              </div>
              {deadCodeFindings.length === 0 ? (
                <p className="mt-3 text-xs text-[var(--muted-foreground)]">
                  {t.get('risksView.quality.deadCodeEmpty')}
                </p>
              ) : (
                <ul className="mt-3 space-y-1.5">
                  {deadCodeFindings.slice(0, 5).map((finding, index) => (
                    <li
                      key={`${finding.symbol}-${index}`}
                      className="flex items-center justify-between gap-2 rounded border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1"
                    >
                      <span className="truncate font-mono text-[11px] text-[var(--foreground)]">
                        {finding.symbol}
                      </span>
                      <span className="shrink-0 font-mono text-[10px] text-[var(--muted-foreground)]">
                        {finding.file ? `${finding.file}${finding.line ? `:${finding.line}` : ''}` : '—'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </PremiumCard>
      </div>

      <div className="grid grid-cols-12 gap-4">
        <PremiumCard className="col-span-12 p-5 lg:col-span-4">
          <h3 className="text-sm font-semibold text-[var(--foreground)]">
            {t.get('risksView.distributionTitle')}
          </h3>
          {donutData.length === 0 ? (
            <p className="mt-4 text-xs text-[var(--muted-foreground)]">
              {t.get('risksView.distributionEmpty')}
            </p>
          ) : (
            <>
              <div className="mx-auto mt-2 max-w-[220px]">
                <ResponsiveContainer width="100%" height={170}>
                  <PieChart accessibilityLayer>
                    <Pie
                      data={donutData}
                      innerRadius={44}
                      outerRadius={70}
                      paddingAngle={2}
                      dataKey="value"
                      stroke="none"
                      isAnimationActive={false}
                      onClick={(entry: any) => {
                        if (entry?.key) {
                          setSeverityFilter((prev) => (prev === entry.key ? 'all' : entry.key));
                        }
                      }}
                    >
                      {donutData.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} className="cursor-pointer" />
                      ))}
                    </Pie>
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 flex flex-wrap justify-center gap-1.5">
                {donutData.map((entry) => {
                  const active = severityFilter === entry.key;
                  return (
                    <button
                      key={entry.key}
                      type="button"
                      aria-pressed={active}
                      onClick={() =>
                        setSeverityFilter((prev) => (prev === entry.key ? 'all' : entry.key))
                      }
                      className="flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] transition-colors"
                      style={{
                        borderColor: active ? entry.color : 'var(--border)',
                        background: active
                          ? `color-mix(in oklch, ${entry.color} 16%, transparent)`
                          : 'var(--surface-muted)',
                        color: 'var(--foreground)',
                      }}
                    >
                      <span className="h-2 w-2 rounded-full" style={{ background: entry.color }} aria-hidden="true" />
                      <span className="text-[var(--muted-foreground)]">
                        {entry.name} <strong className="text-[var(--foreground)]">{entry.value}</strong>
                      </span>
                    </button>
                  );
                })}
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
                aria-label={t.get('risksView.searchAria')}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder={t.get('risksView.searchPlaceholder')}
                className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] py-2 pl-8 pr-3 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
              />
            </div>
            <select
              aria-label={t.get('risksView.filterAria')}
              value={severityFilter}
              onChange={(event) => setSeverityFilter(event.target.value)}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-sm text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
            >
              <option value="all">{t.get('risksView.allSeverities')}</option>
              {SEVERITY_KEYS.map((key) => (
                <option key={key} value={key}>
                  {t.get(`risksView.severities.${key}`)}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setOnlySolid((prev) => !prev)}
              aria-pressed={onlySolid}
              className="rounded-lg border px-3 py-2 text-xs font-semibold transition-colors"
              style={{
                borderColor: onlySolid ? 'var(--gold)' : 'var(--border)',
                background: onlySolid
                  ? 'color-mix(in oklch, var(--gold) 14%, transparent)'
                  : 'var(--surface-muted)',
                color: onlySolid ? 'var(--gold)' : 'var(--foreground)',
              }}
            >
              SOLID
            </button>
            <span className="text-xs text-[var(--muted-foreground)]">
              {t.replace(t.get('risksView.showing'), {
                filtered: filteredRisks.length,
                total: risks.length,
              })}
            </span>
          </div>

          <div className="mt-4 max-h-[420px] space-y-2 overflow-y-auto pr-1">
            {risks.length === 0 ? (
              <EmptyState
                title={t.get('risksView.emptyTitle')}
                description={t.get('risksView.emptyDesc')}
                icon={<ShieldAlert size={20} aria-hidden="true" />}
              />
            ) : filteredRisks.length === 0 ? (
              <EmptyState
                title={t.get('risksView.noMatchTitle')}
                description={t.get('risksView.noMatchDesc')}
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
                          {t.get(`risksView.severities.${risk.severity}`)}
                        </span>
                        {reviewed && (
                          <span className="inline-flex items-center gap-1 text-[10px] text-[var(--teal)]">
                            <CheckCircle2 size={11} aria-hidden="true" />
                            {t.get('risksView.reviewed')}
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
              label={t.get('risksView.pagination')}
            />
          )}
        </PremiumCard>
      </div>

      <Drawer2026
        open={!!selectedRisk}
        onClose={() => setSelectedRisk(null)}
        title={selectedRisk?.typeLabel || t.get('risksView.drawer.detailTitle')}
        width={520}
      >
        {selectedRisk && (
          <div className="space-y-4">
            <DrawerSection label={t.get('risksView.drawer.severity')}>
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
                {t.get(`risksView.severities.${selectedRisk.severity}`)}
              </StatusPill>
            </DrawerSection>

            {selectedRisk.metrics?.confidence && (
              <DrawerSection label="Confidence / Confianza">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusPill
                    tone={
                      selectedRisk.metrics.confidence === 'high'
                        ? 'emerald'
                        : selectedRisk.metrics.confidence === 'medium'
                          ? 'gold'
                          : 'neutral'
                    }
                  >
                    {String(selectedRisk.metrics.confidence).toUpperCase()}
                  </StatusPill>
                  {selectedRisk.metrics.confidence_reason && (
                    <span className="text-xs text-[var(--muted-foreground)]">
                      {String(selectedRisk.metrics.confidence_reason)}
                    </span>
                  )}
                </div>
              </DrawerSection>
            )}

            <DrawerSection label={t.get('risksView.drawer.entity')}>
              <p className="break-all font-mono text-sm text-[var(--gold)]">{selectedRisk.component}</p>
            </DrawerSection>

            {selectedRisk.filePath && (
              <DrawerSection label={t.get('risksView.drawer.file')}>
                <p className="break-all font-mono text-xs text-[var(--foreground)]">{selectedRisk.filePath}</p>
              </DrawerSection>
            )}

            <DrawerSection label={t.get('topbar.provenanceTitle')}>
              <FindingProvenance
                analyzer={selectedRisk.analyzer || selectedRisk.metrics?.analyzer || 'apkg.smells'}
                version={selectedRisk.metrics?.version || null}
                rule={selectedRisk.rule || selectedRisk.type || null}
                file={selectedRisk.filePath}
                startLine={selectedRisk.source_span?.start_line ?? selectedRisk.line ?? null}
                endLine={selectedRisk.source_span?.end_line ?? null}
              />
            </DrawerSection>

            <DrawerSection label={t.get('risksView.drawer.description')}>
              <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
                {selectedRisk.description || t.get('risksView.drawer.descriptionFallback')}
              </p>
            </DrawerSection>

            {selectedRisk.metrics?.details?.affected_nodes?.length > 0 && (
              <DrawerSection label={t.get('risksView.drawer.nodes')}>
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

            <DrawerSection label={t.get('risksView.drawer.recommendation')}>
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
                  {t.get('risksView.drawer.recommendationFallback')}
                </p>
              )}
            </DrawerSection>

            <div className="flex gap-2 border-t border-[var(--border)] pt-2">
              <button
                type="button"
                onClick={() => handleMarkReviewed(selectedRisk)}
                className="flex-1 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
              >
                {t.get('risksView.drawer.markReviewed')}
              </button>
              <button
                type="button"
                onClick={() => setSelectedRisk(null)}
                className="rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--muted-foreground)] transition-colors hover:text-[var(--foreground)]"
              >
                {t.get('risksView.drawer.close')}
              </button>
            </div>
            <p className="text-[10px] leading-relaxed text-[var(--muted-foreground)]">
              {t.get('risksView.drawer.reviewNote')}
            </p>
          </div>
        )}
      </Drawer2026>
    </div>
  );
}
