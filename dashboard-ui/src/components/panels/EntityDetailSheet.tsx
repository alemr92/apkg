import { useState, useMemo } from 'react';
import {
  X,
  Code,
  ArrowRight,
  AlertTriangle,
  Lightbulb,
  BadgeCheck,
} from 'lucide-react';
import { useDashboardStore } from '@/state/dashboardStore';
import type { AnalysisModel, Entity, Method } from '@/types';

interface EntityInsight {
  id?: string;
  type?: string;
  title?: string;
  description?: string;
}

type SheetEntity = Entity & {
  insights?: EntityInsight[];
  description?: string | { summary?: string };
};

interface EntityDetailSheetProps {
  model: AnalysisModel;
  entityName?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

const TYPE_COLORS = {
  controller: 'bg-blue-50 text-blue-700 dark:bg-blue-950/30 dark:text-blue-300',
  service: 'bg-violet-50 text-violet-700 dark:bg-violet-950/30 dark:text-violet-300',
  repository: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300',
  dto: 'bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400',
};

const TYPE_LABELS = {
  controller: 'Controller',
  service: 'Service',
  repository: 'Repository',
  dto: 'DTO',
};

/**
 * EntityDetailSheet Component - UX.5
 * 
 * - Right-side panel (320px width, collapsible to 0)
 * - Tabs: Overview | Methods | Dependencies | Insights
 * - Auto-opens on entity click
 * - Smooth animations
 * - Scrollable content
 */

function findEntity(model: AnalysisModel, name: string): SheetEntity | null {
  if (!model?.entities) return null;
  const found = [
    ...(model.entities?.controllers || []),
    ...(model.entities?.services || []),
    ...(model.entities?.repositories || []),
    ...(model.entities?.dtos || []),
  ].find((e: Entity) => e.name === name);
  return (found ?? null) as SheetEntity | null;
}

export function EntityDetailSheet({ model, entityName: initialEntity, isOpen: initialOpen, onClose }: EntityDetailSheetProps) {
  const selectedComponent = useDashboardStore((state) => state.selectedComponent);
  const setSelectedComponent = useDashboardStore((state) => state.setSelectedComponent);
  
  const [activeTab, setActiveTab] = useState<'overview' | 'methods' | 'dependencies' | 'insights'>('overview');
  
  // Use prop or store state
  const entityName: string | undefined = initialEntity || (selectedComponent ? selectedComponent.name : undefined);
  const isOpen = initialOpen !== undefined ? initialOpen : !!entityName;

  const entity = useMemo(() => {
    if (!entityName || !model) return null;
    return findEntity(model, entityName);
  }, [entityName, model]);

  const handleClose = () => {
    if (onClose) {
      onClose();
    } else {
      setSelectedComponent(null);
    }
  };

  if (!isOpen || !entity) return null;

  const entityType = entity.type || 'unknown';
  const typeColor = TYPE_COLORS[entityType as keyof typeof TYPE_COLORS] || TYPE_COLORS.dto;
  const typeLabel = TYPE_LABELS[entityType as keyof typeof TYPE_LABELS] || entity.type;

  const entityMethods = (entity.methods || []).slice(0, 5);
  const entityDependencies = (entity.dependencies || []).slice(0, 5);

  return (
    <div className="fixed inset-y-0 right-0 z-50 flex">
      {/* Overlay */}
      <div
        className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm transition-opacity"
        onClick={handleClose}
      />

      {/* Sheet Panel */}
      <div className="relative w-96 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-2xl animate-slide-in-right overflow-hidden flex flex-col">
        {/* Header - Fixed */}
        <div className="flex-shrink-0 border-b border-slate-200 dark:border-slate-800 p-6">
          <div className="flex items-start justify-between mb-4">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-2">
                <span className={`inline-flex px-2 py-1 rounded-full text-xs font-bold ${typeColor}`}>
                  {typeLabel}
                </span>
                {entity.confidence && (
                  <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 dark:bg-emerald-950/30 dark:text-emerald-300">
                    <BadgeCheck className="h-3 w-3" />
                    {entity.confidence}%
                  </span>
                )}
              </div>
              <h2 className="text-xl font-bold text-slate-900 dark:text-white break-words">
                {entity.name}
              </h2>
              {entity.package && (
                <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 break-words">
                  {entity.package}
                </p>
              )}
            </div>

            <button
              onClick={handleClose}
              className="flex-shrink-0 p-2 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 -mx-6 px-6">
            {(['overview', 'methods', 'dependencies', 'insights'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-2 text-sm font-medium transition-colors border-b-2 -mb-px capitalize ${
                  activeTab === tab
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-300'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Content - Scrollable */}
        <div className="flex-1 overflow-y-auto">
          <div className="p-6 space-y-4">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-4">
                {/* Metrics Grid */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                    <p className="text-xs text-slate-600 dark:text-slate-400">Lines of Code</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {entity.metrics?.loc || 'N/A'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                    <p className="text-xs text-slate-600 dark:text-slate-400">Complexity</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {entity.metrics?.complexity || 'N/A'}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                    <p className="text-xs text-slate-600 dark:text-slate-400">Methods</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {entity.methods?.length || 0}
                    </p>
                  </div>
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                    <p className="text-xs text-slate-600 dark:text-slate-400">Dependencies</p>
                    <p className="text-lg font-bold text-slate-900 dark:text-white">
                      {entity.dependencies?.length || 0}
                    </p>
                  </div>
                </div>

                {/* Description */}
                {entity.description && (
                  <div className="rounded-lg bg-slate-50 dark:bg-slate-800 p-3">
                    <p className="text-xs text-slate-600 dark:text-slate-400 mb-1">Description</p>
                    <p className="text-sm text-slate-700 dark:text-slate-300">
                      {typeof entity.description === 'object' && entity.description !== null
                        ? (entity.description as { summary?: string }).summary || ''
                        : String(entity.description ?? '')}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Methods Tab */}
            {activeTab === 'methods' && (
              <div className="space-y-2">
                {entityMethods.length > 0 ? (
                  entityMethods.map((method: Method | string, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer">
                      <div className="flex items-start gap-2">
                        <Code className="h-4 w-4 text-slate-400 flex-shrink-0 mt-0.5" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                            {typeof method === 'string' ? method : method.name}
                          </p>
                          {typeof method !== 'string' && method.signature && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                              {method.signature}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                    No methods found
                  </p>
                )}
              </div>
            )}

            {/* Dependencies Tab */}
            {activeTab === 'dependencies' && (
              <div className="space-y-2">
                {entityDependencies.length > 0 ? (
                  entityDependencies.map((dep: string | { name?: string }, idx) => (
                    <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 p-3 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors">
                      <div className="flex items-center justify-between">
                        <p className="text-sm font-medium text-slate-900 dark:text-white truncate">
                          {typeof dep === 'string' ? dep : dep.name}
                        </p>
                        <ArrowRight className="h-4 w-4 text-slate-400 flex-shrink-0" />
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                    No dependencies found
                  </p>
                )}
              </div>
            )}

            {/* Insights Tab */}
            {activeTab === 'insights' && (
              <div className="space-y-3">
                  {entity.insights && Array.isArray(entity.insights) && entity.insights.length > 0 ? (
                  entity.insights.map((insight: EntityInsight) => (
                    <div key={insight.id} className={`rounded-lg border-l-4 p-3 ${
                      insight.type === 'warning'
                        ? 'border-l-amber-500 bg-amber-50 dark:bg-amber-950/20'
                        : 'border-l-blue-500 bg-blue-50 dark:bg-blue-950/20'
                    }`}>
                      <div className="flex gap-2">
                        {insight.type === 'warning' ? (
                          <AlertTriangle className="h-5 w-5 text-amber-600 dark:text-amber-400 flex-shrink-0" />
                        ) : (
                          <Lightbulb className="h-5 w-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                        )}
                        <div className="flex-1 min-w-0">
                          <p className={`text-sm font-medium ${
                            insight.type === 'warning'
                              ? 'text-amber-700 dark:text-amber-300'
                              : 'text-blue-700 dark:text-blue-300'
                          }`}>
                            {insight.title}
                          </p>
                          <p className={`text-xs mt-1 ${
                            insight.type === 'warning'
                              ? 'text-amber-600 dark:text-amber-400'
                              : 'text-blue-600 dark:text-blue-400'
                          }`}>
                            {insight.description}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-sm text-slate-500 dark:text-slate-400 text-center py-4">
                    No insights for this entity.
                  </p>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
