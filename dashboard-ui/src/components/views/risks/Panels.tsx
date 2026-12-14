/**
 * Presentational panels for RisksView (FE-05 split).
 *
 * Extracted verbatim: the stat cards, the duplication/dead-code quality
 * signal cards, the severity distribution donut + legend, and the risk
 * detail drawer. Risk derivation, URL filters, pagination and reviewed
 * state stay in RisksView.
 */
import { useState } from 'react';
import { ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { api } from '@/lib/api';
import { Drawer2026, DrawerSection } from '../../ui/Drawer2026.tsx';
import { EmptyState, PremiumCard, StatusPill } from '@/components/premium';
import { FindingProvenance } from '@/components/shared/FindingProvenance';
import { useTranslation } from '@/hooks/useTranslation';
import type { RiskItem } from '../RisksView';

type Translator = ReturnType<typeof useTranslation>['t'];

export const SEVERITY_COLORS: Record<string, string> = {
  critical: 'var(--coral)',
  high: 'var(--gold)',
  medium: 'var(--sky)',
  low: 'var(--teal)',
  info: 'var(--muted-foreground)',
};

export const SEVERITY_KEYS = ['critical', 'high', 'medium', 'low', 'info'];

export interface RiskStat {
  label: string;
  value: number;
  color: string;
}

export function RiskStats({ stats }: { stats: RiskStat[] }) {
  return (
    <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
      {stats.map((stat) => (
        <PremiumCard key={stat.label} className="p-4">
          <p className="text-xs text-[var(--muted-foreground)]">{stat.label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: stat.color }}>
            {stat.value}
          </p>
        </PremiumCard>
      ))}
    </div>
  );
}

export interface DuplicationBlock {
  file_a?: string;
  start_line_a?: number;
  file_b?: string;
  start_line_b?: number;
}

export interface DeadCodeFinding {
  symbol: string;
  file?: string;
  line?: number;
}

interface QualitySignalsProps {
  t: Translator;
  duplicationPct: number | null;
  duplicationBlocks: DuplicationBlock[];
  deadCodeCount: number | null;
  deadCodeFindings: DeadCodeFinding[];
}

