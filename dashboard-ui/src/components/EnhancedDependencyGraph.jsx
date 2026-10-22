import React, { useRef, useEffect, useCallback, useState } from 'react';
import { Network } from 'vis-network';
import { useDashboardStore } from '../state/dashboardStore';
import { FocusModePanel, FocusModeToggle } from './FocusModePanel';
import { GraphControls, AdvancedFilters, ExportModal } from './GraphControls';

// ─── Enhanced Color Palette ──────────────────────────────────────────────────
const LAYER = {
  ctrl: { bg: '#dbeafe', border: '#2563eb', font: '#1e3a8a', shape: 'box', label: 'Controller' },
  svc:  { bg: '#ede9fe', border: '#7c3aed', font: '#4c1d95', shape: 'box', label: 'Service' },
  repo: { bg: '#d1fae5', border: '#059669', font: '#064e3b', shape: 'database', label: 'Repository' },
  dto:  { bg: '#fef3c7', border: '#f59e0b', font: '#78350f', shape: 'ellipse', label: 'DTO' },
};

const SMELL_SEVERITY_COLORS = {
  critical: '#ef4444',
  high: '#f97316',
  medium: '#eab308',
  low: '#84cc16',
};

const CYCLE_COLOR = '#dc2626';      // Red for cycle edges
const HOTSPOT_GLOW = '#fbbf24';     // Amber glow for hotspots

// ─── Helpers ─────────────────────────────────────────────────────────────────
function findEntityByName(model, name) {
  return [
    ...(model?.entities?.controllers || []),
    ...(model?.entities?.services    || []),
    ...(model?.entities?.repositories || []),
    ...(model?.entities?.dtos        || []),
  ].find((e) => e.name === name) || null;
}

function getEntityLayer(name, model) {
  if ((model?.entities?.controllers || []).some(e => e.name === name)) return 'ctrl';
  if ((model?.entities?.services || []).some(e => e.name === name)) return 'svc';
  if ((model?.entities?.repositories || []).some(e => e.name === name)) return 'repo';
  if ((model?.entities?.dtos || []).some(e => e.name === name)) return 'dto';
  return 'svc'; // fallback
}

function findSmellsForEntity(smells, entityName) {
  if (!smells?.allDetected) return [];
  return smells.allDetected.filter(smell => 
    smell.entities && smell.entities.some(e => e.name === entityName)
  );
}

function isInCycle(cycles, nodeName) {
  if (!cycles || cycles.length === 0) return false;
  return cycles.some(cycle => cycle.includes(nodeName));
}

function isHotspot(hotspots, nodeName) {
  if (!hotspots || hotspots.length === 0) return false;
  return hotspots.some(h => h.name === nodeName);
}

function getNodeComplexity(entity) {
  if (!entity) return 0;
  // Try to extract complexity from various sources
  if (entity.complexity_score) return entity.complexity_score;
  if (entity.cyclomatic_complexity) return entity.cyclomatic_complexity;
  if (entity.num_methods) return entity.num_methods * 2; // Rough estimate
  return 0;
}

