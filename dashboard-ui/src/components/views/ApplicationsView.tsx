import { useMemo, useState } from 'react';
import { AppWindow, ChevronDown, ChevronUp, Cpu, Database, Download, Network, ShieldAlert } from 'lucide-react';
import type { AnalysisModel, Entity } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { buildMarkdown } from '@/lib/reportExporter';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';
import { useTranslation } from '@/hooks/useTranslation';

interface ApplicationsViewProps {
  model: AnalysisModel;
}

const MODULE_TYPES = [
  { id: 'controllers', color: 'var(--sky)', icon: AppWindow },
  { id: 'services', color: 'var(--gold)', icon: Cpu },
  { id: 'repositories', color: 'var(--teal)', icon: Database },
  { id: 'dtos', color: 'var(--rose)', icon: Network },
] as const;

export function ApplicationsView({ model }: ApplicationsViewProps) {
  const { t } = useTranslation();
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);

  const smellsByEntity = useMemo(() => {
    const map = new Map<string, number>();
    const smells = model?.smell_analysis?.smells as
      | Array<{ entity?: string }>
      | undefined;
    if (!Array.isArray(smells)) return map;
    for (const smell of smells) {
      const name = String(smell.entity || '').split('.')[0];
      if (name) map.set(name, (map.get(name) || 0) + 1);
    }
    return map;
  }, [model]);

  const modules = useMemo(() => {
    const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
    return MODULE_TYPES.filter((module) => (entities[module.id]?.length ?? 0) > 0).map((module) => {
      const items: Entity[] = entities[module.id] || [];
      const endpoints =
        module.id === 'controllers'
          ? items.flatMap((entity) => entity.endpoints || [])
          : [];
      const findings = items.reduce(
        (total: number, entity: Entity) => total + (smellsByEntity.get(entity.name) || 0),
        0,
      );
      return {
        ...module,
        items,
        endpoints,
        findings,
        classes: items.map((entity: Entity) => entity.name),
      };
    });
  }, [model, smellsByEntity]);

  const totalClasses = modules.reduce((total, module) => total + module.items.length, 0);
  const totalEndpoints = modules.reduce((total, module) => total + module.endpoints.length, 0);
  const totalFindings = modules.reduce((total, module) => total + module.findings, 0);

  const handleClassClick = (className: string) => {
    const entities = model?.entities || { controllers: [], services: [], repositories: [], dtos: [] };
    const found = [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ].find((entity: Entity) => entity.name === className);
    if (found) setSelectedComponent(found);
  };

  if (modules.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader
          eyebrow={t.get('applicationsView.eyebrow')}
          title={t.get('applicationsView.title')}
          description={t.get('applicationsView.subtitle')}
        />
        <EmptyState
          title={t.get('applicationsView.emptyTitle')}
          description={t.get('applicationsView.emptyDescription')}
          icon={<AppWindow size={20} aria-hidden="true" />}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow={t.get('applicationsView.eyebrow')}
        title={t.get('applicationsView.title')}
        description={t.get('applicationsView.subtitle')}
        actions={
          <button
            type="button"
            onClick={() => {
              const name = model?.project_name || model?.metadata?.project_name || 'apkg-application';
              const md = buildMarkdown(model, name);
              const blob = new Blob([md], { type: 'text/markdown' });
              const url = URL.createObjectURL(blob);
              const a = document.createElement('a');
              a.href = url;
              a.download = `${name}-dossier.md`;
              a.click();
              URL.revokeObjectURL(url);
            }}
            className="btn-secondary px-3 py-1.5 text-xs"
          >
            <Download size={16} aria-hidden="true" />
            {t.get('applicationsView.dossierMd')}
          </button>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: t.get('applicationsView.stats.layers'), value: modules.length, color: 'var(--gold)' },
          { label: t.get('applicationsView.stats.classes'), value: totalClasses, color: 'var(--sky)' },
          { label: t.get('applicationsView.stats.endpoints'), value: totalEndpoints, color: 'var(--teal)' },
          {
            label: t.get('applicationsView.stats.findings'),
            value: totalFindings,
            color: totalFindings > 0 ? 'var(--coral)' : 'var(--emerald)',
          },
        ].map((stat) => (
          <PremiumCard key={stat.label} className="p-4">
            <p className="text-xs text-[var(--muted-foreground)]">{stat.label}</p>
            <p className="mt-1 text-2xl font-semibold tabular-nums" style={{ color: stat.color }}>
              {stat.value}
            </p>
          </PremiumCard>
        ))}
      </div>

      <div className="space-y-3">
        {modules.map((module) => {
          const isExpanded = expandedModule === module.id;
          const Icon = module.icon;
          const moduleName = t.get(`applicationsView.modules.${module.id}.name`);
          const moduleTech = t.get(`applicationsView.modules.${module.id}.tech`);
          return (
            <PremiumCard key={module.id} className="overflow-hidden p-0">
              <button
                type="button"
                onClick={() => setExpandedModule(isExpanded ? null : module.id)}
                className="flex w-full items-center justify-between gap-4 p-5 text-left transition-colors hover:bg-[var(--surface-muted)]"
                aria-expanded={isExpanded}
              >
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg"
                    style={{ background: `color-mix(in oklch, ${module.color} 12%, transparent)`, color: module.color }}
                  >
                    <Icon size={20} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">{moduleName}</h3>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {moduleTech} Â· {module.items.length}{' '}
                      {module.items.length === 1
                        ? t.get('applicationsView.entitySingular')
                        : t.get('applicationsView.entityPlural')}
                    </p>
                  </div>
                </div>
                <div className="flex flex-shrink-0 items-center gap-3">
                  {module.endpoints.length > 0 && (
                    <span className="hidden text-xs text-[var(--muted-foreground)] sm:inline">
                      {t.replace(t.get('applicationsView.endpointsCount'), {
                        count: module.endpoints.length,
                      })}
                    </span>
                  )}
                  {module.findings > 0 ? (
                    <StatusPill tone="coral">
                      {t.replace(
                        t.get(
                          module.findings === 1
                            ? 'applicationsView.findingsCountSingular'
                            : 'applicationsView.findingsCount',
                        ),
                        { count: module.findings },
                      )}
                    </StatusPill>
                  ) : (
                    <StatusPill tone="emerald">{t.get('applicationsView.noFindings')}</StatusPill>
                  )}
                  {isExpanded ? (
                    <ChevronUp size={16} className="text-[var(--muted-foreground)]" aria-hidden="true" />
                  ) : (
                    <ChevronDown size={16} className="text-[var(--muted-foreground)]" aria-hidden="true" />
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="space-y-4 border-t border-[var(--border)] bg-[var(--surface-muted)] p-5">
                  <div>
                    <p className="mb-2 text-xs font-semibold text-[var(--muted-foreground)]">
                      {t.replace(t.get('applicationsView.analyzedClasses'), {
                        count: module.classes.length,
                      })}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {module.classes.map((className: string) => (
                        <button
                          key={className}
                          type="button"
                          onClick={() => handleClassClick(className)}
                          className="rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-[11px] text-[var(--foreground)] transition-colors hover:border-[var(--border-strong)]"
                        >
                          {className}
                        </button>
                      ))}
                    </div>
                  </div>

                  {module.id === 'controllers' && module.endpoints.length > 0 && (
                    <div>
                      <p className="mb-2 text-xs font-semibold text-[var(--muted-foreground)]">
                        {t.get('applicationsView.exposedEndpoints')}
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {module.endpoints.map((endpoint: { method?: string; httpMethod?: string; path?: string; route?: string }, index: number) => {
                          const method = (endpoint.method || endpoint.httpMethod || 'GET').toUpperCase();
                          return (
                            <span
                              key={`${method}-${endpoint.path || index}`}
                              className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] text-[var(--muted-foreground)]"
                            >
                              <strong className="text-[var(--teal)]">{method}</strong>{' '}
                              {endpoint.path || endpoint.route || '/'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {module.findings > 0 && (
                    <div className="flex items-center gap-2 text-xs text-[var(--coral)]">
                      <ShieldAlert size={16} aria-hidden="true" />
                      {t.replace(t.get('applicationsView.findingsAffect'), {
                        count: module.findings,
                      })}
                    </div>
                  )}
                </div>
              )}
            </PremiumCard>
          );
        })}
      </div>
    </div>
  );
}
