import React, { useState, useMemo } from 'react';
import {
  ExclamationTriangleIcon,
  FireIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  XMarkIcon,
  ChevronDownIcon,
  ChevronRightIcon,
  ArrowTrendingUpIcon,
} from '@heroicons/react/24/outline';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend, BarChart, Bar, CartesianGrid, XAxis, YAxis } from 'recharts';

// ─── Constants ────────────────────────────────────────────────────────────────

const SEVERITY_COLORS = {
  critical: { bg: 'bg-red-100 dark:bg-red-950/30', border: 'border-red-300 dark:border-red-800', text: 'text-red-700 dark:text-red-300', badge: 'bg-red-600 text-white', chart: '#ef4444' },
  high: { bg: 'bg-orange-100 dark:bg-orange-950/30', border: 'border-orange-300 dark:border-orange-800', text: 'text-orange-700 dark:text-orange-300', badge: 'bg-orange-600 text-white', chart: '#f97316' },
  medium: { bg: 'bg-amber-100 dark:bg-amber-950/30', border: 'border-amber-300 dark:border-amber-800', text: 'text-amber-700 dark:text-amber-300', badge: 'bg-amber-600 text-white', chart: '#f59e0b' },
  low: { bg: 'bg-yellow-100 dark:bg-yellow-950/30', border: 'border-yellow-300 dark:border-yellow-800', text: 'text-yellow-700 dark:text-yellow-300', badge: 'bg-yellow-600 text-white', chart: '#eab308' },
};

const SMELL_TYPE_LABELS = {
  'god_class': 'God Class',
  'feature_envy': 'Feature Envy',
  'data_class': 'Data Class',
  'long_method': 'Método Largo',
  'large_class': 'Clase Grande',
  'shotgun_surgery': 'Shotgun Surgery',
  'divergent_change': 'Divergent Change',
  'lazy_class': 'Clase Perezosa',
  'middle_man': 'Middle Man',
  'inappropriate_intimacy': 'Intimidad Inapropiada',
};

const SEVERITY_ORDER = ['critical', 'high', 'medium', 'low'];

// ─── Smell Card Component ─────────────────────────────────────────────────────

