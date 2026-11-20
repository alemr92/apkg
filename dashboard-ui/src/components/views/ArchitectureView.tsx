import { useState, useMemo } from 'react';
import { Treemap, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { EmptyState, PageHeader, PremiumCard, SectionHeader, StatusPill } from '@/components/premium';
import { Check, Layers, X } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

interface ArchitectureViewProps {
  model: AnalysisModel;
}

const TABS = [
  { id: 'layers', labelKey: 'architectureView.tabs.layers' },
  { id: 'modules', labelKey: 'architectureView.tabs.modules' },
  { id: 'dependencies', labelKey: 'architectureView.tabs.dependencies' },
  { id: 'hotspots', labelKey: 'architectureView.tabs.hotspots' },
] as const;

const LAYER_META: Record<string, { labelKey: string; descriptionKey: string; color: string }> = {
  controllers: {
    labelKey: 'architectureView.layerMeta.controllers.label',
    descriptionKey: 'architectureView.layerMeta.controllers.description',
    color: 'var(--sky)',
  },
  services: {
    labelKey: 'architectureView.layerMeta.services.label',
    descriptionKey: 'architectureView.layerMeta.services.description',
    color: 'var(--gold)',
  },
  dtos: {
    labelKey: 'architectureView.layerMeta.dtos.label',
    descriptionKey: 'architectureView.layerMeta.dtos.description',
    color: 'var(--teal)',
  },
  repositories: {
    labelKey: 'architectureView.layerMeta.repositories.label',
    descriptionKey: 'architectureView.layerMeta.repositories.description',
    color: 'var(--rose)',
  },
};

const DIMENSION_KEYS: Record<string, string> = {
  maintainability: 'architectureView.dimensions.maintainability',
  modularity: 'architectureView.dimensions.modularity',
  cohesion: 'architectureView.dimensions.cohesion',
  complexity: 'architectureView.dimensions.complexity',
  layering: 'architectureView.dimensions.layering',
  coupling: 'architectureView.dimensions.coupling',
};

const ENTITY_TYPE_KEYS: Record<string, string> = {
  controllers: 'architectureView.types.controllers',
  services: 'architectureView.types.services',
  repositories: 'architectureView.types.repositories',
  dtos: 'architectureView.types.dtos',
  configs: 'architectureView.types.configs',
  mappers: 'architectureView.types.mappers',
  restcontroller: 'architectureView.types.restcontroller',
  service: 'architectureView.types.service',
  repository: 'architectureView.types.repository',
  class: 'architectureView.types.class',
  entity: 'architectureView.types.entity',
};

function round(value: unknown) {
  const numeric = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(numeric) ? Math.round(numeric) : 0;
}

function layerColor(score: number) {
  if (score >= 80) return 'var(--emerald)';
  if (score >= 60) return 'var(--gold)';
  if (score >= 40) return 'var(--coral)';
  return 'var(--rose)';
}

function TreemapCell(props: any) {
  const { t } = useTranslation();
  const { x, y, width, height, name, size, payload } = props;
  const displayName = name || payload?.name || '';
  const displaySize = size ?? payload?.size ?? 0;
  const color = payload?.color || 'var(--gold)';
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} stroke="var(--surface)" strokeWidth={2} rx={6} />
      {width > 60 && height > 34 && (
        <>
          <text x={x + width / 2} y={y + height / 2 - 3} textAnchor="middle" fill="#07110f" fontSize={11} fontWeight={700}>
            {displayName}
          </text>
          <text x={x + width / 2} y={y + height / 2 + 12} textAnchor="middle" fill="rgba(7,17,15,0.72)" fontSize={9}>
            {displaySize} {t.get(displaySize === 1 ? 'architectureView.entitiesOne' : 'architectureView.entitiesMany')}
          </text>
        </>
      )}
    </g>
  );
}