function buildEnhancedGraphData(model, summary, filters = {}, focusModule = null) {
  const calls = model?.relations?.calls || [];
  const layerOf = {};
  
  // Build layer map
  for (const e of (model?.entities?.controllers || [])) layerOf[e.name] = 'ctrl';
  for (const e of (model?.entities?.services || [])) layerOf[e.name] = 'svc';
  for (const e of (model?.entities?.repositories || [])) layerOf[e.name] = 'repo';
  for (const e of (model?.entities?.dtos || [])) layerOf[e.name] = 'dto';

  // Extract enriched data
  const cycles = summary?.graph?.cycles || [];
  const hotspots = summary?.hotspots || [];
  const smells = summary?.smells || {};
  const isolatedNodes = summary?.graph?.isolatedNodes || [];

  // Compute connection degree
  const degree = {};
  for (const c of calls) {
    if (!layerOf[c.from] || !layerOf[c.to]) continue;
    degree[c.from] = (degree[c.from] || 0) + 1;
    degree[c.to] = (degree[c.to] || 0) + 1;
  }

  // Apply filters
  let nodesToShow = Object.keys(degree);
  
  // FOCUS MODE: If focusModule is set, only show that node + direct dependencies
  if (focusModule && layerOf[focusModule]) {
    const directDeps = new Set([focusModule]);
    
    // Add outgoing dependencies
    calls.forEach(call => {
      if (call.from === focusModule && layerOf[call.to]) {
        directDeps.add(call.to);
      }
    });
    
    // Add incoming dependencies
    calls.forEach(call => {
      if (call.to === focusModule && layerOf[call.from]) {
        directDeps.add(call.from);
      }
    });
    
    nodesToShow = Array.from(directDeps);
  } else {
    // Normal filters when not in focus mode
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      nodesToShow = nodesToShow.filter(name => name.toLowerCase().includes(searchLower));
    }
    
    if (filters.layer && filters.layer !== 'all') {
      nodesToShow = nodesToShow.filter(name => layerOf[name] === filters.layer);
    }
  
    if (filters.showHotspotsOnly && !focusModule) {
      nodesToShow = nodesToShow.filter(name => isHotspot(hotspots, name));
    }
    
    if (filters.showCyclesOnly && !focusModule) {
      nodesToShow = nodesToShow.filter(name => isInCycle(cycles, name));
    }
    
    if (filters.showSmellsOnly && !focusModule) {
      nodesToShow = nodesToShow.filter(name => 
        findSmellsForEntity(smells, name).length > 0
      );
    }
  }
  
  // Advanced filters (except in focus mode)
  if (!focusModule) {
    // Complexity filter
    if (filters.complexityMin !== undefined || filters.complexityMax !== undefined) {
      nodesToShow = nodesToShow.filter(name => {
        const entity = findEntityByName(model, name);
        const complexity = getNodeComplexity(entity);
        const min = filters.complexityMin || 0;
        const max = filters.complexityMax || 100;
        return complexity >= min && complexity <= max;
      });
    }
    
    // Dependencies filter
    if (filters.depsMin !== undefined && filters.depsMin > 0) {
      nodesToShow = nodesToShow.filter(name => {
        const deps = degree[name] || 0;
        return deps >= filters.depsMin;
      });
    }
    
    // Hide isolated nodes
    if (filters.hideIsolated) {
      nodesToShow = nodesToShow.filter(name => {
        const deps = degree[name] || 0;
        return deps > 0;
      });
    }
    
    // Hide DTOs
    if (filters.hideDTOs) {
      nodesToShow = nodesToShow.filter(name => layerOf[name] !== 'dto');
    }
  }

  // Limit nodes (except in focus mode)
  const maxNodes = focusModule ? 100 : 50;
  const topNodes = new Set(
    nodesToShow
      .sort((a, b) => (degree[b] || 0) - (degree[a] || 0))
      .slice(0, maxNodes)
  );

  // Build vis-network node objects with enhancements
  const nodes = [];
  for (const name of topNodes) {
    const layer = layerOf[name] || 'svc';
    const palette = LAYER[layer];
    const entity = findEntityByName(model, name);
    const entitySmells = findSmellsForEntity(smells, name);
    const isHot = isHotspot(hotspots, name);
    const inCycle = isInCycle(cycles, name);
    const complexity = getNodeComplexity(entity);
    
    // Build enhanced tooltip
    const file = entity?.file ? entity.file.split(/[/\\]/).pop() : '';
    const conf = entity ? Math.round((entity.confidence || 0) * 100) : '?';
    const degreeValue = degree[name] || 0;
    
    let tooltip = `<b>${name}</b><br/>`;
    if (file) tooltip += `📁 ${file}<br/>`;
    tooltip += `🎯 Capa: ${palette.label}<br/>`;
    tooltip += `🔗 Conexiones: ${degreeValue}<br/>`;
    if (complexity > 0) tooltip += `📊 Complejidad: ${complexity}<br/>`;
    tooltip += `✓ Confianza: ${conf}%<br/>`;
    
    if (isHot) tooltip += `<br/>🔥 <b>HOTSPOT</b> - Alta centralidad<br/>`;
    if (inCycle) tooltip += `<br/>🔴 <b>EN CICLO</b> - Dependencia circular<br/>`;
    
    if (entitySmells.length > 0) {
      tooltip += `<br/>⚠️ <b>Smells detectados:</b><br/>`;
      entitySmells.slice(0, 3).forEach(smell => {
        tooltip += `  • ${smell.type} (${smell.severity})<br/>`;
      });
    }

    // Build node with visual enhancements
    let bgColor = palette.bg;
    let borderColor = palette.border;
    let borderWidth = 1.5;
    
    // Focus mode: highlight the focused node
    const isFocused = focusModule && name === focusModule;
    if (isFocused) {
      borderColor = '#6366f1'; // Indigo
      borderWidth = 4;
      bgColor = '#eef2ff'; // Light indigo
    }
    
    // Hotspot: amber glow
    if (isHot) {
      borderColor = HOTSPOT_GLOW;
      borderWidth = 3.5;
    }
    
    // In cycle: red border
    if (inCycle) {
      borderColor = CYCLE_COLOR;
      borderWidth = 3;
    }
    
    // Has critical smell: red background tint
    const criticalSmell = entitySmells.find(s => s.severity === 'critical');
    if (criticalSmell) {
      bgColor = '#fee2e2'; // Light red tint
    }

    nodes.push({
      id: name,
      label: name.length > 22 ? `${name.slice(0, 20)}…` : name,
      title: tooltip,
      shape: palette.shape,
      color: {
        background: bgColor,
        border: borderColor,
        highlight: { background: borderColor, border: borderColor },
        hover: { background: bgColor, border: borderColor },
      },
      font: { 
        color: palette.font, 
        size: isFocused ? 13 : (isHot ? 12 : 11), 
        face: 'ui-monospace, monospace',
        bold: isFocused || isHot || inCycle,
      },
      borderWidth: borderWidth,
      margin: { top: 6, bottom: 6, left: 8, right: 8 },
      value: degreeValue, // Size by degree
    });
  }

  // Build edges with cycle detection
  const cycleEdges = new Set();
  cycles.forEach(cycle => {
    for (let i = 0; i < cycle.length; i++) {
      const from = cycle[i];
      const to = cycle[(i + 1) % cycle.length];
      if (topNodes.has(from) && topNodes.has(to)) {
        cycleEdges.add(`${from}→${to}`);
      }
    }
  });

  const seen = new Set();
  const edges = [];
  for (const c of calls) {
    if (!topNodes.has(c.from) || !topNodes.has(c.to)) continue;
    const key = `${c.from}→${c.to}`;
    if (seen.has(key)) continue;
    seen.add(key);

    const isCycleEdge = cycleEdges.has(key);
    
    edges.push({
      from: c.from,
      to: c.to,
      arrows: 'to',
      color: { 
        color: isCycleEdge ? CYCLE_COLOR : '#94a3b8', 
        opacity: isCycleEdge ? 0.9 : 0.65 
      },
      width: isCycleEdge ? 2.5 : 1,
      smooth: { type: 'cubicBezier', forceDirection: filters.layout === 'hierarchical' ? 'vertical' : undefined, roundness: 0.3 },
      dashes: isCycleEdge ? false : false,
    });
  }

  return { nodes, edges, stats: { hotspots: hotspots.length, cycles: cycles.length, smells: smells.total || 0 } };
}

