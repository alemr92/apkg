import React, { useCallback, useMemo, useState, useEffect, useRef, memo } from 'react';
import ReactFlow, {
  MiniMap,
  Controls,
  Background,
  BackgroundVariant,
  useNodesState,
  useEdgesState,
  Panel,
  MarkerType,
  useReactFlow,
  getNodesBounds,
  getViewportForBounds,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { toPng, toSvg } from 'html-to-image';
import { useDashboardStore } from '../state/dashboardStore';
import { useDebounce } from '../hooks/useDebounce';
import {
  Filter,
  ZoomOut,
  ZoomIn,
  Maximize,
  X,
  LayoutGrid,
  AlignJustify,
  Database,
  Image,
  FileDown,
  Search,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';
import { getLayoutedElements, getLayerBasedLayout, getForceDirectedLayout } from '../lib/graphLayouts';

// ─── Custom Node Components ─────────────────────────────────────────────────

// Memoized CustomNode component to prevent unnecessary re-renders
const CustomNode = memo(function CustomNode({ data }) {
  const isDark = useDashboardStore((state) => state.theme === 'dark');
  
  const {
    label,
    layer,
    complexity,
    isInCycle,
    isHotspot,
    smellCount,
    onClick,
  } = data;

  // Layer-based colors
  const layerStyles = {
    ctrl: {
      bg: isDark ? '#1e3a8a' : '#dbeafe',
      border: '#2563eb',
      text: isDark ? '#dbeafe' : '#1e3a8a',
    },
    svc: {
      bg: isDark ? '#4c1d95' : '#ede9fe',
      border: '#7c3aed',
      text: isDark ? '#ede9fe' : '#4c1d95',
    },
    repo: {
      bg: isDark ? '#064e3b' : '#d1fae5',
      border: '#059669',
      text: isDark ? '#d1fae5' : '#064e3b',
    },
    dto: {
      bg: isDark ? '#78350f' : '#fef3c7',
      border: '#f59e0b',
      text: isDark ? '#fef3c7' : '#78350f',
    },
  };

  const style = layerStyles[layer] || layerStyles.svc;

  // Size based on complexity
  const baseSize = 120;
  const sizeMultiplier = Math.max(1, Math.min(2, 1 + complexity / 50));
  const width = baseSize * sizeMultiplier;
  const height = 60 * sizeMultiplier;

  return (
    <div
      onClick={onClick}
      className="cursor-pointer transition-all hover:scale-105"
      style={{
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: style.bg,
        border: `3px solid ${style.border}`,
        borderRadius: layer === 'repo' ? '8px' : layer === 'dto' ? '50%' : '4px',
        padding: '8px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        boxShadow: isHotspot
          ? `0 0 20px 4px rgba(251, 191, 36, 0.6)`
          : isInCycle
          ? `0 0 15px 3px rgba(220, 38, 38, 0.5)`
          : '0 2px 8px rgba(0,0,0,0.15)',
      }}
    >
      {/* Layer badge */}
      <div
        className="absolute -top-2 -right-2 text-xs font-bold px-2 py-0.5 rounded-full"
        style={{
          backgroundColor: style.border,
          color: 'white',
        }}
      >
        {layer.toUpperCase()}
      </div>

      {/* Cycle indicator */}
      {isInCycle && (
        <div className="absolute -top-2 -left-2 w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white text-xs font-bold">
          C
        </div>
      )}

      {/* Hotspot indicator */}
      {isHotspot && (
        <div className="absolute -bottom-2 -right-2 w-5 h-5 bg-amber-500 rounded-full flex items-center justify-center text-white text-xs">
          🔥
        </div>
      )}

      {/* Smell count */}
      {smellCount > 0 && (
        <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 bg-orange-500 text-white text-xs font-bold px-2 py-0.5 rounded-full">
          {smellCount} ⚠
        </div>
      )}

      {/* Label */}
      <div
        className="text-center font-semibold overflow-hidden"
        style={{
          color: style.text,
          fontSize: `${Math.max(10, Math.min(14, width / 10))}px`,
          lineHeight: '1.2',
          maxWidth: '100%',
          wordBreak: 'break-word',
        }}
      >
        {label}
      </div>

      {/* Complexity indicator */}
      {complexity > 0 && (
        <div
          className="text-xs mt-1 opacity-70"
          style={{ color: style.text }}
        >
          C: {complexity}
        </div>
      )}
    </div>
  );
});

const nodeTypes = {
  custom: CustomNode,
};

// ─── Data Transformation ─────────────────────────────────────────────────────

function findEntityByName(model, name) {
  return [
    ...(model?.entities?.controllers || []),
    ...(model?.entities?.services || []),
    ...(model?.entities?.repositories || []),
    ...(model?.entities?.dtos || []),
  ].find((e) => e.name === name) || null;
}

function getEntityLayer(name, model) {
  if ((model?.entities?.controllers || []).some((e) => e.name === name)) return 'ctrl';
  if ((model?.entities?.services || []).some((e) => e.name === name)) return 'svc';
  if ((model?.entities?.repositories || []).some((e) => e.name === name)) return 'repo';
  if ((model?.entities?.dtos || []).some((e) => e.name === name)) return 'dto';
  return 'svc';
}

function isInCycle(cycles, nodeName) {
  if (!cycles || cycles.length === 0) return false;
  return cycles.some((cycle) => cycle.includes(nodeName));
}

function isHotspot(hotspots, nodeName) {
  if (!hotspots || hotspots.length === 0) return false;
  return hotspots.some((h) => h.name === nodeName);
}

function findSmellsForEntity(smells, entityName) {
  if (!smells?.allDetected) return [];
  return smells.allDetected.filter(
    (smell) => smell.entities && smell.entities.some((e) => e.name === entityName)
  );
}

function getNodeComplexity(entity) {
  if (!entity) return 0;
  if (entity.complexity_score) return entity.complexity_score;
  if (entity.cyclomatic_complexity) return entity.cyclomatic_complexity;
  if (entity.num_methods) return entity.num_methods * 2;
  return 0;
}

function buildReactFlowData(model, summary, focusModule, onOpenEntity) {
  const calls = model?.relations?.calls || [];
  const cycles = summary?.graph?.cycles || [];
  const hotspots = summary?.hotspots || [];
  const smells = summary?.smells || {};

  // Build layer map
  const layerOf = {};
  for (const e of model?.entities?.controllers || []) layerOf[e.name] = 'ctrl';
  for (const e of model?.entities?.services || []) layerOf[e.name] = 'svc';
  for (const e of model?.entities?.repositories || []) layerOf[e.name] = 'repo';
  for (const e of model?.entities?.dtos || []) layerOf[e.name] = 'dto';

  // Compute degree (connections)
  const degree = {};
  for (const c of calls) {
    if (!layerOf[c.from] || !layerOf[c.to]) continue;
    degree[c.from] = (degree[c.from] || 0) + 1;
    degree[c.to] = (degree[c.to] || 0) + 1;
  }

  // Filter nodes for focus mode
  let nodesToShow = Object.keys(degree);
  if (focusModule && layerOf[focusModule]) {
    const directDeps = new Set([focusModule]);
    for (const c of calls) {
      if (c.from === focusModule) directDeps.add(c.to);
      if (c.to === focusModule) directDeps.add(c.from);
    }
    nodesToShow = Array.from(directDeps);
  }

  // Build nodes
  const nodes = nodesToShow.map((name, index) => {
    const entity = findEntityByName(model, name);
    const layer = layerOf[name];
    const complexity = getNodeComplexity(entity);
    const entitySmells = findSmellsForEntity(smells, name);
    
    // Position nodes in a circular layout (will be improved by ReactFlow layout algorithms)
    const angle = (index / nodesToShow.length) * 2 * Math.PI;
    const radius = 300;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * radius;

    return {
      id: name,
      type: 'custom',
      position: { x, y },
      data: {
        label: name,
        layer,
        complexity,
        isInCycle: isInCycle(cycles, name),
        isHotspot: isHotspot(hotspots, name),
        smellCount: entitySmells.length,
        onClick: () => onOpenEntity && onOpenEntity(entity),
      },
    };
  });

  // Build edges
  const edges = calls
    .filter((c) => nodesToShow.includes(c.from) && nodesToShow.includes(c.to))
    .map((c, index) => {
      const isCycleEdge = cycles.some(
        (cycle) => cycle.includes(c.from) && cycle.includes(c.to)
      );

      return {
        id: `${c.from}-${c.to}-${index}`,
        source: c.from,
        target: c.to,
        animated: isCycleEdge,
        style: {
          stroke: isCycleEdge ? '#dc2626' : '#94a3b8',
          strokeWidth: isCycleEdge ? 3 : 2,
        },
        markerEnd: {
          type: MarkerType.ArrowClosed,
          color: isCycleEdge ? '#dc2626' : '#94a3b8',
        },
      };
    });

  return { nodes, edges };
}

// ─── Helper Functions ────────────────────────────────────────────────────────

// Categorize complexity (pure function, no need to memoize)
function getComplexityCategory(complexity) {
  if (complexity < 10) return 'low';
  if (complexity < 25) return 'medium';
  return 'high';
}

// Categorize smell count (pure function, no need to memoize)
function getSmellCategory(smellCount) {
  if (smellCount === 0) return 'none';
  if (smellCount <= 2) return 'few';
  return 'many';
}

// ─── Main Component ──────────────────────────────────────────────────────────

function ReactFlowGraphInner({ model, summary, onOpenEntity }) {
  const focusModule = useDashboardStore((state) => state.focusModule);
  const isDark = useDashboardStore((state) => state.theme === 'dark');
  const { getNodes, fitView } = useReactFlow();
  const [showFilters, setShowFilters] = useState(false);
  const [showExport, setShowExport] = useState(false);
  const [layoutType, setLayoutType] = useState('hierarchical'); // hierarchical, layer, circular
  
  // Search state (NEW)
  const [searchTerm, setSearchTerm] = useState('');
  const [searchResults, setSearchResults] = useState([]);
  const [currentSearchIndex, setCurrentSearchIndex] = useState(0);
  
  // Debounced search term for performance (300ms delay)
  const debouncedSearchTerm = useDebounce(searchTerm, 300);
  
  // Layer filters (existing)
  const [layerFilter, setLayerFilter] = useState({
    ctrl: true,
    svc: true,
    repo: true,
    dto: true,
  });
  
  // Advanced filters (NEW)
  const [advancedFilters, setAdvancedFilters] = useState({
    complexity: { low: true, medium: true, high: true },
    smells: { none: true, few: true, many: true },
    hotspots: null, // null = show all, true = only hotspots, false = only non-hotspots
    cycles: null, // null = show all, true = only in cycles, false = only not in cycles
  });

  // Export functions
  const downloadImage = useCallback((dataUrl, filename) => {
    const a = document.createElement('a');
    a.setAttribute('download', filename);
    a.setAttribute('href', dataUrl);
    a.click();
  }, []);

  const onExportPNG = useCallback(() => {
    const nodesBounds = getNodesBounds(getNodes());
    const viewport = getViewportForBounds(
      nodesBounds,
      1920, // width
      1080, // height
      0.5,  // minZoom
      2,    // maxZoom
      0.1   // padding
    );

    const viewportElement = document.querySelector('.react-flow__viewport');
    
    if (!viewportElement) {
      console.error('Viewport element not found');
      return;
    }

    toPng(viewportElement, {
      backgroundColor: isDark ? '#0f172a' : '#f8fafc',
      width: 1920,
      height: 1080,
      style: {
        width: '1920px',
        height: '1080px',
        transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
      },
    }).then((dataUrl) => {
      downloadImage(dataUrl, 'architecture-graph.png');
    }).catch((error) => {
      console.error('Error exporting PNG:', error);
    });
  }, [getNodes, downloadImage, isDark]);

  const onExportSVG = useCallback(() => {
    const nodesBounds = getNodesBounds(getNodes());
    const viewport = getViewportForBounds(
      nodesBounds,
      1920,
      1080,
      0.5,
      2,
      0.1
    );

    const viewportElement = document.querySelector('.react-flow__viewport');
    
    if (!viewportElement) {
      console.error('Viewport element not found');
      return;
    }

    toSvg(viewportElement, {
      backgroundColor: isDark ? '#0f172a' : '#f8fafc',
      width: 1920,
      height: 1080,
      style: {
        width: '1920px',
        height: '1080px',
        transform: `translate(${viewport.x}px, ${viewport.y}px) scale(${viewport.zoom})`,
      },
    }).then((dataUrl) => {
      downloadImage(dataUrl, 'architecture-graph.svg');
    }).catch((error) => {
      console.error('Error exporting SVG:', error);
    });
  }, [getNodes, downloadImage, isDark]);

  // Search functions (NEW - optimized with debounce)
  const handleSearchInput = useCallback((term) => {
    setSearchTerm(term);
    if (!term.trim()) {
      setSearchResults([]);
      setCurrentSearchIndex(0);
    }
  }, []);

  // Process debounced search (runs 300ms after user stops typing)
  useEffect(() => {
    if (!debouncedSearchTerm.trim()) {
      setSearchResults([]);
      setCurrentSearchIndex(0);
      return;
    }
    
    const results = nodes.filter(node => {
      const label = node.data.label?.toLowerCase() || '';
      const layer = node.data.layer?.toLowerCase() || '';
      const searchLower = debouncedSearchTerm.toLowerCase();
      
      return label.includes(searchLower) || layer.includes(searchLower);
    });
    
    setSearchResults(results);
    setCurrentSearchIndex(0);
    
    // Zoom to first result
    if (results.length > 0) {
      fitView({
        nodes: [results[0]],
        duration: 500,
        padding: 0.3,
        maxZoom: 1.5,
      });
    }
  }, [debouncedSearchTerm, nodes, fitView]);

  const goToNextResult = useCallback(() => {
    if (searchResults.length === 0) return;
    
    const nextIndex = (currentSearchIndex + 1) % searchResults.length;
    setCurrentSearchIndex(nextIndex);
    
    fitView({
      nodes: [searchResults[nextIndex]],
      duration: 500,
      padding: 0.3,
      maxZoom: 1.5,
    });
  }, [searchResults, currentSearchIndex, fitView]);

  const goToPrevResult = useCallback(() => {
    if (searchResults.length === 0) return;
    
    const prevIndex = currentSearchIndex === 0 
      ? searchResults.length - 1 
      : currentSearchIndex - 1;
    setCurrentSearchIndex(prevIndex);
    
    fitView({
      nodes: [searchResults[prevIndex]],
      duration: 500,
      padding: 0.3,
      maxZoom: 1.5,
    });
  }, [searchResults, currentSearchIndex, fitView]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
    setSearchResults([]);
    setCurrentSearchIndex(0);
  }, []);

  // Build graph data
  const { nodes: initialNodes, edges: initialEdges } = useMemo(
    () => buildReactFlowData(model, summary, focusModule, onOpenEntity),
    [model, summary, focusModule, onOpenEntity]
  );

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  // Apply layout when layout type changes
  useEffect(() => {
    let layoutedNodes;
    
    switch (layoutType) {
      case 'hierarchical':
        const { nodes: hierarchicalNodes } = getLayoutedElements(
          initialNodes,
          initialEdges,
          'TB'
        );
        layoutedNodes = hierarchicalNodes;
        break;
      case 'layer':
        layoutedNodes = getLayerBasedLayout(initialNodes);
        break;
      case 'circular':
        layoutedNodes = getForceDirectedLayout(initialNodes, initialEdges);
        break;
      default:
        layoutedNodes = initialNodes;
    }
    
    setNodes(layoutedNodes);
  }, [layoutType, initialNodes, initialEdges, setNodes]);

  // Apply layer filters AND advanced filters
  const filteredNodes = useMemo(() => {
    return nodes.filter((node) => {
      // Layer filter
      if (!layerFilter[node.data.layer]) return false;
      
      // Complexity filter
      const complexityCat = getComplexityCategory(node.data.complexity || 0);
      if (!advancedFilters.complexity[complexityCat]) return false;
      
      // Smell filter
      const smellCat = getSmellCategory(node.data.smellCount || 0);
      if (!advancedFilters.smells[smellCat]) return false;
      
      // Hotspot filter
      if (advancedFilters.hotspots !== null) {
        if (advancedFilters.hotspots && !node.data.isHotspot) return false;
        if (!advancedFilters.hotspots && node.data.isHotspot) return false;
      }
      
      // Cycle filter
      if (advancedFilters.cycles !== null) {
        if (advancedFilters.cycles && !node.data.isInCycle) return false;
        if (!advancedFilters.cycles && node.data.isInCycle) return false;
      }
      
      return true;
    });
  }, [nodes, layerFilter, advancedFilters, getComplexityCategory, getSmellCategory]);

  const filteredEdges = useMemo(() => {
    const visibleNodeIds = new Set(filteredNodes.map((n) => n.id));
    return edges.filter((edge) =>
      visibleNodeIds.has(edge.source) && visibleNodeIds.has(edge.target)
    );
  }, [edges, filteredNodes]);

  // Add search highlighting to filtered nodes (NEW)
  const highlightedNodes = useMemo(() => {
    if (searchResults.length === 0) {
      return filteredNodes;
    }
    
    const searchNodeIds = new Set(searchResults.map(n => n.id));
    const currentNodeId = searchResults[currentSearchIndex]?.id;
    
    return filteredNodes.map(node => {
      const isSearchResult = searchNodeIds.has(node.id);
      const isCurrentResult = node.id === currentNodeId;
      
      if (!isSearchResult) {
        return node;
      }
      
      return {
        ...node,
        style: {
          ...node.style,
          boxShadow: isCurrentResult
            ? '0 0 30px 6px rgba(59, 130, 246, 0.9)' // Bright blue for current
            : '0 0 20px 4px rgba(59, 130, 246, 0.5)', // Lighter blue for other results
          zIndex: isCurrentResult ? 1000 : 999,
        },
      };
    });
  }, [filteredNodes, searchResults, currentSearchIndex]);

  const toggleLayerFilter = useCallback((layer) => {
    setLayerFilter((prev) => ({ ...prev, [layer]: !prev[layer] }));
  }, []);

  const toggleAdvancedFilter = useCallback((category, value) => {
    setAdvancedFilters((prev) => ({
      ...prev,
      [category]: { ...prev[category], [value]: !prev[category][value] },
    }));
  }, []);

  const toggleBooleanFilter = useCallback((category) => {
    setAdvancedFilters((prev) => {
      const current = prev[category];
      // Cycle through: null → true → false → null
      const next = current === null ? true : current === true ? false : null;
      return { ...prev, [category]: next };
    });
  }, []);

  const resetFilters = useCallback(() => {
    setLayerFilter({ ctrl: true, svc: true, repo: true, dto: true });
    setAdvancedFilters({
      complexity: { low: true, medium: true, high: true },
      smells: { none: true, few: true, many: true },
      hotspots: null,
      cycles: null,
    });
  }, []);

  return (
    <div className="relative w-full h-[600px] bg-slate-50 dark:bg-slate-900 rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
      <ReactFlow
        nodes={highlightedNodes}
        edges={filteredEdges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-left"
        minZoom={0.1}
        maxZoom={2}
        defaultViewport={{ x: 0, y: 0, zoom: 0.8 }}
      >
        <Background variant={BackgroundVariant.Dots} gap={16} size={1} />
        <Controls />
        <MiniMap
          nodeColor={(node) => {
            const layerColors = {
              ctrl: '#2563eb',
              svc: '#7c3aed',
              repo: '#059669',
              dto: '#f59e0b',
            };
            return layerColors[node.data.layer] || '#94a3b8';
          }}
          maskColor="rgba(0, 0, 0, 0.1)"
        />

        {/* Filter Panel */}
        <Panel position="top-right" className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 m-2 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <FunnelIcon className="w-4 h-4" />
            Filters
          </button>

          {showFilters && (
            <div className="mt-3 space-y-3 min-w-[200px] max-h-[500px] overflow-y-auto">
              {/* Layer Filters */}
              <div>
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Layers
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layerFilter.ctrl}
                      onChange={() => toggleLayerFilter('ctrl')}
                      className="rounded"
                    />
                    <span className="text-blue-600 font-medium">Controllers</span>
                    <span className="text-xs text-slate-500">
                      ({nodes.filter((n) => n.data.layer === 'ctrl').length})
                    </span>
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layerFilter.svc}
                      onChange={() => toggleLayerFilter('svc')}
                      className="rounded"
                    />
                    <span className="text-purple-600 font-medium">Services</span>
                    <span className="text-xs text-slate-500">
                      ({nodes.filter((n) => n.data.layer === 'svc').length})
                    </span>
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layerFilter.repo}
                      onChange={() => toggleLayerFilter('repo')}
                      className="rounded"
                    />
                    <span className="text-green-600 font-medium">Repositories</span>
                    <span className="text-xs text-slate-500">
                      ({nodes.filter((n) => n.data.layer === 'repo').length})
                    </span>
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={layerFilter.dto}
                      onChange={() => toggleLayerFilter('dto')}
                      className="rounded"
                    />
                    <span className="text-amber-600 font-medium">DTOs</span>
                    <span className="text-xs text-slate-500">
                      ({nodes.filter((n) => n.data.layer === 'dto').length})
                    </span>
                  </label>
                </div>
              </div>

              {/* Complexity Filters */}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Complexity
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={advancedFilters.complexity.low}
                      onChange={() => toggleAdvancedFilter('complexity', 'low')}
                      className="rounded"
                    />
                    <span className="text-slate-600 dark:text-slate-400">Low (&lt;10)</span>
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={advancedFilters.complexity.medium}
                      onChange={() => toggleAdvancedFilter('complexity', 'medium')}
                      className="rounded"
                    />
                    <span className="text-slate-600 dark:text-slate-400">Medium (10-24)</span>
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={advancedFilters.complexity.high}
                      onChange={() => toggleAdvancedFilter('complexity', 'high')}
                      className="rounded"
                    />
                    <span className="text-slate-600 dark:text-slate-400">High (≥25)</span>
                  </label>
                </div>
              </div>

              {/* Smell Filters */}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Code Smells
                </div>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={advancedFilters.smells.none}
                      onChange={() => toggleAdvancedFilter('smells', 'none')}
                      className="rounded"
                    />
                    <span className="text-slate-600 dark:text-slate-400">None (0)</span>
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={advancedFilters.smells.few}
                      onChange={() => toggleAdvancedFilter('smells', 'few')}
                      className="rounded"
                    />
                    <span className="text-slate-600 dark:text-slate-400">Few (1-2)</span>
                  </label>

                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={advancedFilters.smells.many}
                      onChange={() => toggleAdvancedFilter('smells', 'many')}
                      className="rounded"
                    />
                    <span className="text-slate-600 dark:text-slate-400">Many (≥3)</span>
                  </label>
                </div>
              </div>

              {/* Boolean Filters */}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
                <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                  Special
                </div>
                <div className="space-y-1">
                  <button
                    onClick={() => toggleBooleanFilter('hotspots')}
                    className={`w-full text-left px-2 py-1 rounded text-sm ${
                      advancedFilters.hotspots === true
                        ? 'bg-amber-100 dark:bg-amber-900 text-amber-700 dark:text-amber-300'
                        : advancedFilters.hotspots === false
                        ? 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {advancedFilters.hotspots === null && '🔥 Hotspots (All)'}
                    {advancedFilters.hotspots === true && '🔥 Hotspots Only'}
                    {advancedFilters.hotspots === false && '🔥 Exclude Hotspots'}
                  </button>

                  <button
                    onClick={() => toggleBooleanFilter('cycles')}
                    className={`w-full text-left px-2 py-1 rounded text-sm ${
                      advancedFilters.cycles === true
                        ? 'bg-red-100 dark:bg-red-900 text-red-700 dark:text-red-300'
                        : advancedFilters.cycles === false
                        ? 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-400'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {advancedFilters.cycles === null && '🔄 Cycles (All)'}
                    {advancedFilters.cycles === true && '🔄 In Cycles Only'}
                    {advancedFilters.cycles === false && '🔄 Exclude Cycles'}
                  </button>
                </div>
              </div>

              {/* Reset Button */}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
                <button
                  onClick={resetFilters}
                  className="w-full px-3 py-2 text-sm bg-slate-100 dark:bg-slate-700 text-slate-700 dark:text-slate-300 rounded hover:bg-slate-200 dark:hover:bg-slate-600 transition-colors"
                >
                  Reset All Filters
                </button>
              </div>

              {/* Stats */}
              <div className="border-t border-slate-200 dark:border-slate-700 pt-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Showing {filteredNodes.length} of {nodes.length} nodes
                </div>
              </div>
            </div>
          )}
        </Panel>

        {/* Layout Selector Panel */}
        <Panel position="top-left" className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 m-2 border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Layout
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setLayoutType('hierarchical')}
              className={`p-2 rounded transition-colors ${
                layoutType === 'hierarchical'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
              title="Hierarchical (Top-Down)"
            >
              <Bars3BottomLeftIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setLayoutType('layer')}
              className={`p-2 rounded transition-colors ${
                layoutType === 'layer'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
              title="Layer-based (Controllers → Services → Repos)"
            >
              <CircleStackIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setLayoutType('circular')}
              className={`p-2 rounded transition-colors ${
                layoutType === 'circular'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
              }`}
              title="Circular (Force-directed)"
            >
              <Squares2X2Icon className="w-4 h-4" />
            </button>
          </div>
          <div className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            {layoutType === 'hierarchical' && 'Top-down flow'}
            {layoutType === 'layer' && 'Organized by layers'}
            {layoutType === 'circular' && 'Evenly distributed'}
          </div>
        </Panel>

        {/* Search Panel (NEW) */}
        <Panel position="top-center" className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 m-2 border border-slate-200 dark:border-slate-700">
          <div className="flex items-center gap-2 min-w-[300px]">
            <div className="flex-1 relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => handleSearchInput(e.target.value)}
                placeholder="Search nodes..."
                className="w-full pl-9 pr-8 py-2 text-sm bg-slate-50 dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 dark:text-white"
              />
              {searchTerm && (
                <button
                  onClick={clearSearch}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-slate-200 dark:hover:bg-slate-700 rounded"
                >
                  <XMarkIcon className="w-4 h-4 text-slate-500" />
                </button>
              )}
            </div>
            
            {searchResults.length > 0 && (
              <div className="flex items-center gap-1">
                <span className="text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                  {currentSearchIndex + 1} / {searchResults.length}
                </span>
                <button
                  onClick={goToPrevResult}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
                  title="Previous result"
                >
                  <ChevronLeftIcon className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                </button>
                <button
                  onClick={goToNextResult}
                  className="p-1.5 hover:bg-slate-100 dark:hover:bg-slate-700 rounded transition-colors"
                  title="Next result"
                >
                  <ChevronRightIcon className="w-4 h-4 text-slate-700 dark:text-slate-300" />
                </button>
              </div>
            )}
          </div>
        </Panel>

        {/* Export Panel */}
        <Panel position="bottom-center" className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 m-2 border border-slate-200 dark:border-slate-700">
          <button
            onClick={() => setShowExport(!showExport)}
            className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            <DocumentArrowDownIcon className="w-4 h-4" />
            Export
          </button>

          {showExport && (
            <div className="mt-3 space-y-2 min-w-[120px]">
              <button
                onClick={onExportPNG}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm bg-blue-600 text-white rounded hover:bg-blue-700 transition-colors"
              >
                <PhotoIcon className="w-4 h-4" />
                <span>PNG</span>
              </button>
              <button
                onClick={onExportSVG}
                className="w-full flex items-center gap-2 px-3 py-2 text-sm bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
              >
                <DocumentArrowDownIcon className="w-4 h-4" />
                <span>SVG</span>
              </button>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-2 pt-2 border-t border-slate-200 dark:border-slate-700">
                1920x1080px
              </div>
            </div>
          )}
        </Panel>

        {/* Legend Panel */}
        <Panel position="bottom-right" className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 m-2 border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Legend
          </div>
          <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-red-500 rounded-full"></div>
              <span>In Cycle</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-amber-500 rounded-full"></div>
              <span>Hotspot 🔥</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
              <span>Has Smells ⚠</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-slate-400"></div>
              <span>Call dependency</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-2 bg-red-600"></div>
              <span>Cycle edge (animated)</span>
            </div>
          </div>
        </Panel>

        {/* Stats Panel */}
        <Panel position="bottom-left" className="bg-white dark:bg-slate-800 rounded-lg shadow-lg p-3 m-2 border border-slate-200 dark:border-slate-700">
          <div className="text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
            Graph Stats
          </div>
          <div className="space-y-0.5 text-xs text-slate-600 dark:text-slate-400">
            <div>Nodes: {filteredNodes.length}</div>
            <div>Edges: {filteredEdges.length}</div>
            <div>Cycles: {(summary?.graph?.cycles || []).length}</div>
            <div>Hotspots: {(summary?.hotspots || []).length}</div>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
}

// Wrapper component to provide ReactFlow context
export function ReactFlowGraph(props) {
  return (
    <ReactFlow
      nodes={[]}
      edges={[]}
      fitView
    >
      <ReactFlowGraphInner {...props} />
    </ReactFlow>
  );
}
