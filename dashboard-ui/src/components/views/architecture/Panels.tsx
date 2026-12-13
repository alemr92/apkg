/**
 * Tab panels for ArchitectureView (FE-05 split).
 *
 * Presentational extracts of the four inline renderers (layers,
 * modules, dependency matrix, hotspots). Data derivation and tab
 * state stay in ArchitectureView; these receive computed props.
 */
import { Treemap, ResponsiveContainer } from 'recharts';
import { PremiumCard, SectionHeader, StatusPill, EmptyState } from '@/components/premium';
import { Check, X } from 'lucide-react';
import { ENTITY_TYPE_KEYS, LAYER_META, TreemapCell, layerColor } from './config';

type Translator = ReturnType<typeof import('@/hooks/useTranslation').useTranslation>['t'];

export interface LayerRuleRow {
  id: number;
  label: string;
  score: number;
  pass: boolean;
}

export interface LayerViolationRow {
  id: number;
  entity: string;
  description: string;
  fromLayer?: string;
  toLayer?: string;
  expected?: string;
}

export interface ModuleRow {
  key: string;
  name: string;
  color: string;
  size: number;
}

export interface HotspotRow {
  name: string;
  type: string;
  inDegree: number;
  outDegree: number;
  centrality: number;
  score: number;
}

interface LayersPanelProps {
  t: Translator;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  layers: Record<string, any[]>;
  layerRules: LayerRuleRow[];
  layerViolations: LayerViolationRow[];
  showViolations: boolean;
  onToggleViolations: () => void;
  onSelectEntity: (item: unknown) => void;
  onViolationClick: (entity: string) => void;
}

