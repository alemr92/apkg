import type { Summary } from '@/types';

// ─── Raw Summary Types (from API) ─────────────────────────────────────────────

interface RawArchitectureData {
  has_enriched_analysis?: boolean;
  score?: any;
  smells?: any;
  smells_new?: any;
  insights?: any[];
  insights_new?: any;
  entity_insights?: any[];
  layer_narrative?: any[];
  hotspots?: any[];
  graph?: any;
  heavy_classes?: any[];
  module_map?: any[];
  context_map?: any[];
}

interface RawSummary {
  overview?: {
    project_name?: string;
  };
  architecture?: RawArchitectureData;
  risks?: any[];
}

// ─── Normalize Summary ────────────────────────────────────────────────────────

export function normalizeSummary(raw?: RawSummary | null): Summary {
  // If no data, return empty but valid structure
  if (!raw || typeof raw !== 'object') {
    return createEmptySummary();
  }

  const arch = raw.architecture || {};
  
  // Check for enriched analysis data (new format with architecture_analysis)
  const hasEnriched = arch.has_enriched_analysis === true;
  
  // Use enriched data if available, otherwise fallback to old format
  const score = hasEnriched ? arch.score || {} : (arch.score || {});
  const smells = hasEnriched ? (arch.smells_new || {}) : (arch.smells || {});
  const insightsData = hasEnriched ? (arch.insights_new || {}) : {};
  const insights = hasEnriched 
    ? (insightsData.all || []) 
    : (Array.isArray(arch.insights) ? arch.insights : []);
  
  const graph = hasEnriched ? (arch.graph || {}) : (arch.graph || {});

  return {
    projectName: raw.overview?.project_name || '',
    has_enriched_analysis: hasEnriched,

    score: {
      overall: typeof score.overall === 'number' ? score.overall : 0,
      grade: (score.grade || '—') as Summary['score']['grade'],
      dimensions: hasEnriched ? (score.dimensions || {}) : (score.subscores || {}),
    },

    smells: {
      total_smells: hasEnriched ? (smells.total || 0) : (typeof smells.total === 'number' ? smells.total : 0),
      by_severity: hasEnriched ? (smells.by_severity || {}) : {},
      by_type: hasEnriched ? (smells.by_type || {}) : {},
      allDetected: hasEnriched ? (smells.detected || []) : [],
    },

    insights: hasEnriched 
      ? insights.map((i: any) => ({
          category: i.category || 'general',
          priority: i.priority || 'low',
          message: i.message || i.description || '',
          affected_entities: i.affected_entities || [],
          recommendation: i.recommendation || '',
          metric_value: i.metric_value,
        }))
      : insights.map((i: any) => ({
          category: 'general' as const,
          priority: 'low' as const,
          message: i.message || '',
          affected_entities: [],
        })),

    graph: {
      nodeTotal: hasEnriched 
        ? (graph.num_nodes || 0)
        : (typeof graph.node_total === 'number' ? graph.node_total : 0),
      edgeTotal: hasEnriched
        ? (graph.num_edges || 0)
        : (typeof graph.edge_total === 'number' ? graph.edge_total : 0),
      density: typeof graph.density === 'number' ? graph.density : 0,
      cycleCount: hasEnriched
        ? (graph.num_cycles || 0)
        : (typeof graph.cycle_count === 'number' ? graph.cycle_count : 0),
      nodes: graph.nodes || [],
      edges: graph.edges || [],
    },
  };
}

// ─── Create Empty Summary ─────────────────────────────────────────────────────

function createEmptySummary(): Summary {
  return {
    projectName: '',
    has_enriched_analysis: false,
    score: {
      overall: 0,
      grade: 'F',
      dimensions: {},
    },
    smells: {
      total_smells: 0,
      by_severity: { critical: 0, high: 0, medium: 0, low: 0 },
      by_type: { god_class: 0, fat_controller: 0, long_method: 0, feature_envy: 0, data_class: 0, lazy_class: 0 },
      allDetected: [],
    },
    insights: [],
    graph: {
      nodeTotal: 0,
      edgeTotal: 0,
      density: 0,
      cycleCount: 0,
      nodes: [],
      edges: [],
    },
  };
}

// ─── Utility Functions ────────────────────────────────────────────────────────

/** Returns true if the summary has meaningful architectural data to display. */
export function hasSummaryData(summary?: Summary | null): boolean {
  if (!summary) return false;
  return (
    summary.score.overall > 0 ||
    summary.smells.total_smells > 0 ||
    summary.insights.length > 0 ||
    summary.graph.nodeTotal > 0
  );
}
