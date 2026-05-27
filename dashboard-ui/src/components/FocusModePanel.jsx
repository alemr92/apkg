import React, { useMemo } from 'react';
import {
  XMarkIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  ChartBarIcon,
  FireIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  CubeIcon,
  ArrowsRightLeftIcon,
} from '@heroicons/react/24/outline';

// ─── Helper Functions ─────────────────────────────────────────────────────────

function findEntityByName(model, name) {
  const allEntities = [
    ...(model?.entities?.controllers || []),
    ...(model?.entities?.services || []),
    ...(model?.entities?.repositories || []),
    ...(model?.entities?.dtos || []),
  ];
  return allEntities.find((e) => e.name === name) || null;
}

function getEntityLayer(name, model) {
  if ((model?.entities?.controllers || []).some(e => e.name === name)) return 'controller';
  if ((model?.entities?.services || []).some(e => e.name === name)) return 'service';
  if ((model?.entities?.repositories || []).some(e => e.name === name)) return 'repository';
  if ((model?.entities?.dtos || []).some(e => e.name === name)) return 'dto';
  return 'unknown';
}

function getLayerColor(layer) {
  const colors = {
    controller: { bg: 'bg-blue-100 dark:bg-blue-950/30', text: 'text-blue-700 dark:text-blue-300', badge: 'bg-blue-600' },
    service: { bg: 'bg-purple-100 dark:bg-purple-950/30', text: 'text-purple-700 dark:text-purple-300', badge: 'bg-purple-600' },
    repository: { bg: 'bg-green-100 dark:bg-green-950/30', text: 'text-green-700 dark:text-green-300', badge: 'bg-green-600' },
    dto: { bg: 'bg-amber-100 dark:bg-amber-950/30', text: 'text-amber-700 dark:text-amber-300', badge: 'bg-amber-600' },
  };
  return colors[layer] || colors.service;
}

function getDirectDependencies(entityName, model) {
  const calls = model?.relations?.calls || [];
  const dependencies = model?.relations?.dependencies || [];
  
  // Outgoing dependencies (this entity calls/depends on)
  const outgoing = new Set();
  calls.forEach(call => {
    if (call.from === entityName) outgoing.add(call.to);
  });
  dependencies.forEach(dep => {
    if (dep.from === entityName) outgoing.add(dep.to);
  });
  
  // Incoming dependencies (other entities call/depend on this)
  const incoming = new Set();
  calls.forEach(call => {
    if (call.to === entityName) incoming.add(call.from);
  });
  dependencies.forEach(dep => {
    if (dep.to === entityName) incoming.add(dep.from);
  });
  
  return {
    outgoing: Array.from(outgoing),
    incoming: Array.from(incoming),
  };
}

function getEntitySmells(entityName, summary) {
  const smells = summary?.smells?.allDetected || [];
  return smells.filter(smell => 
    smell.entity === entityName || 
    (smell.entities && smell.entities.some(e => e.name === entityName || e === entityName))
  );
}

function getEntityComplexity(entity) {
  if (!entity) return null;
  
  const complexity = entity.complexity_score || 
                     entity.cyclomatic_complexity || 
                     (entity.num_methods ? entity.num_methods * 2 : 0);
  
  const level = complexity > 20 ? 'Alta' : complexity > 10 ? 'Media' : 'Baja';
  const color = complexity > 20 ? 'text-red-600 dark:text-red-400' : 
                complexity > 10 ? 'text-amber-600 dark:text-amber-400' : 
                'text-green-600 dark:text-green-400';
  
  return { value: complexity, level, color };
}

// ─── Dependency List Component ────────────────────────────────────────────────

