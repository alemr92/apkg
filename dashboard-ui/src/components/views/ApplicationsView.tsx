import { useMemo, useState } from 'react';
import { AppWindow, ChevronDown, ChevronUp, Cpu, Database, Network, ShieldAlert } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { EmptyState, PageHeader, PremiumCard, StatusPill } from '@/components/premium';

interface ApplicationsViewProps {
  model: AnalysisModel;
}

const MODULE_TYPES = [
  { id: 'controllers', name: 'Controladores', tech: 'Capa de API', color: 'var(--sky)', icon: AppWindow },
  { id: 'services', name: 'Servicios', tech: 'Lógica de negocio', color: 'var(--gold)', icon: Cpu },
  { id: 'repositories', name: 'Repositorios', tech: 'Acceso a datos', color: 'var(--teal)', icon: Database },
  { id: 'dtos', name: 'DTOs', tech: 'Transferencia de datos', color: 'var(--rose)', icon: Network },
] as const;

export function ApplicationsView({ model }: ApplicationsViewProps) {
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);

  const smellsByEntity = useMemo(() => {
    const map = new Map<string, number>();
    const smells = (model as any)?.smell_analysis?.smells;
    if (!Array.isArray(smells)) return map;
    for (const smell of smells) {
      const name = String(smell.entity || '').split('.')[0];
      if (name) map.set(name, (map.get(name) || 0) + 1);
    }
    return map;
  }, [model]);

  const modules = useMemo(() => {
    const entities = (model as any)?.entities || {};
    return MODULE_TYPES.filter((module) => (entities as any)[module.id]?.length > 0).map((module) => {
      const items = (entities as any)[module.id] || [];
      const endpoints =
        module.id === 'controllers'
          ? items.flatMap((entity: any) => entity.endpoints || [])
          : [];
      const findings = items.reduce(
        (total: number, entity: any) => total + (smellsByEntity.get(entity.name) || 0),
        0,
      );
      return {
        ...module,
        items,
        endpoints,
        findings,
        classes: items.map((entity: any) => entity.name),
      };
    });
  }, [model, smellsByEntity]);

  const totalClasses = modules.reduce((total, module) => total + module.items.length, 0);
  const totalEndpoints = modules.reduce((total, module) => total + module.endpoints.length, 0);
  const totalFindings = modules.reduce((total, module) => total + module.findings, 0);

  const handleClassClick = (className: string) => {
    const entities = (model as any)?.entities || {};
    const found = [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ].find((entity: any) => entity.name === className);
    if (found) setSelectedComponent(found);
  };

  if (modules.length === 0) {
    return (
      <div className="space-y-6">
        <PageHeader eyebrow="Arquitectura" title="Aplicaciones y subsistemas" description="Módulos detectados en el proyecto." />
        <EmptyState title="Sin capas" description="No se han detectado capas de aplicación en este snapshot." icon={<AppWindow size={20} aria-hidden="true" />} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Arquitectura"
        title="Aplicaciones y subsistemas"
        description="Composición del proyecto por capas: entidades reales, endpoints expuestos y hallazgos asociados."
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: 'Capas', value: modules.length, color: 'var(--gold)' },
          { label: 'Clases', value: totalClasses, color: 'var(--sky)' },
          { label: 'Endpoints', value: totalEndpoints, color: 'var(--teal)' },
          { label: 'Hallazgos', value: totalFindings, color: totalFindings > 0 ? 'var(--coral)' : 'var(--emerald)' },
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
                    <Icon size={17} aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-[var(--foreground)]">{module.name}</h3>
                    <p className="text-xs text-[var(--muted-foreground)]">
                      {module.tech} · {module.items.length} {module.items.length === 1 ? 'entidad' : 'entidades'}
                    </p>
                  </div>
                </div>
                <div className="flex flex-shrink-0 items-center gap-3">
                  {module.endpoints.length > 0 && (
                    <span className="hidden text-xs text-[var(--muted-foreground)] sm:inline">
                      {module.endpoints.length} endpoints
                    </span>
                  )}
                  {module.findings > 0 ? (
                    <StatusPill tone="coral">{module.findings} hallazgos</StatusPill>
                  ) : (
                    <StatusPill tone="emerald">Sin hallazgos</StatusPill>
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
                      Clases analizadas ({module.classes.length})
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
                      <p className="mb-2 text-xs font-semibold text-[var(--muted-foreground)]">Endpoints expuestos</p>
                      <div className="flex flex-wrap gap-1.5">
                        {module.endpoints.map((endpoint: any, index: number) => {
                          const method = (endpoint.method || endpoint.httpMethod || 'GET').toUpperCase();
                          return (
                            <span
                              key={`${method}-${endpoint.path || index}`}
                              className="rounded border border-[var(--border)] bg-[var(--surface)] px-2 py-1 font-mono text-[10px] text-[var(--muted-foreground)]"
                            >
                              <strong className="text-[var(--teal)]">{method}</strong> {endpoint.path || endpoint.route || '/'}
                            </span>
                          );
                        })}
                      </div>
                    </div>
                  )}

                  {module.findings > 0 && (
                    <div className="flex items-center gap-2 text-xs text-[var(--coral)]">
                      <ShieldAlert size={14} aria-hidden="true" />
                      {module.findings} hallazgos estáticos afectan a entidades de este módulo.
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
