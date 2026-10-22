import React from 'react';
import {
  MagnifyingGlassPlusIcon,
  MagnifyingGlassMinusIcon,
  ArrowsPointingOutIcon,
  ArrowPathIcon,
  ArrowDownTrayIcon,
  MapIcon,
} from '@heroicons/react/24/outline';

// ─── Graph Controls Component ─────────────────────────────────────────────────

export function GraphControls({ 
  onZoomIn, 
  onZoomOut, 
  onFit, 
  onReset, 
  onExport,
  onToggleMinimap,
  showMinimap = false,
}) {
  const buttonClass = "flex items-center justify-center rounded-lg border border-slate-300 bg-white p-2 text-slate-700 transition-all hover:bg-slate-50 hover:border-indigo-400 hover:text-indigo-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:border-indigo-600 dark:hover:text-indigo-400";
  
  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white/80 p-2 shadow-md backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/80">
        {/* Zoom In */}
        <button
          onClick={onZoomIn}
          className={buttonClass}
          title="Zoom In (+ key)"
          aria-label="Zoom in"
        >
          <MagnifyingGlassPlusIcon className="h-5 w-5" />
        </button>
        
        {/* Zoom Out */}
        <button
          onClick={onZoomOut}
          className={buttonClass}
          title="Zoom Out (- key)"
          aria-label="Zoom out"
        >
          <MagnifyingGlassMinusIcon className="h-5 w-5" />
        </button>
        
        {/* Fit to View */}
        <button
          onClick={onFit}
          className={buttonClass}
          title="Fit to View"
          aria-label="Fit graph to view"
        >
          <ArrowsPointingOutIcon className="h-5 w-5" />
        </button>
        
        {/* Reset View */}
        <button
          onClick={onReset}
          className={buttonClass}
          title="Reset View"
          aria-label="Reset view"
        >
          <ArrowPathIcon className="h-5 w-5" />
        </button>
      </div>
      
      {/* Export & Minimap */}
      <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-white/80 p-2 shadow-md backdrop-blur-sm dark:border-slate-700 dark:bg-slate-900/80">
        {/* Export */}
        <button
          onClick={onExport}
          className={buttonClass}
          title="Export as Image"
          aria-label="Export graph as PNG"
        >
          <ArrowDownTrayIcon className="h-5 w-5" />
        </button>
        
        {/* Toggle Minimap */}
        <button
          onClick={onToggleMinimap}
          className={`${buttonClass} ${showMinimap ? 'bg-indigo-100 border-indigo-500 text-indigo-700 dark:bg-indigo-950/50 dark:border-indigo-600 dark:text-indigo-400' : ''}`}
          title="Toggle Minimap"
          aria-label="Toggle minimap"
        >
          <MapIcon className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

// ─── Advanced Filters Panel ───────────────────────────────────────────────────

export function AdvancedFilters({ 
  filters, 
  onFilterChange, 
  onReset,
  isExpanded,
  onToggle,
}) {
  const handleSliderChange = (key, value) => {
    onFilterChange({ ...filters, [key]: value });
  };
  
  return (
    <div className="rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
      {/* Header */}
      <button
        type="button"
        aria-expanded={isExpanded}
        onClick={onToggle}
        className="flex w-full items-center justify-between px-4 py-3 text-left hover:bg-slate-50 dark:hover:bg-slate-800"
      >
        <h2 className="text-sm font-semibold text-slate-900 dark:text-white">
          🔧 Filtros Avanzados
        </h2>
        <span className="text-xs text-slate-500">
          {isExpanded ? '▼' : '▶'}
        </span>
      </button>
      
      {/* Content */}
      {isExpanded && (
        <div className="space-y-4 border-t border-slate-200 p-4 dark:border-slate-700">
          {/* Complexity Range */}
          <div>
            <label className="mb-2 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Complejidad</span>
              <span className="text-slate-500">
                {filters.complexityMin || 0} - {filters.complexityMax || 100}
              </span>
            </label>
            <div className="space-y-2">
              <input
                type="range"
                min="0"
                max="100"
                value={filters.complexityMin || 0}
                onChange={(e) => handleSliderChange('complexityMin', parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
              <input
                type="range"
                min="0"
                max="100"
                value={filters.complexityMax || 100}
                onChange={(e) => handleSliderChange('complexityMax', parseInt(e.target.value))}
                className="w-full accent-indigo-600"
              />
            </div>
          </div>
          
          {/* Dependencies Range */}
          <div>
            <label className="mb-2 flex items-center justify-between text-xs font-medium text-slate-700 dark:text-slate-300">
              <span>Dependencias</span>
              <span className="text-slate-500">
                {filters.depsMin || 0}+
              </span>
            </label>
            <input
              type="range"
              min="0"
              max="20"
              value={filters.depsMin || 0}
              onChange={(e) => handleSliderChange('depsMin', parseInt(e.target.value))}
              className="w-full accent-indigo-600"
            />
          </div>
          
          {/* Checkboxes */}
          <div className="space-y-2 border-t border-slate-200 pt-3 dark:border-slate-700">
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={filters.hideIsolated || false}
                onChange={(e) => onFilterChange({ ...filters, hideIsolated: e.target.checked })}
                className="rounded accent-indigo-600"
              />
              <span>Ocultar nodos aislados</span>
            </label>
            
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={filters.hideDTOs || false}
                onChange={(e) => onFilterChange({ ...filters, hideDTOs: e.target.checked })}
                className="rounded accent-indigo-600"
              />
              <span>Ocultar DTOs</span>
            </label>
            
            <label className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={filters.showLabels !== false}
                onChange={(e) => onFilterChange({ ...filters, showLabels: e.target.checked })}
                className="rounded accent-indigo-600"
              />
              <span>Mostrar etiquetas</span>
            </label>
          </div>
          
          {/* Reset Button */}
          <button
            onClick={onReset}
            className="w-full rounded-md bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
          >
            Resetear Filtros Avanzados
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Enhanced Tooltip Component ────────────────────────────────────────────────

export function GraphTooltip({ entity, position, onClose }) {
  if (!entity) return null;
  
  const complexity = entity.complexity_score || entity.cyclomatic_complexity || 0;
  const complexityLevel = complexity > 20 ? 'Alta' : complexity > 10 ? 'Media' : 'Baja';
  const complexityColor = complexity > 20 ? 'text-red-600' : complexity > 10 ? 'text-amber-600' : 'text-green-600';
  
  const smellCount = entity.smells?.length || 0;
  const deps = entity.dependencies?.length || 0;
  
  return (
    <div
      className="pointer-events-none fixed z-50 max-w-sm rounded-lg border border-slate-200 bg-white p-3 shadow-xl dark:border-slate-700 dark:bg-slate-900"
      style={{
        left: `${position.x + 15}px`,
        top: `${position.y + 15}px`,
      }}
    >
      {/* Header */}
      <div className="mb-2 border-b border-slate-200 pb-2 dark:border-slate-700">
        <h4 className="text-sm font-bold text-slate-900 dark:text-white">
          {entity.name}
        </h4>
        {entity.file && (
          <p className="mt-1 text-xs text-slate-500">
            {entity.file.split(/[/\\]/).pop()}
          </p>
        )}
      </div>
      
      {/* Metrics */}
      <div className="grid grid-cols-2 gap-2 text-xs">
        <div>
          <span className="text-slate-500">Métodos:</span>
          <span className="ml-1 font-semibold text-slate-900 dark:text-white">
            {entity.num_methods || 0}
          </span>
        </div>
        
        <div>
          <span className="text-slate-500">LOC:</span>
          <span className="ml-1 font-semibold text-slate-900 dark:text-white">
            {entity.lines_of_code || 0}
          </span>
        </div>
        
        <div>
          <span className="text-slate-500">Complejidad:</span>
          <span className={`ml-1 font-semibold ${complexityColor}`}>
            {complexity} ({complexityLevel})
          </span>
        </div>
        
        <div>
          <span className="text-slate-500">Deps:</span>
          <span className="ml-1 font-semibold text-slate-900 dark:text-white">
            {deps}
          </span>
        </div>
      </div>
      
      {/* Smells */}
      {smellCount > 0 && (
        <div className="mt-2 rounded bg-amber-50 p-2 text-xs dark:bg-amber-950/30">
          <span className="font-semibold text-amber-700 dark:text-amber-300">
            ⚠️ {smellCount} smell{smellCount > 1 ? 's' : ''}
          </span>
        </div>
      )}
      
      {/* Hint */}
      <p className="mt-2 text-xs italic text-slate-400">
        Click para ver detalles
      </p>
    </div>
  );
}

// ─── Export Modal ──────────────────────────────────────────────────────────────

export function ExportModal({ isOpen, onClose, onExport }) {
  if (!isOpen) return null;
  
  const handleExport = (format) => {
    onExport(format);
    onClose();
  };
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-700 dark:bg-slate-900">
        <h3 className="mb-4 text-lg font-bold text-slate-900 dark:text-white">
          Exportar Grafo
        </h3>
        
        <div className="space-y-3">
          <button
            onClick={() => handleExport('png')}
            className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-left hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">PNG</p>
              <p className="text-xs text-slate-500">Imagen raster de alta calidad</p>
            </div>
            <ArrowDownTrayIcon className="h-5 w-5 text-slate-400" />
          </button>
          
          <button
            onClick={() => handleExport('svg')}
            className="flex w-full items-center justify-between rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 text-left hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:hover:bg-slate-700"
          >
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">SVG</p>
              <p className="text-xs text-slate-500">Gráfico vectorial escalable</p>
            </div>
            <ArrowDownTrayIcon className="h-5 w-5 text-slate-400" />
          </button>
        </div>
        
        <button
          onClick={onClose}
          className="mt-4 w-full rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          Cancelar
        </button>
      </div>
    </div>
  );
}