function DependencyList({ title, items, icon: Icon, onNavigate, emptyMessage }) {
  if (items.length === 0) {
    return (
      <div>
        <div className="mb-3 flex items-center gap-2">
          <Icon className="h-5 w-5 text-slate-400" />
          <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
            {title}
          </h4>
          <span className="rounded-full bg-slate-200 px-2 py-0.5 text-xs font-semibold text-slate-600 dark:bg-slate-700 dark:text-slate-400">
            0
          </span>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400">{emptyMessage}</p>
      </div>
    );
  }
  
  return (
    <div>
      <div className="mb-3 flex items-center gap-2">
        <Icon className="h-5 w-5 text-slate-600 dark:text-slate-400" />
        <h4 className="text-sm font-semibold text-slate-700 dark:text-slate-300">
          {title}
        </h4>
        <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-xs font-semibold text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300">
          {items.length}
        </span>
      </div>
      
      <ul className="space-y-2">
        {items.map((item, idx) => (
          <li key={idx}>
            <button
              onClick={() => onNavigate(item)}
              className="group flex w-full items-center justify-between rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm transition-all hover:border-indigo-300 hover:shadow-sm dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-600"
            >
              <span className="font-medium text-slate-900 dark:text-white">
                {item}
              </span>
              <ArrowRightIcon className="h-4 w-4 text-slate-400 transition-transform group-hover:translate-x-1 group-hover:text-indigo-600" />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

// ─── Entity Metrics Component ─────────────────────────────────────────────────

function EntityMetrics({ entity, smells }) {
  const complexity = getEntityComplexity(entity);
  
  const metrics = [
    {
      label: 'Métodos',
      value: entity?.num_methods || entity?.methods?.length || 0,
      icon: ChartBarIcon,
    },
    {
      label: 'LOC',
      value: entity?.lines_of_code || 0,
      icon: ChartBarIcon,
    },
    {
      label: 'Smells',
      value: smells.length,
      icon: ExclamationTriangleIcon,
      color: smells.length > 0 ? 'text-amber-600 dark:text-amber-400' : 'text-emerald-600 dark:text-emerald-400',
    },
  ];
  
  if (complexity) {
    metrics.push({
      label: 'Complejidad',
      value: `${complexity.value} (${complexity.level})`,
      icon: ChartBarIcon,
      color: complexity.color,
    });
  }
  
  return (
    <div className="grid grid-cols-2 gap-3">
      {metrics.map((metric, idx) => {
        const Icon = metric.icon;
        return (
          <div
            key={idx}
            className="rounded-lg border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-900/50"
          >
            <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Icon className="h-4 w-4" />
              <span>{metric.label}</span>
            </div>
            <p className={`mt-1 text-lg font-bold ${metric.color || 'text-slate-900 dark:text-white'}`}>
              {metric.value}
            </p>
          </div>
        );
      })}
    </div>
  );
}

// ─── Smells List Component ────────────────────────────────────────────────────

function SmellsList({ smells }) {
  if (smells.length === 0) {
    return (
      <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm dark:border-emerald-800 dark:bg-emerald-950/30">
        <CheckCircleIcon className="h-5 w-5 flex-shrink-0 text-emerald-600 dark:text-emerald-400" />
        <span className="text-emerald-700 dark:text-emerald-300">
          No se detectaron smells
        </span>
      </div>
    );
  }
  
  const severityColors = {
    critical: 'bg-red-100 border-red-300 text-red-700 dark:bg-red-950/30 dark:border-red-800 dark:text-red-300',
    high: 'bg-orange-100 border-orange-300 text-orange-700 dark:bg-orange-950/30 dark:border-orange-800 dark:text-orange-300',
    medium: 'bg-amber-100 border-amber-300 text-amber-700 dark:bg-amber-950/30 dark:border-amber-800 dark:text-amber-300',
    low: 'bg-yellow-100 border-yellow-300 text-yellow-700 dark:bg-yellow-950/30 dark:border-yellow-800 dark:text-yellow-300',
  };
  
  return (
    <ul className="space-y-2">
      {smells.map((smell, idx) => {
        const colorClass = severityColors[smell.severity] || severityColors.medium;
        return (
          <li
            key={idx}
            className={`rounded-lg border p-3 ${colorClass}`}
          >
            <div className="flex items-center gap-2">
              <ExclamationTriangleIcon className="h-4 w-4 flex-shrink-0" />
              <span className="text-xs font-semibold uppercase">{smell.severity}</span>
            </div>
            <p className="mt-1 text-sm font-medium">
              {smell.smell_type || smell.type || 'Code Smell'}
            </p>
            {smell.description && (
              <p className="mt-1 text-xs opacity-90">
                {smell.description}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

// ─── Main Focus Mode Panel Component ──────────────────────────────────────────

export function FocusModePanel({ focusedEntity, model, summary, onNavigate, onClose }) {
  const entity = useMemo(() => findEntityByName(model, focusedEntity), [model, focusedEntity]);
  const layer = useMemo(() => getEntityLayer(focusedEntity, model), [focusedEntity, model]);
  const layerColors = useMemo(() => getLayerColor(layer), [layer]);
  
  const dependencies = useMemo(() => 
    getDirectDependencies(focusedEntity, model), 
    [focusedEntity, model]
  );
  
  const smells = useMemo(() => 
    getEntitySmells(focusedEntity, summary), 
    [focusedEntity, summary]
  );
  
  if (!entity) {
    return (
      <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center dark:border-red-800 dark:bg-red-950/30">
        <ExclamationTriangleIcon className="mx-auto h-12 w-12 text-red-600 dark:text-red-400" />
        <p className="mt-4 text-sm font-medium text-red-700 dark:text-red-300">
          Entidad "{focusedEntity}" no encontrada
        </p>
        <button
          onClick={onClose}
          className="mt-4 inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700"
        >
          Cerrar
        </button>
      </div>
    );
  }
  
  return (
    <div className="flex h-full flex-col rounded-xl border border-slate-200 bg-white shadow-xl dark:border-slate-800 dark:bg-slate-900">
      {/* Header */}
      <div className={`border-b ${layerColors.bg} border-slate-200 p-6 dark:border-slate-700`}>
        <div className="flex items-start justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center gap-2">
              <CubeIcon className={`h-6 w-6 ${layerColors.text}`} />
              <h3 className="text-lg font-black text-slate-900 dark:text-white">
                {focusedEntity}
              </h3>
            </div>
            
            <div className="mt-2 flex flex-wrap items-center gap-2">
              <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold text-white ${layerColors.badge}`}>
                {layer}
              </span>
              
              {entity.file && (
                <span className="rounded-full bg-slate-200 px-3 py-1 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-300">
                  {entity.file.split(/[/\\]/).pop()}
                </span>
              )}
              
              {entity.confidence && (
                <span className="rounded-full bg-indigo-100 px-3 py-1 text-xs font-medium text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300">
                  {Math.round(entity.confidence * 100)}% confianza
                </span>
              )}
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="rounded-lg p-2 text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            aria-label="Cerrar focus mode"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      </div>
      
      {/* Content */}
      <div className="flex-1 space-y-6 overflow-y-auto p-6">
        {/* Metrics */}
        <div>
          <h4 className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Métricas
          </h4>
          <EntityMetrics entity={entity} smells={smells} />
        </div>
        
        {/* Dependencies */}
        <div className="space-y-6">
          <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
            Dependencias
          </h4>
          
          <DependencyList
            title="Dependencias Salientes"
            items={dependencies.outgoing}
            icon={ArrowRightIcon}
            onNavigate={onNavigate}
            emptyMessage="No depende de otras entidades"
          />
          
          <DependencyList
            title="Dependencias Entrantes"
            items={dependencies.incoming}
            icon={ArrowLeftIcon}
            onNavigate={onNavigate}
            emptyMessage="Ninguna entidad depende de esta"
          />
        </div>
        
        {/* Smells */}
        <div>
          <div className="mb-3 flex items-center gap-2">
            <FireIcon className="h-5 w-5 text-amber-500" />
            <h4 className="text-sm font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              Code Smells
            </h4>
            {smells.length > 0 && (
              <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-700 dark:bg-amber-950/30 dark:text-amber-300">
                {smells.length}
              </span>
            )}
          </div>
          <SmellsList smells={smells} />
        </div>
        
        {/* Actions */}
        <div className="space-y-2 border-t border-slate-200 pt-6 dark:border-slate-700">
          <button
            onClick={() => {
              // This would open the entity detail modal
              // For now, just a placeholder
              console.log('Open entity details:', focusedEntity);
            }}
            className="flex w-full items-center justify-between rounded-lg border border-indigo-300 bg-indigo-50 px-4 py-3 text-sm font-medium text-indigo-700 transition-all hover:bg-indigo-100 dark:border-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300 dark:hover:bg-indigo-950/50"
          >
            <span>Ver detalles completos</span>
            <ArrowRightIcon className="h-4 w-4" />
          </button>
          
          <button
            onClick={onClose}
            className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition-all hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            Salir de Focus Mode
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Focus Mode Toggle Button ─────────────────────────────────────────────────

export function FocusModeToggle({ isActive, onToggle }) {
  return (
    <button
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition-all ${
        isActive
          ? 'bg-indigo-600 text-white shadow-lg ring-2 ring-indigo-500/50 hover:bg-indigo-700'
          : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800'
      }`}
    >
      <ArrowsRightLeftIcon className="h-4 w-4" />
      {isActive ? 'Desactivar Focus' : 'Activar Focus Mode'}
    </button>
  );
}