export function ArchitectureView({ model }: ArchitectureViewProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['id']>('layers');
  const [showViolations, setShowViolations] = useState(false);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);

  const archAnalysis = (model as any)?.architecture_analysis;
  const graph = archAnalysis?.graph;
  const projectName =
    (model as any)?.metadata?.project_name ||
    (model as any)?.project_name ||
    t.get('architectureView.title');

  const layers = useMemo(() => {
    const entities = (model as any)?.entities || {};
    return {
      controllers: entities.controllers || [],
      services: entities.services || [],
      dtos: entities.dtos || [],
      repositories: entities.repositories || [],
    };
  }, [model]);

  const layerRules = useMemo(() => {
    const dims = archAnalysis?.score?.dimensions;
    if (!dims) return [];
    return Object.entries(dims)
      .map(([key, value], index) => {
        const score = round(typeof value === 'number' ? value : (value as any)?.score);
        return {
          id: index,
          key,
          label: DIMENSION_KEYS[key] ? t.get(DIMENSION_KEYS[key]) : key,
          score,
          pass: score >= 70,
        };
      })
      .sort((a, b) => a.score - b.score);
  }, [archAnalysis, t]);

  const layerViolations = useMemo(() => {
    const smells = (model as any)?.smell_analysis?.smells;
    if (!Array.isArray(smells)) return [];
    return smells
      .filter((smell: any) => smell.type === 'layer_violation')
      .map((smell: any, index: number) => {
        const details = smell.metrics?.details || {};
        return {
          id: index,
          entity: smell.entity || t.get('architectureView.unknownEntity'),
          description: smell.description || t.get('architectureView.layerViolationFallback'),
          severity: smell.severity || 'critical',
          fromLayer: details.source_layer || '',
          toLayer: details.target_layer || '',
          expected: details.expected_intermediate || '',
        };
      });
  }, [model, t]);

  const modules = useMemo(() => {
    const entities = (model as any)?.entities || {};
    const keys = ['controllers', 'services', 'dtos', 'repositories'];
    return keys
      .map((key) => {
        const items = entities[key] || [];
        return {
          key,
          name: LAYER_META[key] ? t.get(LAYER_META[key].labelKey) : key,
          color: LAYER_META[key]?.color || 'var(--gold)',
          size: items.length,
          items,
        };
      })
      .filter((module) => module.size > 0);
  }, [model, t]);

  const dependencyMatrix = useMemo(() => {
    const entities = (model as any)?.entities || {};
    const keys = ['controllers', 'services', 'repositories', 'dtos'];
    return keys.filter((key) => (entities as any)[key]?.length > 0);
  }, [model]);

  const classToLayerMap = useMemo(() => {
    const map: Record<string, string> = {};
    const entities = (model as any)?.entities || {};
    for (const key of ['controllers', 'services', 'repositories', 'dtos']) {
      const items = (entities as any)[key] || [];
      items.forEach((item: any) => {
        if (item.name) map[item.name] = key;
      });
    }
    return map;
  }, [model]);

  const dependencies = useMemo(() => {
    const deps: Record<string, Record<string, string>> = {};
    const entities = (model as any)?.entities || {};
    const keys = ['controllers', 'services', 'repositories', 'dtos'];

    keys.forEach((row) => {
      deps[row] = {};
      keys.forEach((col) => {
        deps[row]![col] = '';
      });
    });

    for (const key of keys) {
      const items = (entities as any)[key] || [];
      items.forEach((item: any) => {
        const fieldTypes = Array.isArray(item.fields)
          ? item.fields.map((field: any) => field?.type).filter(Boolean)
          : [];
        const itemDeps = [...(item.dependencies || []), ...fieldTypes];
        itemDeps.forEach((dep: string) => {
          const depName = dep.split('.').pop() || dep;
          const targetLayer = classToLayerMap[depName] || classToLayerMap[dep];
          if (!targetLayer) return;
          let status = 'emerald';
          if (key === 'repositories' && (targetLayer === 'controllers' || targetLayer === 'services')) {
            status = 'coral';
          } else if (key === 'services' && targetLayer === 'controllers') {
            status = 'coral';
          } else if (
            key === 'dtos' &&
            (targetLayer === 'controllers' || targetLayer === 'services' || targetLayer === 'repositories')
          ) {
            status = 'coral';
          } else if (key === targetLayer) {
            status = 'amber';
          }
          if (!deps[key]) deps[key] = {};
          deps[key]![targetLayer] = status;
        });
      });
    }
    return deps;
  }, [model, classToLayerMap]);

  const hotspots = useMemo(() => {
    const list = graph?.hotspots;
    if (!Array.isArray(list)) return [];
    return list
      .map((hotspot: any) => ({
        name: hotspot.name || t.get('architectureView.defaultEntity'),
        type: hotspot.type || 'class',
        inDegree: hotspot.in_degree ?? 0,
        outDegree: hotspot.out_degree ?? 0,
        centrality: Number(hotspot.degree_centrality ?? 0),
        score: Number(hotspot.score ?? 0),
      }))
      .sort((a, b) => b.score - a.score);
  }, [graph, t]);

  const handleViolationClick = (entity: string) => {
    const className = entity.split('.')[0]?.split('/').pop() || entity;
    const allEntities = [
      ...layers.controllers,
      ...layers.services,
      ...layers.repositories,
      ...layers.dtos,
    ];
    const found = allEntities.find((item: any) => item.name?.toLowerCase() === className.toLowerCase());
    if (found) {
      setSelectedComponent(found);
    } else {
      setSelectedComponent({ name: className, stereotype: 'unknown', methods: [] } as any);
    }
  };

  const hasEntities = Object.values(layers).some((list) => list.length > 0);

  if (!archAnalysis && !hasEntities) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow={t.get('architectureView.eyebrow')}
          title={t.get('architectureView.title')}
          description={t.get('architectureView.emptyHeaderDesc')}
        />
        <EmptyState
          title={t.get('architectureView.emptyTitle')}
          description={t.get('architectureView.emptyDesc')}
          icon={<Layers size={20} aria-hidden="true" />}
        />
      </div>
    );
  }

  const renderLayers = () => (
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
                      onClick={() => setSelectedComponent(item)}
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
            onClick={() => setShowViolations((value) => !value)}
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
                      onClick={() => handleViolationClick(violation.entity)}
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

  const renderModules = () =>
    modules.length === 0 ? (
      <EmptyState
        title={t.get('architectureView.modulesEmptyTitle')}
        description={t.get('architectureView.modulesEmptyDesc')}
      />
    ) : (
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

  const renderDependencies = () =>
    dependencyMatrix.length === 0 ? (
      <EmptyState
        title={t.get('architectureView.depsEmptyTitle')}
        description={t.get('architectureView.depsEmptyDesc')}
      />
    ) : (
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
                    {LAYER_META[column] ? t.get(LAYER_META[column].labelKey) : column}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dependencyMatrix.map((row) => {
                const rowDeps = dependencies[row] || {};
                return (
                  <tr key={row}>
                    <td className="p-1.5 font-medium text-[var(--foreground)]">
                      {LAYER_META[row] ? t.get(LAYER_META[row].labelKey) : row}
                    </td>
                    {dependencyMatrix.map((column) => {
                      const status = rowDeps[column];
                      if (!status) {
                        return (
                          <td key={column} className="p-1.5 text-center">
                            <div
                              className="mx-auto h-7 w-7 rounded-md border border-[var(--border)] bg-[var(--surface-muted)]"
                              title={t.replace(t.get('architectureView.noDependency'), {
                                row: LAYER_META[row] ? t.get(LAYER_META[row].labelKey) : row,
                                column: LAYER_META[column]
                                  ? t.get(LAYER_META[column].labelKey)
                                  : column,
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
                              row: LAYER_META[row] ? t.get(LAYER_META[row].labelKey) : row,
                              column: LAYER_META[column]
                                ? t.get(LAYER_META[column].labelKey)
                                : column,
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

  const renderHotspots = () => (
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
                      onClick={() => handleViolationClick(hotspot.name)}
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

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('architectureView.eyebrow')}
        title={t.get('architectureView.title')}
        description={t.get('architectureView.description')}
        meta={
          <>
            <span className="text-xs text-[var(--muted-foreground)]">{projectName}</span>
            <span className="text-xs text-[var(--faint-foreground)]">
              {t.replace(t.get('architectureView.meta'), {
                nodes: graph?.num_nodes ?? 0,
                edges: graph?.num_edges ?? 0,
                cycles: graph?.num_cycles ?? 0,
              })}
            </span>
          </>
        }
        actions={<StatusPill tone="teal">{t.get('architectureView.deterministic')}</StatusPill>}
      />

      <div
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1"
        role="tablist"
        aria-label={t.get('architectureView.tabsAria')}
      >
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            className="rounded-lg px-4 py-2 text-xs font-semibold transition-colors"
            style={{
              background: activeTab === tab.id ? 'var(--surface)' : 'transparent',
              color: activeTab === tab.id ? 'var(--foreground)' : 'var(--muted-foreground)',
              boxShadow: activeTab === tab.id ? 'var(--shadow-card)' : 'none',
            }}
          >
            {t.get(tab.labelKey)}
          </button>
        ))}
      </div>

      {activeTab === 'layers' && renderLayers()}
      {activeTab === 'modules' && renderModules()}
      {activeTab === 'dependencies' && renderDependencies()}
      {activeTab === 'hotspots' && renderHotspots()}
    </div>
  );
}
