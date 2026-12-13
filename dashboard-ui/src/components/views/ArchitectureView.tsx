import { useState, useMemo } from 'react';
import type { AnalysisModel, ArchitectureAnalysis, Entity, GraphHotspot } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { EmptyState, PageHeader, StatusPill } from '@/components/premium';
import { Layers } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';
import { ARCH_TABS, DIMENSION_KEYS, LAYER_META, round, type ArchTabId } from './architecture/config';
import { DependenciesPanel, HotspotsPanel, LayersPanel, ModulesPanel } from './architecture/Panels';

interface ArchitectureViewProps {
  model: AnalysisModel;
}

export function ArchitectureView({ model }: ArchitectureViewProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<ArchTabId>('layers');
  const [showViolations, setShowViolations] = useState(false);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);

  const archAnalysis = model?.architecture_analysis;
  const graph = archAnalysis?.graph as ArchitectureAnalysis['graph'] | undefined;
  const projectName =
    model?.metadata?.project_name ||
    model?.project_name ||
    t.get('architectureView.title');

  const layers = useMemo(() => {
    const entities = model?.entities || {};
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
        const score = round(
          typeof value === 'number' ? value : (value as { score?: unknown } | null)?.score,
        );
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
    const smells = model?.smell_analysis?.smells;
    if (!Array.isArray(smells)) return [];
    type RawSmell = {
      type?: string;
      entity?: string;
      description?: string;
      severity?: string;
      metrics?: { details?: Record<string, string> };
    };
    return (smells as RawSmell[])
      .filter((smell) => smell.type === 'layer_violation')
      .map((smell, index: number) => {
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
    const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
    const keys = ['controllers', 'services', 'dtos', 'repositories'] as const;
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
    const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
    const keys = ['controllers', 'services', 'repositories', 'dtos'] as const;
    return keys.filter((key) => (entities[key]?.length ?? 0) > 0);
  }, [model]);

  const classToLayerMap = useMemo(() => {
    const map: Record<string, string> = {};
    const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
    for (const key of ['controllers', 'services', 'repositories', 'dtos'] as const) {
      const items = entities[key] || [];
      items.forEach((item: Entity) => {
        if (item.name) map[item.name] = key;
      });
    }
    return map;
  }, [model]);

  const dependencies = useMemo(() => {
    const deps: Record<string, Record<string, string>> = {};
    const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
    const keys = ['controllers', 'services', 'repositories', 'dtos'] as const;

    keys.forEach((row) => {
      deps[row] = {};
      keys.forEach((col) => {
        deps[row]![col] = '';
      });
    });

    for (const key of keys) {
      const items = entities[key] || [];
      items.forEach((item: Entity) => {
        const fieldTypes = Array.isArray(item.fields)
          ? item.fields.map((field) => field?.type).filter((t): t is string => Boolean(t))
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
      .map((hotspot: GraphHotspot) => ({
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
    const found = allEntities.find((item) => item.name?.toLowerCase() === className.toLowerCase());
    if (found) {
      setSelectedComponent(found);
    } else {
      setSelectedComponent({ name: className, stereotype: 'unknown', methods: [] });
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
                nodes: Number(graph?.num_nodes ?? 0) || 0,
                edges: Number(graph?.num_edges ?? 0) || 0,
                cycles: Number(graph?.num_cycles ?? 0) || 0,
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
        {ARCH_TABS.map((tab) => (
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

      {activeTab === 'layers' && (
        <LayersPanel
          t={t}
          layers={layers}
          layerRules={layerRules}
          layerViolations={layerViolations}
          showViolations={showViolations}
          onToggleViolations={() => setShowViolations((value) => !value)}
          onSelectEntity={(item) => setSelectedComponent(item as Entity)}
          onViolationClick={handleViolationClick}
        />
      )}
      {activeTab === 'modules' && <ModulesPanel t={t} modules={modules} />}
      {activeTab === 'dependencies' && (
        <DependenciesPanel t={t} dependencyMatrix={dependencyMatrix} dependencies={dependencies} />
      )}
      {activeTab === 'hotspots' && (
        <HotspotsPanel t={t} hotspots={hotspots} onSelectEntity={handleViolationClick} />
      )}
    </div>
  );
}