function SmellCard({ smell, onEntityClick }) {
  const [expanded, setExpanded] = useState(false);
  const severityConfig = SEVERITY_COLORS[smell.severity] || SEVERITY_COLORS.low;
  
  const smellTypeLabel = SMELL_TYPE_LABELS[smell.smell_type] || smell.smell_type || 'Unknown';
  
  // Extract entity name from different formats
  const entityName = smell.entity || 
    (Array.isArray(smell.entities) && smell.entities.length > 0 ? smell.entities[0].name || smell.entities[0] : null) ||
    smell.name || 
    'Unknown Entity';
  
  return (
    <div className={`rounded-xl border ${severityConfig.border} ${severityConfig.bg} p-4 transition-all hover:shadow-md`}>
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setExpanded(!expanded)}
              className="flex items-center gap-2 text-sm font-semibold text-slate-900 hover:underline dark:text-slate-100"
            >
              {expanded ? (
                <ChevronDownIcon className="h-4 w-4" />
              ) : (
                <ChevronRightIcon className="h-4 w-4" />
              )}
              <span>{entityName}</span>
            </button>
            {smell.method && (
              <span className="text-xs text-slate-500 dark:text-slate-400">
                → {smell.method}
              </span>
            )}
          </div>
          
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${severityConfig.badge}`}>
              {smell.severity}
            </span>
            <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-700 dark:text-slate-300">
              {smellTypeLabel}
            </span>
            {smell.layer && (
              <span className="rounded-full bg-indigo-100 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/30 dark:text-indigo-300">
                {smell.layer}
              </span>
            )}
          </div>
        </div>
        
        <div className="flex flex-col items-end gap-1">
          {smell.impact_score && (
            <div className="flex items-center gap-1 text-sm font-bold text-slate-700 dark:text-slate-300">
              <ArrowTrendingUpIcon className="h-4 w-4" />
              <span>{smell.impact_score.toFixed(1)}</span>
            </div>
          )}
        </div>
      </div>
      
      {/* Expanded Details */}
      {expanded && (
        <div className="mt-4 space-y-3 border-t border-slate-300 pt-4 dark:border-slate-700">
          {smell.description && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Descripción
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {smell.description}
              </p>
            </div>
          )}
          
          {smell.reason && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Razón
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {smell.reason}
              </p>
            </div>
          )}
          
          {smell.recommendation && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Recomendación
              </p>
              <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">
                {smell.recommendation}
              </p>
            </div>
          )}
          
          {smell.metrics && Object.keys(smell.metrics).length > 0 && (
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                Métricas
              </p>
              <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-3">
                {Object.entries(smell.metrics).map(([key, value]) => (
                  <div key={key} className="rounded-lg bg-white/50 p-2 dark:bg-slate-900/50">
                    <p className="text-xs text-slate-500 dark:text-slate-400">{key}</p>
                    <p className="text-sm font-bold text-slate-900 dark:text-slate-100">{value}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          {onEntityClick && entityName && entityName !== 'Unknown Entity' && (
            <button
              onClick={() => onEntityClick(entityName)}
              className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
            >
              Ver detalles de {entityName} →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

// ─── Severity Distribution Chart ──────────────────────────────────────────────

function SeverityDistributionChart({ smells }) {
  const data = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    smells.forEach(smell => {
      const sev = smell.severity || 'low';
      if (counts[sev] !== undefined) {
        counts[sev]++;
      }
    });
    
    return SEVERITY_ORDER
      .map(sev => ({
        name: sev.charAt(0).toUpperCase() + sev.slice(1),
        value: counts[sev],
        color: SEVERITY_COLORS[sev].chart,
      }))
      .filter(item => item.value > 0);
  }, [smells]);
  
  if (data.length === 0) {
    return null;
  }
  
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
        Distribución por Severidad
      </h3>
      <ResponsiveContainer width="100%" height={250}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ name, value }) => `${name}: ${value}`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="value"
          >
            {data.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip />
          <Legend />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Smell Type Distribution Chart ────────────────────────────────────────────

function SmellTypeDistributionChart({ smells }) {
  const data = useMemo(() => {
    const counts = {};
    smells.forEach(smell => {
      const type = smell.smell_type || 'unknown';
      counts[type] = (counts[type] || 0) + 1;
    });
    
    return Object.entries(counts)
      .map(([type, count]) => ({
        name: SMELL_TYPE_LABELS[type] || type,
        count,
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10); // Top 10
  }, [smells]);
  
  if (data.length === 0) {
    return null;
  }
  
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h3 className="mb-4 text-sm font-semibold text-slate-700 dark:text-slate-300">
        Top 10 Tipos de Smells
      </h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={data} layout="horizontal">
          <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
          <XAxis type="number" />
          <YAxis dataKey="name" type="category" width={120} tick={{ fontSize: 12 }} />
          <Tooltip />
          <Bar dataKey="count" fill="#6366f1" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

// ─── Filters Component ────────────────────────────────────────────────────────

function SmellFilters({ filters, onFilterChange, availableLayers, availableTypes }) {
  const [showFilters, setShowFilters] = useState(false);
  
  return (
    <div className="space-y-3">
      {/* Search and Filter Toggle */}
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-[200px]">
          <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar smells..."
            value={filters.search}
            onChange={(e) => onFilterChange({ search: e.target.value })}
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-4 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
          />
        </div>
        
        <button
          onClick={() => setShowFilters(!showFilters)}
          className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <FunnelIcon className="h-4 w-4" />
          Filtros
          {(filters.severity !== 'all' || filters.layer !== 'all' || filters.smellType !== 'all') && (
            <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-xs font-semibold text-white">
              {[filters.severity !== 'all', filters.layer !== 'all', filters.smellType !== 'all'].filter(Boolean).length}
            </span>
          )}
        </button>
        
        {(filters.search || filters.severity !== 'all' || filters.layer !== 'all' || filters.smellType !== 'all') && (
          <button
            onClick={() => onFilterChange({ search: '', severity: 'all', layer: 'all', smellType: 'all' })}
            className="inline-flex items-center gap-1 text-sm font-medium text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100"
          >
            <XMarkIcon className="h-4 w-4" />
            Limpiar
          </button>
        )}
      </div>
      
      {/* Filter Options */}
      {showFilters && (
        <div className="grid gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-900/50 sm:grid-cols-3">
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Severidad
            </label>
            <select
              aria-label="Filter by severity"
              value={filters.severity}
              onChange={(e) => onFilterChange({ severity: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">Todas</option>
              <option value="critical">Crítico</option>
              <option value="high">Alto</option>
              <option value="medium">Medio</option>
              <option value="low">Bajo</option>
            </select>
          </div>
          
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Capa
            </label>
            <select
              aria-label="Filter by layer"
              value={filters.layer}
              onChange={(e) => onFilterChange({ layer: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">Todas</option>
              {availableLayers.map(layer => (
                <option key={layer} value={layer}>{layer}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
              Tipo de Smell
            </label>
            <select
              aria-label="Filter by smell type"
              value={filters.smellType}
              onChange={(e) => onFilterChange({ smellType: e.target.value })}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">Todos</option>
              {availableTypes.map(type => (
                <option key={type} value={type}>
                  {SMELL_TYPE_LABELS[type] || type}
                </option>
              ))}
            </select>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Main Risks Panel Component ───────────────────────────────────────────────

export function RisksPanel({ model, summary, onOpenEntity }) {
  const [filters, setFilters] = useState({
    search: '',
    severity: 'all',
    layer: 'all',
    smellType: 'all',
  });
  
  const handleFilterChange = (updates) => {
    setFilters(prev => ({ ...prev, ...updates }));
  };
  
  // Extract smells from model
  const allSmells = useMemo(() => {
    const smells = [];
    
    // From smell_analysis if available (Priority 2 implementation)
    if (model?.smell_analysis?.all_smells) {
      smells.push(...model.smell_analysis.all_smells);
    }
    
    // From legacy summary.smells.allDetected
    if (summary?.smells?.allDetected) {
      smells.push(...summary.smells.allDetected);
    }
    
    // Fallback: build from legacy smell types
    if (smells.length === 0 && summary?.smells) {
      const legacySmells = summary.smells;
      ['fatControllers', 'fatServices', 'godClasses', 'otherHeavy', 'unstableEntities', 'layerViolations'].forEach(key => {
        if (legacySmells[key] && Array.isArray(legacySmells[key])) {
          legacySmells[key].forEach(smell => {
            smells.push({
              ...smell,
              smell_type: key,
              severity: smell.severity || 'medium',
            });
          });
        }
      });
    }
    
    return smells;
  }, [model, summary]);
  
  // Filter smells
  const filteredSmells = useMemo(() => {
    return allSmells.filter(smell => {
      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        const matchesEntity = smell.entity?.toLowerCase().includes(searchLower);
        const matchesMethod = smell.method?.toLowerCase().includes(searchLower);
        const matchesDescription = smell.description?.toLowerCase().includes(searchLower);
        if (!matchesEntity && !matchesMethod && !matchesDescription) {
          return false;
        }
      }
      
      // Severity filter
      if (filters.severity !== 'all' && smell.severity !== filters.severity) {
        return false;
      }
      
      // Layer filter
      if (filters.layer !== 'all' && smell.layer !== filters.layer) {
        return false;
      }
      
      // Smell type filter
      if (filters.smellType !== 'all' && smell.smell_type !== filters.smellType) {
        return false;
      }
      
      return true;
    });
  }, [allSmells, filters]);
  
  // Sort by severity
  const sortedSmells = useMemo(() => {
    return [...filteredSmells].sort((a, b) => {
      const severityA = SEVERITY_ORDER.indexOf(a.severity);
      const severityB = SEVERITY_ORDER.indexOf(b.severity);
      return severityA - severityB;
    });
  }, [filteredSmells]);
  
  // Extract unique layers and types for filters
  const availableLayers = useMemo(() => {
    return [...new Set(allSmells.map(s => s.layer).filter(Boolean))].sort();
  }, [allSmells]);
  
  const availableTypes = useMemo(() => {
    return [...new Set(allSmells.map(s => s.smell_type).filter(Boolean))].sort();
  }, [allSmells]);
  
  // Statistics
  const stats = useMemo(() => {
    const counts = { critical: 0, high: 0, medium: 0, low: 0 };
    allSmells.forEach(smell => {
      const sev = smell.severity || 'low';
      if (counts[sev] !== undefined) {
        counts[sev]++;
      }
    });
    return counts;
  }, [allSmells]);
  
  return (
    <div id="risks" className="space-y-6 scroll-mt-20">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-gradient-to-br from-red-500 to-orange-500 p-3 shadow-lg">
          <ExclamationTriangleIcon className="h-6 w-6 text-white" />
        </div>
        <div>
          <h2 className="text-2xl font-black text-slate-900 dark:text-white">
            Riesgos & Smells
          </h2>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Análisis detallado de code smells y puntos de riesgo arquitectónicos
          </p>
        </div>
      </div>
      
      {/* Summary Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {SEVERITY_ORDER.map(sev => {
          const config = SEVERITY_COLORS[sev];
          const count = stats[sev];
          return (
            <div
              key={sev}
              className={`rounded-xl border ${config.border} ${config.bg} p-4`}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-600 dark:text-slate-400">
                  {sev}
                </span>
                <FireIcon className="h-5 w-5 text-slate-400" />
              </div>
              <p className={`mt-2 text-3xl font-black ${config.text}`}>
                {count}
              </p>
            </div>
          );
        })}
      </div>
      
      {/* Charts */}
      {allSmells.length > 0 && (
        <div className="grid gap-6 lg:grid-cols-2">
          <SeverityDistributionChart smells={allSmells} />
          <SmellTypeDistributionChart smells={allSmells} />
        </div>
      )}
      
      {/* Filters */}
      <SmellFilters
        filters={filters}
        onFilterChange={handleFilterChange}
        availableLayers={availableLayers}
        availableTypes={availableTypes}
      />
      
      {/* Smells List */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">
            Smells Detectados
            <span className="ml-2 text-sm font-normal text-slate-500 dark:text-slate-400">
              ({sortedSmells.length} de {allSmells.length})
            </span>
          </h3>
        </div>
        
        {sortedSmells.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-slate-50 p-8 text-center dark:border-slate-800 dark:bg-slate-900/50">
            <FireIcon className="mx-auto h-12 w-12 text-slate-300 dark:text-slate-700" />
            <p className="mt-4 text-sm font-medium text-slate-600 dark:text-slate-400">
              {allSmells.length === 0 
                ? '✅ No se detectaron smells arquitectónicos' 
                : 'No hay smells que coincidan con los filtros aplicados'}
            </p>
          </div>
        ) : (
          <div className="grid gap-4 lg:grid-cols-2">
            {sortedSmells.map((smell, idx) => {
              const entityName = smell.entity || 
                (Array.isArray(smell.entities) && smell.entities.length > 0 ? smell.entities[0].name || smell.entities[0] : null) ||
                smell.name || 
                'unknown';
              return (
                <SmellCard
                  key={`${entityName}-${smell.smell_type}-${idx}`}
                  smell={smell}
                  onEntityClick={onOpenEntity}
                />
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
