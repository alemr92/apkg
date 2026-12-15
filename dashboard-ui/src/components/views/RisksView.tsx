import { useMemo, useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { AlertCircle, AlertTriangle, CheckCircle2, Info, Search, ShieldAlert } from 'lucide-react';
import { usePagination } from '@/hooks/usePagination';
import { Pagination } from '@/components/ui/Pagination';
import type { AnalysisModel } from '@/types';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';
import { useViewFilters } from '@/hooks/useViewFilters';
import {
  QualitySignals,
  RiskDetailDrawer,
  RiskStats,
  SEVERITY_COLORS,
  SEVERITY_KEYS,
  SeverityDistribution,
} from './risks/Panels';

interface RisksViewProps {
  model: AnalysisModel;
}

export interface RiskMetrics {
  confidence?: string;
  confidence_reason?: string;
  analyzer?: string;
  version?: string;
  solid_principle?: string;
  source_span?: { start_line?: number; end_line?: number };
  details?: { affected_nodes?: string[] };
  [key: string]: unknown;
}

export interface RiskItem {
  id: string;
  type: string;
  typeLabel: string;
  severity: string;
  component: string;
  description: string;
  recommendation: string;
  metrics: RiskMetrics | null;
  solidPrinciple: string | null;
  filePath: string | null;
}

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

export function RisksView({ model }: RisksViewProps) {
  const { t } = useTranslation();
  // UX27-07: Jira availability gates the "create task" action. Isolated
  // renders without a QueryClient simply hide it (no dead button).
  const { data: integrationsData } = useQuery({
    queryKey: ['integrations'],
    queryFn: () => api.getIntegrations(),
    staleTime: 15_000,
    retry: false,
  });
  const jiraConnected = (integrationsData?.integrations || []).some(
    (item) => item.name?.toLowerCase() === 'jira' && item.connected,
  );
  const { state: viewState, setState: setViewFilters } = useViewFilters();
  const search = viewState.q;
  // UX27-06 extension: per-list density persisted in the URL (same
  // contract as Services/Classes); comfortable is the stored default.
  const density = viewState.density === 'compact' ? 'compact' : 'comfortable';
  const setDensity = (next: 'comfortable' | 'compact') =>
    setViewFilters({ density: next === 'comfortable' ? '' : next });
  const severityFilter = viewState.severity || 'all';
  const setSearch = (value: string) => setViewFilters({ q: value });
  const setSeverityFilter = (value: string | ((previous: string) => string)) => {
    const next = typeof value === 'function' ? value(severityFilter) : value;
    setViewFilters({ severity: next === 'all' ? '' : next });
  };
  const [onlySolid, setOnlySolid] = useState(false);
  const [selectedRisk, setSelectedRisk] = useState<RiskItem | null>(null);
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
  const risks = useMemo((): RiskItem[] => {
    const smells = model?.smell_analysis?.smells as
      | Array<{
          type?: string;
          entity?: string;
          severity?: string;
          description?: string;
          recommendation?: string;
          metrics?: RiskMetrics | null;
          file_path?: string;
        }>
      | undefined;
    if (!Array.isArray(smells)) return [];
    return smells.map((smell, index: number) => {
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

  const duplicationAnalysis = model?.duplication_analysis as
    | { duplication_pct?: number; total_lines?: number; blocks?: Array<Record<string, unknown>> }
    | null
    | undefined;
  const deadCodeAnalysis = model?.dead_code_analysis as
    | { findings?: Array<{ symbol?: string; file?: string; line?: number }>; count?: number }
    | null
    | undefined;
  const duplicationBlocks = Array.isArray(duplicationAnalysis?.blocks)
    ? duplicationAnalysis?.blocks ?? []
    : [];
  const deadCodeFindings = Array.isArray(deadCodeAnalysis?.findings)
    ? (deadCodeAnalysis?.findings ?? []).map((finding) => ({
        symbol: finding.symbol || '',
        file: finding.file,
        line: finding.line,
      }))
    : [];

  const donutData = SEVERITY_KEYS.filter((key) => counts[key] > 0).map((key) => ({
    key,
    name: t.get(`risksView.severities.${key}`),
    value: counts[key] || 0,
    color: SEVERITY_COLORS[key],
  }));

  const handleMarkReviewed = (risk: RiskItem) => {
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

      <RiskStats
        stats={[
          { label: t.get('risksView.stats.total'), value: risks.length, color: 'var(--foreground)' },
          { label: t.get('risksView.stats.critical'), value: counts.critical || 0, color: 'var(--coral)' },
          { label: t.get('risksView.stats.medium'), value: counts.medium || 0, color: 'var(--sky)' },
          { label: t.get('risksView.stats.affected'), value: affectedEntities, color: 'var(--gold)' },
        ]}
      />

      <QualitySignals
        t={t}
        duplicationPct={
          duplicationAnalysis === null || duplicationAnalysis === undefined
            ? null
            : Number(duplicationAnalysis.duplication_pct || 0)
        }
        duplicationBlocks={duplicationBlocks}
        deadCodeCount={
          deadCodeAnalysis === null || deadCodeAnalysis === undefined ? null : deadCodeFindings.length
        }
        deadCodeFindings={deadCodeFindings}
      />

      <div className="grid grid-cols-12 gap-4">
        <SeverityDistribution
          t={t}
          donutData={donutData}
          severityFilter={severityFilter}
          onToggleSeverity={(key) =>
            setSeverityFilter((prev) => (prev === key ? 'all' : key))
          }
        />

        <PremiumCard className="col-span-12 p-5 lg:col-span-8">
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative min-w-[200px] flex-1">
              <Search
                aria-hidden="true"
                size={16}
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
            <button
              type="button"
              onClick={() => setDensity(density === 'comfortable' ? 'compact' : 'comfortable')}
              aria-pressed={density === 'compact'}
              className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs font-semibold text-[var(--foreground)]"
            >
              {density === 'compact'
                ? t.get('dataTable.densityCompact')
                : t.get('dataTable.densityComfortable')}
            </button>
            <span className="text-xs text-[var(--muted-foreground)]">
              {t.replace(t.get('risksView.showing'), {
                filtered: filteredRisks.length,
                total: risks.length,
              })}
            </span>
          </div>

          <div className={`mt-4 max-h-[420px] overflow-y-auto pr-1 ${density === 'compact' ? 'space-y-1' : 'space-y-2'}`}>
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
                    className={`flex w-full items-start gap-3 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] text-left transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--gold)] ${density === 'compact' ? 'p-2' : 'p-3'}`}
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
                            <CheckCircle2 size={16} aria-hidden="true" />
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
                      size={16}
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

      <RiskDetailDrawer
        t={t}
        risk={selectedRisk}
        onClose={() => setSelectedRisk(null)}
        jiraConnected={jiraConnected}
        onMarkReviewed={() => {
          if (selectedRisk) handleMarkReviewed(selectedRisk);
        }}
      />
    </div>
  );
}