export function LayersPanel({
  t,
  layers,
  layerRules,
  layerViolations,
  showViolations,
  onToggleViolations,
  onSelectEntity,
  onViolationClick,
}: LayersPanelProps) {
  return (
    <div className="grid grid-cols-12 gap-4">
      <div className="col-span-12 space-y-4 lg:col-span-8">
        {(['controllers', 'services', 'dtos', 'repositories'] as const).map((key) => {
          const meta = LAYER_META[key];
          const items = layers[key];
          return (
            <PremiumCard key={key} className="p-5">
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full" style={{ background: meta.color }} aria-hidden="true" />
                <span className="text-sm font-semibold text-[var(--foreground)]">
                  {t.get(meta.labelKey)}
                </span>
                <span className="text-xs text-[var(--faint-foreground)]">
                  {t.get(meta.descriptionKey)}
                </span>
                <span className="ml-auto text-xs tabular-nums text-[var(--muted-foreground)]">
                  {items.length}{' '}
                  {t.get(
                    items.length === 1
                      ? 'architectureView.entitiesOne'
                      : 'architectureView.entitiesMany',
                  )}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {items.length > 0 ? (
                  items.map((item: any, index: number) => (
                    <button
                      key={`${item.name}-${index}`}
                      type="button"
                      onClick={() => onSelectEntity(item)}
                      className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] px-2 py-1 font-mono text-xs text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)] hover:bg-[var(--surface-elevated)]"
                    >
                      {item.name}
                    </button>
                  ))
                ) : (
                  <span className="text-xs text-[var(--muted-foreground)]">
                    {t.get('architectureView.noEntities')}
                  </span>
                )}
              </div>
            </PremiumCard>
          );
        })}
      </div>

      <div className="col-span-12 space-y-4 lg:col-span-4">
        <PremiumCard className="p-5">
          <SectionHeader
            title={t.get('architectureView.dimensionsTitle')}
            description={t.get('architectureView.dimensionsDesc')}
          />
          <div className="mt-4 space-y-3">
            {layerRules.length > 0 ? (
              layerRules.map((rule) => (
                <div key={rule.id} className="flex items-center gap-3">
                  <span
                    className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full"
                    style={{
                      color: rule.pass ? 'var(--emerald)' : 'var(--coral)',
                      background: `color-mix(in oklch, ${rule.pass ? 'var(--emerald)' : 'var(--coral)'} 12%, transparent)`,
                    }}
                  >
                    {rule.pass ? <Check size={12} aria-hidden="true" /> : <X size={12} aria-hidden="true" />}
                  </span>
                  <span className="min-w-0 flex-1 truncate text-xs text-[var(--foreground)]">{rule.label}</span>
                  <span className="text-xs font-semibold tabular-nums" style={{ color: layerColor(rule.score) }}>
                    {rule.score}
                  </span>
                </div>
              ))
            ) : (
              <p className="text-xs text-[var(--muted-foreground)]">
                {t.get('architectureView.noDimensions')}
              </p>
            )}
          </div>
        </PremiumCard>

        <PremiumCard className="p-5">
          <button
            type="button"
            onClick={onToggleViolations}
            className="flex w-full items-center justify-between gap-3 text-left"
            aria-expanded={showViolations}
          >
            <div>
              <h3 className="text-sm font-semibold text-[var(--foreground)]">
                {t.get('architectureView.violationsTitle')}
              </h3>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {t.replace(t.get('architectureView.violationsCount'), {
                  count: layerViolations.length,
                })}
              </p>
            </div>
            <StatusPill tone={layerViolations.length > 0 ? 'coral' : 'emerald'}>
              {t.get(
                layerViolations.length > 0
                  ? 'architectureView.review'
                  : 'architectureView.ok',
              )}
            </StatusPill>
          </button>
          {showViolations && (
            <div className="mt-3 max-h-[320px] space-y-2 overflow-y-auto pr-1">
              {layerViolations.length > 0 ? (
                layerViolations.map((violation) => (
                  <div
                    key={violation.id}
                    className="rounded-lg border border-[var(--border)] bg-[var(--surface-muted)] p-3 text-xs"
                  >
                    <button
                      type="button"
                      onClick={() => onViolationClick(violation.entity)}
                      className="block max-w-full truncate text-left font-mono font-semibold text-[var(--coral)] hover:underline"
                    >
                      {violation.entity}
                    </button>
                    <p className="mt-1 text-[var(--muted-foreground)]">{violation.description}</p>
                    {(violation.fromLayer || violation.toLayer) && (
                      <p className="mt-1 font-mono text-[10px] text-[var(--faint-foreground)]">
                        {violation.fromLayer || '—'} → {violation.toLayer || '—'}
                        {violation.expected
                          ? t.replace(t.get('architectureView.expected'), {
                              layer: violation.expected,
                            })
                          : ''}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-xs text-[var(--muted-foreground)]">
                  {t.get('architectureView.noViolations')}
                </p>
              )}
            </div>
          )}
        </PremiumCard>
      </div>
    </div>
  );
}

interface ModulesPanelProps {
  t: Translator;
  modules: ModuleRow[];
}

export function ModulesPanel({ t, modules }: ModulesPanelProps) {
  if (modules.length === 0) {
    return (
      <EmptyState
        title={t.get('architectureView.modulesEmptyTitle')}
        description={t.get('architectureView.modulesEmptyDesc')}
      />
    );
  }
  return (
    <div className="grid grid-cols-12 gap-4">
      <PremiumCard className="col-span-12 p-5 lg:col-span-8">
        <SectionHeader
          title={t.get('architectureView.compositionTitle')}
          description={t.get('architectureView.compositionDesc')}
        />
        <div className="mt-3">
          <ResponsiveContainer width="100%" height={380}>
            <Treemap
              data={modules.map((module) => ({ name: module.name, size: module.size, color: module.color }))}
              dataKey="size"
              aspectRatio={4 / 3}
              stroke="var(--surface)"
              content={<TreemapCell />}
              isAnimationActive={false}
            />
          </ResponsiveContainer>
        </div>
      </PremiumCard>
      <div className="col-span-12 space-y-2 lg:col-span-4">
        {modules.map((module) => (
          <PremiumCard key={module.key} className="flex items-center gap-3 p-3" flat>
            <span className="h-3 w-3 flex-shrink-0 rounded-sm" style={{ background: module.color }} aria-hidden="true" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold text-[var(--foreground)]">{module.name}</p>
              <p className="text-[10px] text-[var(--muted-foreground)]">
                {module.size}{' '}
                {t.get(
                  module.size === 1
                    ? 'architectureView.entitiesOne'
                    : 'architectureView.entitiesMany',
                )}
              </p>
            </div>
          </PremiumCard>
        ))}
      </div>
    </div>
  );
}

interface DependenciesPanelProps {
  t: Translator;
  dependencyMatrix: string[];
  dependencies: Record<string, Record<string, string>>;
}

export function DependenciesPanel({ t, dependencyMatrix, dependencies }: DependenciesPanelProps) {
  if (dependencyMatrix.length === 0) {
    return (
      <EmptyState
        title={t.get('architectureView.depsEmptyTitle')}
        description={t.get('architectureView.depsEmptyDesc')}
      />
    );
  }
  const layerLabel = (key: string) => (LAYER_META[key] ? t.get(LAYER_META[key].labelKey) : key);
  return (
    <PremiumCard className="p-5">
      <SectionHeader
        title={t.get('architectureView.matrixTitle')}
        description={t.get('architectureView.matrixDesc')}
      />
      <div className="mt-4 overflow-x-auto">
        <table className="w-full text-xs" style={{ borderCollapse: 'separate', borderSpacing: '4px' }}>
          <thead>
            <tr>
              <th className="p-1.5 text-left font-semibold text-[var(--muted-foreground)]">
                {t.get('architectureView.originDest')}
              </th>
              {dependencyMatrix.map((column) => (
                <th key={column} className="p-1.5 text-center font-semibold text-[var(--muted-foreground)]">
                  {layerLabel(column)}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dependencyMatrix.map((row) => {
              const rowDeps = dependencies[row] || {};
              return (
                <tr key={row}>
                  <td className="p-1.5 font-medium text-[var(--foreground)]">{layerLabel(row)}</td>
                  {dependencyMatrix.map((column) => {
                    const status = rowDeps[column];
                    if (!status) {
                      return (
                        <td key={column} className="p-1.5 text-center">
                          <div
                            className="mx-auto h-7 w-7 rounded-md border border-[var(--border)] bg-[var(--surface-muted)]"
                            title={t.replace(t.get('architectureView.noDependency'), {
                              row: layerLabel(row),
                              column: layerLabel(column),
                            })}
                          />
                        </td>
                      );
                    }
                    const color =
                      status === 'emerald' ? 'var(--emerald)' : status === 'amber' ? 'var(--gold)' : 'var(--coral)';
                    return (
                      <td key={column} className="p-1.5 text-center">
                        <div
                          className="mx-auto h-7 w-7 rounded-md"
                          style={{ background: color }}
                          title={t.replace(t.get('architectureView.dependencyStatus'), {
                            row: layerLabel(row),
                            column: layerLabel(column),
                            status: t.get(
                              status === 'emerald'
                                ? 'architectureView.statusOk'
                                : status === 'amber'
                                  ? 'architectureView.statusInternal'
                                  : 'architectureView.statusViolation',
                            ),
                          })}
                        />
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-4 flex flex-wrap gap-3">
        {[
          { label: t.get('architectureView.legendOk'), color: 'var(--emerald)' },
          { label: t.get('architectureView.legendInternal'), color: 'var(--gold)' },
          { label: t.get('architectureView.legendViolation'), color: 'var(--coral)' },
          { label: t.get('architectureView.legendNone'), color: 'var(--surface-muted)' },
        ].map((legend) => (
          <div key={legend.label} className="flex items-center gap-1.5">
            <span className="h-3.5 w-3.5 rounded" style={{ background: legend.color }} aria-hidden="true" />
            <span className="text-[10px] text-[var(--muted-foreground)]">{legend.label}</span>
          </div>
        ))}
      </div>
    </PremiumCard>
  );
}

interface HotspotsPanelProps {
  t: Translator;
  hotspots: HotspotRow[];
  onSelectEntity: (name: string) => void;
}

export function HotspotsPanel({ t, hotspots, onSelectEntity }: HotspotsPanelProps) {
  return (
    <PremiumCard className="overflow-hidden">
      <div className="p-5 pb-3">
        <SectionHeader
          title={t.get('architectureView.hotspotsTitle')}
          description={t.get('architectureView.hotspotsDesc')}
        />
      </div>
      {hotspots.length === 0 ? (
        <div className="px-5 pb-5">
          <EmptyState
            title={t.get('architectureView.hotspotsEmptyTitle')}
            description={t.get('architectureView.hotspotsEmptyDesc')}
          />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['entity', 'type', 'in', 'out', 'centrality', 'score'].map((column) => (
                  <th
                    key={column}
                    className="px-4 py-2.5 text-left text-[11px] font-semibold text-[var(--muted-foreground)]"
                  >
                    {t.get(`architectureView.columns.${column}`)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {hotspots.map((hotspot) => (
                <tr key={hotspot.name} className="border-b border-[var(--border)] last:border-0">
                  <td className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => onSelectEntity(hotspot.name)}
                      className="font-mono font-semibold text-[var(--foreground)] hover:underline"
                    >
                      {hotspot.name}
                    </button>
                  </td>
                  <td className="px-4 py-2.5 text-[var(--muted-foreground)]">
                    {ENTITY_TYPE_KEYS[hotspot.type]
                      ? t.get(ENTITY_TYPE_KEYS[hotspot.type])
                      : hotspot.type}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">{hotspot.inDegree}</td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">{hotspot.outDegree}</td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--muted-foreground)]">
                    {(hotspot.centrality * 100).toFixed(1)}%
                  </td>
                  <td className="px-4 py-2.5 tabular-nums font-semibold text-[var(--foreground)]">
                    {hotspot.score.toFixed(3)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PremiumCard>
  );
}