// ─── vis-network options ─────────────────────────────────────────────────────
function getVisOptions(layout = 'hierarchical') {
  const baseOptions = {
    physics: { enabled: false },
    interaction: { 
      hover: true, 
      tooltipDelay: 150, 
      zoomView: true, 
      dragView: true, 
      navigationButtons: true,
      keyboard: true,
    },
    nodes: { 
      borderWidthSelected: 3,
      scaling: {
        min: 12,
        max: 24,
        label: { enabled: true, min: 11, max: 13 },
      },
    },
  };

  if (layout === 'hierarchical') {
    return {
      ...baseOptions,
      layout: {
        improvedLayout: true,
        hierarchical: {
          enabled: true,
          direction: 'UD',
          sortMethod: 'hubsize',
          levelSeparation: 90,
          nodeSpacing: 130,
        },
      },
    };
  } else if (layout === 'force') {
    return {
      ...baseOptions,
      layout: { improvedLayout: true },
      physics: {
        enabled: true,
        stabilization: { iterations: 200 },
        barnesHut: {
          gravitationalConstant: -4000,
          springLength: 150,
          springConstant: 0.05,
        },
      },
    };
  }

  return baseOptions;
}

// ─── Component ───────────────────────────────────────────────────────────────
export function EnhancedDependencyGraph({ model, summary, onOpenEntity }) {
  const containerRef = useRef(null);
  const networkRef = useRef(null);
  
  const focusModule = useDashboardStore((state) => state.focusModule);
  const setFocusModule = useDashboardStore((state) => state.setFocusModule);
  
  const [filters, setFilters] = useState({
    search: '',
    layer: 'all',
    layout: 'hierarchical',
    showHotspotsOnly: false,
    showCyclesOnly: false,
    showSmellsOnly: false,
    // Advanced filters
    complexityMin: 0,
    complexityMax: 100,
    depsMin: 0,
    hideIsolated: false,
    hideDTOs: false,
    showLabels: true,
  });
  
  const [advancedFiltersExpanded, setAdvancedFiltersExpanded] = useState(false);
  const [showExportModal, setShowExportModal] = useState(false);
  const [showMinimap, setShowMinimap] = useState(false);

  const getData = useCallback(
    () => buildEnhancedGraphData(model, summary, filters, focusModule),
    [model, summary, filters, focusModule],
  );

  useEffect(() => {
    if (!containerRef.current) return;
    const { nodes, edges } = getData();
    if (nodes.length === 0) return;

    // Destroy previous instance
    if (networkRef.current) {
      networkRef.current.destroy();
      networkRef.current = null;
    }

    const network = new Network(
      containerRef.current, 
      { nodes, edges }, 
      getVisOptions(filters.layout)
    );

    // Click on node → open EntityDetailModal or set focus in focus mode
    network.on('click', (params) => {
      if (params.nodes.length > 0) {
        const name = params.nodes[0];
        
        // If in focus mode, clicking a node changes the focus
        if (focusModule) {
          setFocusModule(name);
        } else if (onOpenEntity) {
          // Otherwise, open the entity detail modal
          const entity = findEntityByName(model, name);
          if (entity) onOpenEntity(entity);
        }
      }
    });

    // Cursor hint
    network.on('hoverNode', () => {
      if (containerRef.current) containerRef.current.style.cursor = 'pointer';
    });
    network.on('blurNode', () => {
      if (containerRef.current) containerRef.current.style.cursor = 'default';
    });

    networkRef.current = network;
    return () => {
      network.destroy();
      networkRef.current = null;
    };
  }, [getData, model, onOpenEntity, filters.layout, focusModule, setFocusModule]);

  const { nodes, stats } = getData();
  
  // Graph control handlers
  const handleZoomIn = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale();
      networkRef.current.moveTo({ scale: scale * 1.2 });
    }
  };
  
  const handleZoomOut = () => {
    if (networkRef.current) {
      const scale = networkRef.current.getScale();
      networkRef.current.moveTo({ scale: scale * 0.8 });
    }
  };
  
  const handleFitView = () => {
    if (networkRef.current) {
      networkRef.current.fit({ animation: true });
    }
  };
  
  const handleResetView = () => {
    if (networkRef.current) {
      networkRef.current.moveTo({ scale: 1, position: { x: 0, y: 0 }, animation: true });
    }
  };
  
  const handleExport = (format) => {
    if (!containerRef.current || !networkRef.current) return;
    
    const canvas = containerRef.current.querySelector('canvas');
    if (!canvas) return;
    
    if (format === 'png') {
      // Export as PNG
      canvas.toBlob((blob) => {
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `dependency-graph-${Date.now()}.png`;
        a.click();
        URL.revokeObjectURL(url);
      });
    } else if (format === 'svg') {
      // For SVG, we'd need to use a library like canvas2svg
      // For now, just use PNG
      alert('Exportación SVG próximamente. Usando PNG por ahora.');
      handleExport('png');
    }
  };
  
  const handleToggleFocusMode = () => {
    if (focusModule) {
      setFocusModule(null);
    } else {
      // When activating focus mode, select the first node with most connections
      const firstNode = nodes[0];
      if (firstNode) {
        setFocusModule(firstNode.id);
      }
    }
  };
  
  const handleNavigateToEntity = (entityName) => {
    setFocusModule(entityName);
  };
  
  const handleResetAdvancedFilters = () => {
    setFilters(f => ({
      ...f,
      complexityMin: 0,
      complexityMax: 100,
      depsMin: 0,
      hideIsolated: false,
      hideDTOs: false,
      showLabels: true,
    }));
  };

  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-700 dark:bg-slate-900 text-sm text-slate-400" style={{ height: 220 }}>
        {filters.search || filters.layer !== 'all' || filters.showHotspotsOnly || filters.showCyclesOnly || filters.showSmellsOnly 
          ? '🔍 No hay nodos que coincidan con los filtros'
          : 'Sin datos de dependencias en el modelo'}
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_350px]">
      {/* Main Graph Area */}
      <div className="space-y-3">
        {/* Control Panel */}
        <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white/50 dark:bg-slate-900/30 p-3 space-y-3">
          {/* Search and Stats */}
          <div className="flex items-center gap-3">
            <input
              type="text"
              placeholder="🔍 Buscar nodo..."
              value={filters.search}
              onChange={(e) => setFilters(f => ({ ...f, search: e.target.value }))}
              disabled={!!focusModule}
              className="flex-1 px-3 py-1.5 text-sm rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
            />
            <FocusModeToggle isActive={!!focusModule} onToggle={handleToggleFocusMode} />
            <div className="flex gap-2 text-xs">
              <span className="px-2 py-1 rounded bg-amber-100 dark:bg-amber-900/30 text-amber-900 dark:text-amber-300">
                🔥 {stats.hotspots} hotspots
              </span>
              <span className="px-2 py-1 rounded bg-red-100 dark:bg-red-900/30 text-red-900 dark:text-red-300">
                🔴 {stats.cycles} ciclos
              </span>
              <span className="px-2 py-1 rounded bg-orange-100 dark:bg-orange-900/30 text-orange-900 dark:text-orange-300">
                ⚠️ {stats.smells} smells
              </span>
            </div>
          </div>

          {/* Filters - disabled in focus mode */}
          {!focusModule && (
            <div className="flex flex-wrap items-center gap-2">
              {/* Layer Filter */}
              <select
                aria-label="Filter by layer"
                value={filters.layer}
                onChange={(e) => setFilters(f => ({ ...f, layer: e.target.value }))}
                className="px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="all">🎯 Todas las capas</option>
                <option value="ctrl">🎨 Controllers</option>
                <option value="svc">⚙️ Services</option>
                <option value="repo">💾 Repositories</option>
                <option value="dto">📦 DTOs</option>
              </select>

              {/* Layout Switcher */}
              <select
                aria-label="Graph layout"
                value={filters.layout}
                onChange={(e) => setFilters(f => ({ ...f, layout: e.target.value }))}
                className="px-3 py-1.5 text-xs rounded-md border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-slate-900 dark:text-slate-100"
              >
                <option value="hierarchical">📊 Jerárquico</option>
                <option value="force">🌐 Force-directed</option>
              </select>

              {/* Toggle Filters */}
              <button
                onClick={() => setFilters(f => ({ ...f, showHotspotsOnly: !f.showHotspotsOnly }))}
                className={`px-3 py-1.5 text-xs rounded-md border ${
                  filters.showHotspotsOnly
                    ? 'bg-amber-500 text-white border-amber-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                }`}
              >
                🔥 Solo Hotspots
              </button>
              
              <button
                onClick={() => setFilters(f => ({ ...f, showCyclesOnly: !f.showCyclesOnly }))}
                className={`px-3 py-1.5 text-xs rounded-md border ${
                  filters.showCyclesOnly
                    ? 'bg-red-500 text-white border-red-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                }`}
              >
                🔴 Solo Ciclos
              </button>
              
              <button
                onClick={() => setFilters(f => ({ ...f, showSmellsOnly: !f.showSmellsOnly }))}
                className={`px-3 py-1.5 text-xs rounded-md border ${
                  filters.showSmellsOnly
                    ? 'bg-orange-500 text-white border-orange-600'
                    : 'bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-300 dark:border-slate-600'
                }`}
              >
                ⚠️ Solo Smells
              </button>

              <button
                onClick={() => setFilters({
                  search: '',
                  layer: 'all',
                  layout: 'hierarchical',
                  showHotspotsOnly: false,
                  showCyclesOnly: false,
                  showSmellsOnly: false,
                  complexityMin: 0,
                  complexityMax: 100,
                  depsMin: 0,
                  hideIsolated: false,
                  hideDTOs: false,
                  showLabels: true,
                })}
                className="ml-auto px-3 py-1.5 text-xs rounded-md bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600"
              >
                🔄 Reset
              </button>
            </div>
          )}
          
          {/* Advanced Filters */}
          {/* Legend */}
          <div className="flex flex-wrap gap-3 text-xs border-t border-slate-200 dark:border-slate-700 pt-3 mt-3">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded border-2" style={{ borderColor: HOTSPOT_GLOW, backgroundColor: '#fef3c7' }}></div>
              <span className="text-slate-600 dark:text-slate-400">Hotspot (alta centralidad)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded border-2" style={{ borderColor: CYCLE_COLOR, backgroundColor: '#fee2e2' }}></div>
              <span className="text-slate-600 dark:text-slate-400">En ciclo (dep. circular)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-8 h-0.5" style={{ backgroundColor: CYCLE_COLOR }}></div>
              <span className="text-slate-600 dark:text-slate-400">Arista de ciclo</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded" style={{ backgroundColor: '#fee2e2' }}></div>
              <span className="text-slate-600 dark:text-slate-400">Con smell crítico</span>
            </div>
            {focusModule && (
              <div className="flex items-center gap-1.5">
                <div className="w-3 h-3 rounded border-2" style={{ borderColor: '#6366f1', backgroundColor: '#eef2ff', borderWidth: 3 }}></div>
                <span className="text-slate-600 dark:text-slate-400">Entidad enfocada</span>
              </div>
            )}
          </div>
        </div>

        {/* Advanced Filters - Outside legend to avoid overflow */}
        {!focusModule && (
          <div className="mt-4">
            <AdvancedFilters
              filters={filters}
              onFilterChange={setFilters}
              onReset={handleResetAdvancedFilters}
              isExpanded={advancedFiltersExpanded}
              onToggle={() => setAdvancedFiltersExpanded(!advancedFiltersExpanded)}
            />
          </div>
        )}

        {/* Graph Container with Controls */}
        <div className="relative">
          <div
            ref={containerRef}
            className="rounded-xl border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-950/20"
            style={{ height: 520, width: '100%' }}
          />
          
          {/* Floating Graph Controls */}
          <div className="absolute right-4 top-4">
            <GraphControls
              onZoomIn={handleZoomIn}
              onZoomOut={handleZoomOut}
              onFit={handleFitView}
              onReset={handleResetView}
              onExport={() => setShowExportModal(true)}
              onToggleMinimap={() => setShowMinimap(!showMinimap)}
              showMinimap={showMinimap}
            />
          </div>
          
          {/* Minimap (if enabled) */}
          {showMinimap && (
            <div className="absolute bottom-4 right-4 h-32 w-48 rounded-lg border-2 border-indigo-500 bg-white/90 shadow-xl backdrop-blur-sm dark:bg-slate-900/90">
              <div className="flex h-full items-center justify-center text-xs text-slate-500">
                <span>Minimap próximamente</span>
              </div>
            </div>
          )}
        </div>

        {/* Showing X nodes */}
        <div className="text-xs text-slate-500 dark:text-slate-400 text-center">
          {focusModule ? (
            <>Mostrando {nodes.length} nodos relacionados con <strong>{focusModule}</strong> • Click en un nodo para cambiar el foco</>
          ) : (
            <>Mostrando {nodes.length} nodos • Click en un nodo para ver detalles • Usa la rueda del ratón para zoom</>
          )}
        </div>
      </div>
      
      {/* Focus Mode Panel */}
      {focusModule && (
        <aside className="h-full max-h-[800px] overflow-hidden">
          <FocusModePanel
            focusedEntity={focusModule}
            model={model}
            summary={summary}
            onNavigate={handleNavigateToEntity}
            onClose={() => setFocusModule(null)}
          />
        </aside>
      )}      
      {/* Export Modal */}
      <ExportModal
        isOpen={showExportModal}
        onClose={() => setShowExportModal(false)}
        onExport={handleExport}
      />    </div>
  );
}
