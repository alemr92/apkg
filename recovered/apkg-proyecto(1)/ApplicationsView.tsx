import { useState, useMemo } from 'react';
import { AppWindow, CheckCircle2, ShieldAlert, Cpu, Database, Network, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { useTranslation } from '@/hooks/useTranslation';

interface ApplicationsViewProps {
  model: AnalysisModel;
}

const MODULE_TYPES = [
  { id: 'controllers', name: 'Controllers', tech: 'API Layer', icon: 'AppWindow' },
  { id: 'services', name: 'Services', tech: 'Business Logic', icon: 'Cpu' },
  { id: 'repositories', name: 'Repositories', tech: 'Data Access', icon: 'Database' },
  { id: 'dtos', name: 'DTOs', tech: 'Data Transfer', icon: 'Network' },
];

export function ApplicationsView({ model }: ApplicationsViewProps) {
  const { t } = useTranslation();
  const [expandedModule, setExpandedModule] = useState<string | null>(null);
  const setSelectedComponent = useDashboardStore((s) => s.setSelectedComponent);

  const modules = useMemo(() => {
    const entities = model?.entities || {};
    const dims = model?.architecture_analysis?.score?.dimensions || {};
    return MODULE_TYPES
      .filter(mt => (entities as any)[mt.id]?.length > 0)
      .map(mt => {
        const items = (entities as any)[mt.id] || [];
        
        let score = 80;
        if (mt.id === 'controllers') {
          score = Math.round(typeof dims.coupling === 'number' ? dims.coupling : (dims.coupling as any)?.score || 85);
        } else if (mt.id === 'services') {
          score = Math.round(typeof dims.complexity === 'number' ? dims.complexity : (dims.complexity as any)?.score || 78);
        } else if (mt.id === 'repositories') {
          score = Math.round(typeof dims.maintainability === 'number' ? dims.maintainability : (dims.maintainability as any)?.score || 82);
        } else {
          score = Math.round(model?.architecture_analysis?.score?.overall || 80);
        }

        if (items.length > 0) {
          const classAvg = items.reduce((sum: number, item: any) => {
            const itemComplexity = item.complexity || 0;
            const itemCoupling = item.coupling || 0;
            const itemScore = Math.max(40, 100 - (itemComplexity * 2) - (itemCoupling * 1.5));
            return sum + itemScore;
          }, 0) / items.length;
          score = Math.round((score + classAvg) / 2);
        }

        return {
          id: mt.id,
          name: mt.name,
          description: `${items.length} ${mt.name.toLowerCase()} in this project.`,
          tech: mt.tech,
          score,
          componentsCount: items.length,
          status: score >= 80 ? 'healthy' as const : score >= 65 ? 'warning' as const : 'error' as const,
          endpoints: (mt.id === 'controllers'
            ? items.flatMap((e: any) => e.endpoints || [])
            : []) as { method: 'GET' | 'POST' | 'PUT' | 'DELETE'; path: string }[],
          classes: items.map((e: any) => e.name),
        };
      });
  }, [model]);

  const totalEndpoints = modules.reduce((s, m) => s + m.endpoints.length, 0);

  const avgModuleScore = useMemo(() => {
    if (modules.length === 0) return 0;
    return Math.round(modules.reduce((sum, m) => sum + m.score, 0) / modules.length);
  }, [modules]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'healthy':
        return <CheckCircle2 className="h-4 w-4 text-[var(--emerald)]" />;
      case 'warning':
        return <ShieldAlert className="h-4 w-4 text-[var(--amber)]" />;
      default:
        return <ShieldAlert className="h-4 w-4 text-[var(--coral)]" />;
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 85) return 'var(--emerald)';
    if (score >= 75) return 'var(--amber)';
    return 'var(--coral)';
  };

  const handleClassClick = (className: string) => {
    const entities = model?.entities || {};
    const found = [
      ...(entities.controllers || []),
      ...(entities.services || []),
      ...(entities.repositories || []),
      ...(entities.dtos || []),
    ].find((e: any) => e.name === className);

    if (found) {
      setSelectedComponent(found);
    } else {
      setSelectedComponent({ name: className, stereotype: 'service', package: 'com.example', file_path: `${className}.java`, methods: [] } as any);
    }
  };

  if (modules.length === 0) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: 'var(--foreground)' }}>
              <AppWindow className="h-6 w-6 text-[var(--violet)]" />
              <span>{t.get('applicationsView.title', 'Applications & Subsystems')}</span>
            </h2>
            <p className="mt-1 text-sm" style={{ color: 'var(--muted-foreground)' }}>
              {t.get('applicationsView.subtitle', 'Overview of the micro-applications, modules, tech stacks, and exposed REST APIs inside this project.')}
            </p>
          </div>
        </div>
        <div className="rounded-xl p-12 text-center"
          style={{ background: 'var(--surface)', border: '1px solid var(--border)', color: 'var(--muted-foreground)' }}
        >
          <p>{t.get('applicationsView.emptyState', 'No application modules detected.')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2.5" style={{ color: 'var(--foreground)' }}>
            <AppWindow className="h-6 w-6 text-[var(--violet)]" />
            <span>{t.get('applicationsView.title', 'Applications & Subsystems')}</span>
          </h2>
          <p className="mt-1 text-sm" style={{ color: 'var(--muted-foreground)' }}>
            {t.get('applicationsView.subtitle', 'Overview of the micro-applications, modules, tech stacks, and exposed REST APIs inside this project.')}
          </p>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {[
          { label: t.get('applicationsView.totalModules', 'Total Modules'), value: modules.length, icon: AppWindow, color: 'var(--violet)' },
          { label: t.get('applicationsView.avgScore', 'Avg Module Score'), value: `${avgModuleScore}%`, icon: Cpu, color: 'var(--sky)' },
          { label: t.get('applicationsView.activeEndpoints', 'Active Endpoints'), value: totalEndpoints, icon: Network, color: 'var(--teal)' },
        ].map((stat) => (
          <div 
            key={stat.label} 
            className="rounded-xl p-4 border flex items-center gap-4"
            style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
          >
            <div className="p-2.5 rounded-lg" style={{ backgroundColor: `color-mix(in oklch, ${stat.color} 10%, transparent)` }}>
              <stat.icon className="h-5 w-5" style={{ color: stat.color }} />
            </div>
            <div>
              <p className="text-2xl font-black leading-none" style={{ color: 'var(--foreground)' }}>{stat.value}</p>
              <p className="text-[10px] font-bold uppercase tracking-wider mt-1.5" style={{ color: 'var(--muted-foreground)' }}>{stat.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Modules List Grid */}
      <div className="grid grid-cols-1 gap-4">
        {modules.map((mod) => {
          const isExpanded = expandedModule === mod.id;
          return (
            <div 
              key={mod.id} 
              className="rounded-xl border overflow-hidden transition-all duration-300"
              style={{ background: 'var(--surface)', borderColor: 'var(--border)', boxShadow: 'var(--shadow-card)' }}
            >
              {/* Header bar */}
              <div 
                onClick={() => setExpandedModule(isExpanded ? null : mod.id)}
                className="flex items-center justify-between p-5 cursor-pointer hover:bg-[var(--surface-muted)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {getStatusIcon(mod.status)}
                  <div className="min-w-0">
                    <h3 className="text-base font-bold truncate" style={{ color: 'var(--foreground)' }}>{mod.name}</h3>
                    <p className="text-xs font-medium truncate mt-0.5" style={{ color: 'var(--muted-foreground)' }}>{mod.tech}</p>
                  </div>
                </div>

                <div className="flex items-center gap-4 flex-shrink-0 ml-4">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-semibold" style={{ color: 'var(--muted-foreground)' }}>Quality:</span>
                    <span className="text-sm font-extrabold" style={{ color: mod.score > 0 ? getScoreColor(mod.score) : 'var(--muted-foreground)' }}>{mod.score > 0 ? `${mod.score}%` : 'N/A'}</span>
                  </div>
                  {isExpanded ? <ChevronUp className="h-4 w-4 text-[var(--muted-foreground)]" /> : <ChevronDown className="h-4 w-4 text-[var(--muted-foreground)]" />}
                </div>
              </div>

              {/* Expandable details content */}
              {isExpanded && (
                <div className="p-5 border-t space-y-5" style={{ borderColor: 'var(--border)', background: 'var(--surface-muted)' }}>
                  {/* Subtitle/Description */}
                  <div>
                    <h4 className="text-xs font-bold uppercase tracking-wider mb-1.5" style={{ color: 'var(--muted-foreground)' }}>{t.get('applicationsView.description', 'Description')}</h4>
                    <p className="text-sm leading-relaxed" style={{ color: 'var(--foreground)' }}>{mod.description}</p>
                  </div>

                  {/* Components and APIs layout split */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Components classes */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5" style={{ color: 'var(--muted-foreground)' }}>
                        <Database className="h-3.5 w-3.5" />
                        <span>{t.get('applicationsView.analyzedClasses', 'Analyzed Classes ({count})').replace('{count}', String(mod.classes.length))}</span>
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {mod.classes.map((cls: string) => (
                          <button
                            key={cls}
                            onClick={() => handleClassClick(cls)}
                            className="text-[11px] font-mono font-bold px-2.5 py-1.5 rounded-lg border hover:border-[var(--violet)] transition-colors flex items-center gap-1"
                            style={{ background: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--foreground)' }}
                          >
                            <span>{cls}</span>
                            <ExternalLink className="h-3 w-3 opacity-40" />
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* API Endpoints */}
                    <div>
                      <h4 className="text-xs font-bold uppercase tracking-wider mb-2.5 flex items-center gap-1.5" style={{ color: 'var(--muted-foreground)' }}>
                        <Network className="h-3.5 w-3.5" />
                        <span>{t.get('applicationsView.apiRoutes', 'API Routes & Endpoints ({count})').replace('{count}', String(mod.endpoints.length))}</span>
                      </h4>
                      <div className="space-y-1.5">
                        {mod.endpoints.map((ep, idx) => {
                          const isGet = ep.method === 'GET';
                          return (
                            <div 
                              key={idx} 
                              className="flex items-center gap-2 p-1.5 rounded-lg border font-mono text-xs"
                              style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
                            >
                              <span 
                                className="px-1.5 py-0.5 rounded text-[9px] font-black text-center min-w-[50px]"
                                style={{
                                  backgroundColor: isGet ? 'color-mix(in oklch, var(--emerald) 12%, transparent)' : 'color-mix(in oklch, var(--violet) 12%, transparent)',
                                  color: isGet ? 'var(--emerald)' : 'var(--violet)',
                                }}
                              >
                                {ep.method}
                              </span>
                              <span className="truncate" style={{ color: 'var(--foreground)' }}>{ep.path}</span>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
