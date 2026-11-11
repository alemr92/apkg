import { useState, useMemo } from 'react';
import { Treemap, ResponsiveContainer } from 'recharts';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { EmptyState, PageHeader, PremiumCard, SectionHeader, StatusPill } from '@/components/premium';
import { Check, Layers, X } from 'lucide-react';

interface ArchitectureViewProps {
  model: AnalysisModel;
}

const TABS = [
  { id: 'layers', label: 'Capas' },
  { id: 'modules', label: 'Módulos' },
  { id: 'dependencies', label: 'Dependencias' },
  { id: 'hotspots', label: 'Hotspots' },
] as const;

const LAYER_META: Record<string, { label: string; description: string; color: string }> = {
  controllers: {
    label: 'Presentación',
    description: 'Controladores y puntos de entrada HTTP',
    color: 'var(--sky)',
  },
  services: {
    label: 'Aplicación',
    description: 'Servicios y casos de uso',
    color: 'var(--gold)',
  },
  dtos: {
    label: 'Dominio',
    description: 'DTOs, modelos y contratos',
    color: 'var(--teal)',
  },
  repositories: {
    label: 'Infraestructura',
    description: 'Repositorios y acceso a datos',
    color: 'var(--rose)',
  },
};

const DIMENSION_LABELS: Record<string, string> = {
  maintainability: 'Mantenibilidad',
  modularity: 'Modularidad',
  cohesion: 'Cohesión',
  complexity: 'Complejidad',
  layering: 'Capas',
  coupling: 'Acoplamiento',
};

const ENTITY_TYPE_LABELS: Record<string, string> = {
  controllers: 'Controladores',
  services: 'Servicios',
  repositories: 'Repositorios',
  dtos: 'DTOs',
  configs: 'Configuración',
  mappers: 'Mappers',
  restcontroller: 'Controlador',
  service: 'Servicio',
  repository: 'Repositorio',
  class: 'Clase',
  entity: 'Entidad',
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

const MODULE_COLORS: Record<string, string> = {
  Presentación: 'var(--sky)',
  Aplicación: 'var(--gold)',
  Dominio: 'var(--teal)',
  Infraestructura: 'var(--rose)',
};

function TreemapCell(props: any) {
  const { x, y, width, height, name, size, payload } = props;
  const displayName = name || payload?.name || '';
  const displaySize = size ?? payload?.size ?? 0;
  const color = payload?.color || MODULE_COLORS[displayName] || 'var(--gold)';
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} fill={color} stroke="var(--surface)" strokeWidth={2} rx={6} />
      {width > 60 && height > 34 && (
        <>
          <text x={x + width / 2} y={y + height / 2 - 3} textAnchor="middle" fill="#07110f" fontSize={11} fontWeight={700}>
            {displayName}
          </text>
          <text x={x + width / 2} y={y + height / 2 + 12} textAnchor="middle" fill="rgba(7,17,15,0.72)" fontSize={9}>
            {displaySize} {displaySize === 1 ? 'entidad' : 'entidades'}
          </text>
        </>
      )}
    </g>
  );
}