export function QualitySignals({
  t,
  duplicationPct,
  duplicationBlocks,
  deadCodeCount,
  deadCodeFindings,
}: QualitySignalsProps) {
  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-2" data-testid="quality-signals">
      <PremiumCard className="p-5">
        <h3 className="text-sm font-semibold text-[var(--foreground)]">
          {t.get('risksView.quality.duplicationTitle')}
        </h3>
        <p className="mt-1 text-xs text-[var(--muted-foreground)]">
          {t.get('risksView.quality.duplicationDesc')}
        </p>
        {duplicationPct === null ? (
          <p className="mt-3 text-xs text-[var(--muted-foreground)]">
            {t.get('risksView.quality.duplicationUnavailable')}
          </p>
        ) : (
          <>
            <div className="mt-3 flex flex-wrap items-baseline gap-3">
              <span className="text-2xl font-semibold tabular-nums text-[var(--foreground)]">
                {duplicationPct.toFixed(2)}%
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
        {deadCodeCount === null ? (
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
  );
}

export interface DonutEntry {
  key: string;
  name: string;
  value: number;
  color: string;
}

interface SeverityDistributionProps {
  t: Translator;
  donutData: DonutEntry[];
  severityFilter: string;
  onToggleSeverity: (key: string) => void;
}

export function SeverityDistribution({
  t,
  donutData,
  severityFilter,
  onToggleSeverity,
}: SeverityDistributionProps) {
  return (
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
                  onClick={(entry: { key?: string } | null) => {
                    if (entry?.key) onToggleSeverity(entry.key);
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
                  onClick={() => onToggleSeverity(entry.key)}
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
  );
}

interface RiskDetailDrawerProps {
  t: Translator;
  risk: RiskItem | null;
  onClose: () => void;
  onMarkReviewed: () => void;
  /** UX27-07: resolved by RisksView (presentational drawer stays query-free). */
  jiraConnected?: boolean;
}

export function RiskDetailDrawer({ t, risk, onClose, onMarkReviewed, jiraConnected = false }: RiskDetailDrawerProps) {
  // "Create task" only appears when Jira is really configured
  // (INT27-04). First click previews (dry-run), second click creates.
  const [taskStage, setTaskStage] = useState<'idle' | 'preview' | 'created' | 'error'>('idle');
  const [taskUrl, setTaskUrl] = useState<string | null>(null);
  const [projectKey, setProjectKey] = useState('');
  const [busy, setBusy] = useState(false);

  const handleCreateTask = async () => {
    if (!risk || busy) return;
    setBusy(true);
    try {
      const summary = `[APKG] ${risk.typeLabel}: ${risk.component}`;
      const description = [
        risk.description,
        risk.filePath ? `Evidencia: ${risk.filePath}` : '',
        risk.recommendation ? `Recomendación: ${risk.recommendation}` : '',
      ]
        .filter(Boolean)
        .join('\n');
      if (taskStage !== 'preview') {
        await api.createJiraIssue({
          project_key: projectKey.trim() || 'APK',
          summary,
          description,
          issue_type: 'Task',
          dry_run: true,
        });
        setTaskStage('preview');
      } else {
        const receipt = await api.createJiraIssue({
          project_key: projectKey.trim() || 'APK',
          summary,
          description,
          issue_type: 'Task',
          dry_run: false,
        });
        setTaskUrl(receipt.url || null);
        setTaskStage('created');
      }
    } catch {
      setTaskStage('error');
    } finally {
      setBusy(false);
    }
  };

  return (
    <Drawer2026
      open={!!risk}
      onClose={onClose}
      title={risk?.typeLabel || t.get('risksView.drawer.detailTitle')}
      width={520}
    >
      {risk && (
        <div className="space-y-4">
          <DrawerSection label={t.get('risksView.drawer.severity')}>
            <StatusPill
              tone={
                risk.severity === 'critical'
                  ? 'coral'
                  : risk.severity === 'high'
                    ? 'gold'
                    : risk.severity === 'medium'
                      ? 'sky'
                      : 'teal'
              }
            >
              {t.get(`risksView.severities.${risk.severity}`)}
            </StatusPill>
          </DrawerSection>

          {risk.metrics?.confidence && (
            <DrawerSection label="Confidence / Confianza">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill
                  tone={
                    risk.metrics.confidence === 'high'
                      ? 'emerald'
                      : risk.metrics.confidence === 'medium'
                        ? 'gold'
                        : 'neutral'
                  }
                >
                  {String(risk.metrics.confidence).toUpperCase()}
                </StatusPill>
                {risk.metrics.confidence_reason && (
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {String(risk.metrics.confidence_reason)}
                  </span>
                )}
              </div>
            </DrawerSection>
          )}

          <DrawerSection label={t.get('risksView.drawer.entity')}>
            <p className="break-all font-mono text-sm text-[var(--gold)]">{risk.component}</p>
          </DrawerSection>

          {risk.filePath && (
            <DrawerSection label={t.get('risksView.drawer.file')}>
              <p className="break-all font-mono text-xs text-[var(--foreground)]">{risk.filePath}</p>
            </DrawerSection>
          )}

          <DrawerSection label={t.get('topbar.provenanceTitle')}>
            <FindingProvenance
              analyzer={risk.metrics?.analyzer || 'apkg.smells'}
              version={risk.metrics?.version || null}
              rule={risk.type || null}
              file={risk.filePath}
              startLine={risk.metrics?.source_span?.start_line ?? null}
              endLine={risk.metrics?.source_span?.end_line ?? null}
            />
          </DrawerSection>

          <DrawerSection label={t.get('risksView.drawer.description')}>
            <p className="text-sm leading-relaxed text-[var(--muted-foreground)]">
              {risk.description || t.get('risksView.drawer.descriptionFallback')}
            </p>
          </DrawerSection>

          {(risk.metrics?.details?.affected_nodes?.length ?? 0) > 0 && (
            <DrawerSection label={t.get('risksView.drawer.nodes')}>
              <div className="space-y-1.5">
                {(risk.metrics?.details?.affected_nodes ?? []).map((node: string) => (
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
            {risk.recommendation ? (
              <div className="space-y-1 rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs leading-relaxed text-[var(--foreground)]">
                {String(risk.recommendation)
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

          {jiraConnected && (
            <DrawerSection label={t.get('risksView.drawer.createTask')}>
              <div className="space-y-2">
                <input
                  type="text"
                  value={projectKey}
                  onChange={(e) => setProjectKey(e.target.value.toUpperCase())}
                  placeholder="APK"
                  aria-label={t.get('risksView.drawer.taskProjectKey')}
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-3 py-2 text-xs text-[var(--foreground)] outline-none focus:border-[var(--border-strong)]"
                />
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleCreateTask}
                  className="w-full rounded-lg border border-[var(--border)] py-2 text-xs font-semibold text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-muted)] disabled:opacity-60"
                >
                  {busy ? t.get('risksView.drawer.creatingTask') : t.get('risksView.drawer.createTask')}
                </button>
                {taskStage === 'preview' && (
                  <p className="text-[11px] text-[var(--muted-foreground)]" role="status">
                    {t.get('risksView.drawer.taskPreview')}
                  </p>
                )}
                {taskStage === 'created' && (
                  <p className="text-[11px] font-semibold text-[var(--emerald)]" role="status">
                    {t.get('risksView.drawer.taskCreated')}
                    {taskUrl ? (
                      <>
                        {' '}
                        <a href={taskUrl} target="_blank" rel="noreferrer" className="underline">
                          {taskUrl}
                        </a>
                      </>
                    ) : null}
                  </p>
                )}
                {taskStage === 'error' && (
                  <p className="text-[11px] font-semibold text-[var(--coral)]" role="alert">
                    {t.get('risksView.drawer.taskError')}
                  </p>
                )}
              </div>
            </DrawerSection>
          )}

          <div className="flex gap-2 border-t border-[var(--border)] pt-2">
            <button
              type="button"
              onClick={onMarkReviewed}
              className="flex-1 rounded-lg bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[#07110f] transition-opacity hover:opacity-90"
            >
              {t.get('risksView.drawer.markReviewed')}
            </button>
            <button
              type="button"
              onClick={onClose}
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
  );
}