export function ArchitectureView({ model }: ArchitectureViewProps) {
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]['id']>('layers');
  const [showViolations, setShowViolations] = useState(false);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);

  const archAnalysis = (model as any)?.architecture_analysis;
  const graph = archAnalysis?.graph;
  const projectName =
    (model as any)?.metadata?.project_name || (model as any)?.project_name || 'Proyecto';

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
          label: DIMENSION_LABELS[key] || key,
          score,
          pass: score >= 70,
        };
      })
      .sort((a, b) => a.score - b.score);
  }, [archAnalysis]);

  const layerViolations = useMemo(() => {
    const smells = (model as any)?.smell_analysis?.smells;
    if (!Array.isArray(smells)) return [];
    return smells
      .filter((smell: any) => smell.type === 'layer_violation')
      .map((smell: any, index: number) => {
        const details = smell.metrics?.details || {};
        return {
          id: index,
          entity: smell.entity || 'Entidad desconocida',
          description: smell.description || 'Violación de capas detectada',
          severity: smell.severity || 'critical',
          fromLayer: details.source_layer || '',
          toLayer: details.target_layer || '',
          expected: details.expected_intermediate || '',
        };
      });
  }, [model]);

  const modules = useMemo(() => {
    const entities = (model as any)?.entities || {};
    const keys = ['controllers', 'services', 'dtos', 'repositories'];
    return keys
      .map((key) => {
        const items = entities[key] || [];
        return {
          key,
          name: LAYER_META[key]?.label || key,
          color: LAYER_META[key]?.color || 'var(--gold)',
          size: items.length,
          items,
        };
      })
      .filter((module) => module.size > 0);
  }, [model]);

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
        name: hotspot.name || 'Entidad',
        type: hotspot.type || 'class',
        inDegree: hotspot.in_degree ?? 0,
        outDegree: hotspot.out_degree ?? 0,
        centrality: Number(hotspot.degree_centrality ?? 0),
        score: Number(hotspot.score ?? 0),
      }))
      .sort((a, b) => b.score - a.score);
  }, [graph]);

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
          eyebrow="Arquitectura"
          title="Arquitectura del sistema"
          description="La arquitectura aparecerá aquí después del primer análisis del proyecto."
        />
        <EmptyState
          title="Sin datos de arquitectura"
          description="Ejecuta un análisis para descubrir capas, dependencias y hotspots reales del repositorio."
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
                <span className="text-sm font-semibold text-[var(--foreground)]">{meta.label}</span>
                <span className="text-xs text-[var(--faint-foreground)]">{meta.description}</span>
                <span className="ml-auto text-xs tabular-nums text-[var(--muted-foreground)]">
                  {items.length} {items.length === 1 ? 'entidad' : 'entidades'}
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
                  <span className="text-xs text-[var(--muted-foreground)]">Sin entidades en esta capa.</span>
                )}
              </div>
            </PremiumCard>
          );
        })}
      </div>

      <div className="col-span-12 space-y-4 lg:col-span-4">
        <PremiumCard className="p-5">
          <SectionHeader title="Puntuación por dimensión" description="Escala 0–100; por debajo de 70 requiere atención." />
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
              <p className="text-xs text-[var(--muted-foreground)]">Sin reglas de capas definidas.</p>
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
              <h3 className="text-sm font-semibold text-[var(--foreground)]">Violaciones de capas</h3>
              <p className="mt-0.5 text-xs text-[var(--muted-foreground)]">
                {layerViolations.length} saltos de capa detectados
              </p>
            </div>
            <StatusPill tone={layerViolations.length > 0 ? 'coral' : 'emerald'}>
              {layerViolations.length > 0 ? 'Revisar' : 'Correcto'}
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
                        {violation.expected ? ` · esperado: ${violation.expected}` : ''}
                      </p>
                    )}
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-xs text-[var(--muted-foreground)]">
                  No se han detectado violaciones de capas.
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
      <EmptyState title="Sin datos de módulos" description="No hay entidades clasificadas por capa en este snapshot." />
    ) : (
      <div className="grid grid-cols-12 gap-4">
        <PremiumCard className="col-span-12 p-5 lg:col-span-8">
          <SectionHeader title="Composición por capa" description="Tamaño proporcional al número real de entidades." />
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
                  {module.size} {module.size === 1 ? 'entidad' : 'entidades'}
                </p>
              </div>
            </PremiumCard>
          ))}
        </div>
      </div>
    );

  const renderDependencies = () =>
    dependencyMatrix.length === 0 ? (
      <EmptyState title="Sin datos de dependencias" description="No hay relaciones entre capas en este snapshot." />
    ) : (
      <PremiumCard className="p-5">
        <SectionHeader
          title="Matriz de dependencias"
          description="Relaciones reales entre capas, derivadas de las dependencias de cada entidad."
        />
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-xs" style={{ borderCollapse: 'separate', borderSpacing: '4px' }}>
            <thead>
              <tr>
                <th className="p-1.5 text-left font-semibold text-[var(--muted-foreground)]">Origen \ Destino</th>
                {dependencyMatrix.map((column) => (
                  <th key={column} className="p-1.5 text-center font-semibold text-[var(--muted-foreground)]">
                    {LAYER_META[column]?.label || column}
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
                      {LAYER_META[row]?.label || row}
                    </td>
                    {dependencyMatrix.map((column) => {
                      const status = rowDeps[column];
                      if (!status) {
                        return (
                          <td key={column} className="p-1.5 text-center">
                            <div
                              className="mx-auto h-7 w-7 rounded-md border border-[var(--border)] bg-[var(--surface-muted)]"
                              title={`${row} no depende de ${column}`}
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
                            title={`${row} → ${column}: ${status === 'emerald' ? 'correcto' : status === 'amber' ? 'misma capa' : 'violación'}`}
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
            { label: 'Dependencia correcta', color: 'var(--emerald)' },
            { label: 'Dependencia interna', color: 'var(--gold)' },
            { label: 'Violación de capas', color: 'var(--coral)' },
            { label: 'Sin dependencia', color: 'var(--surface-muted)' },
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
          title="Hotspots del grafo"
          description="Entidades con mayor centralidad y conectividad real en el grafo de dependencias."
        />
      </div>
      {hotspots.length === 0 ? (
        <div className="px-5 pb-5">
          <EmptyState title="Sin hotspots" description="El grafo de dependencias no contiene entidades destacadas." />
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-xs">
            <thead>
              <tr className="border-b border-[var(--border)]">
                {['Entidad', 'Tipo', 'Entrada', 'Salida', 'Centralidad', 'Puntuación'].map((label) => (
                  <th
                    key={label}
                    className="px-4 py-2.5 text-left text-[11px] font-semibold text-[var(--muted-foreground)]"
                  >
                    {label}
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
                    {ENTITY_TYPE_LABELS[hotspot.type] || hotspot.type}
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
        eyebrow="Arquitectura"
        title="Arquitectura del sistema"
        description="Capas, dependencias y puntos de concentración detectados de forma determinista en el repositorio."
        meta={
          <>
            <span className="text-xs text-[var(--muted-foreground)]">{projectName}</span>
            <span className="text-xs text-[var(--faint-foreground)]">
              {graph?.num_nodes ?? 0} nodos · {graph?.num_edges ?? 0} aristas · {graph?.num_cycles ?? 0} ciclos
            </span>
          </>
        }
        actions={<StatusPill tone="teal">Análisis determinista</StatusPill>}
      />

      <div
        className="flex w-fit max-w-full flex-wrap gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-muted)] p-1"
        role="tablist"
        aria-label="Vistas de arquitectura"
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
            {tab.label}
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
