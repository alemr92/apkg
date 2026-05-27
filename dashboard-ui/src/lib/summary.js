/**
 * Normalizes raw SUMMARY.json data for consumption by React dashboard components.
 * Returns null if the raw data is missing or structurally invalid.
 */
export function normalizeSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;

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
  
  const entityInsights = Array.isArray(arch.entity_insights) ? arch.entity_insights : [];
  const layerNarrative = Array.isArray(arch.layer_narrative) ? arch.layer_narrative : [];
  const hotspots = hasEnriched 
    ? (arch.graph?.hotspots || []).map(name => ({ name, why_it_matters: 'Nodo con alta centralidad en el grafo' }))
    : (Array.isArray(arch.hotspots) ? arch.hotspots : []);
  const heavyClasses = Array.isArray(arch.heavy_classes) ? arch.heavy_classes : [];
  const graph = hasEnriched ? (arch.graph || {}) : (arch.graph || {});
  const moduleMap = Array.isArray(arch.module_map) ? arch.module_map : [];
  const contextMap = Array.isArray(arch.context_map) ? arch.context_map : [];
  const risks = Array.isArray(raw.risks) ? raw.risks : [];

  return {
    projectName: (raw.overview || {}).project_name || '',
    hasEnrichedAnalysis: hasEnriched,

    score: {
      overall: typeof score.overall === 'number' ? score.overall : 0,
      severity: score.severity || score.health_status || 'desconocida',
      grade: score.grade || '—',
      subscores: hasEnriched ? (score.dimensions || {}) : (score.subscores || {}),
      signals: score.signals || {},
      dimensions: hasEnriched ? (score.dimensions || {}) : (score.subscores || {}),
    },

    smells: {
      fatControllers: hasEnriched 
        ? (smells.detected || []).filter(s => s.type === 'fat_controller')
        : (Array.isArray(smells.fat_controllers) ? smells.fat_controllers : []),
      fatServices: hasEnriched
        ? (smells.detected || []).filter(s => s.type === 'fat_service')
        : (Array.isArray(smells.fat_services) ? smells.fat_services : []),
      godClasses: hasEnriched
        ? (smells.detected || []).filter(s => s.type === 'god_class')
        : (Array.isArray(smells.god_classes) ? smells.god_classes : []),
      otherHeavy: hasEnriched
        ? (smells.detected || []).filter(s => s.type === 'high_complexity')
        : (Array.isArray(smells.other_heavy) ? smells.other_heavy : []),
      unstableEntities: hasEnriched
        ? (smells.detected || []).filter(s => s.type === 'excessive_dependencies')
        : (Array.isArray(smells.unstable_entities) ? smells.unstable_entities : []),
      layerViolations: hasEnriched
        ? (smells.detected || []).filter(s => s.type === 'layer_violation')
        : [],
      allDetected: hasEnriched ? (smells.detected || []) : [],
      total: hasEnriched ? (smells.total || 0) : (typeof smells.total === 'number' ? smells.total : 0),
      bySeverity: hasEnriched ? (smells.by_severity || {}) : {},
    },

    insights: hasEnriched 
      ? insights.map((i) => ({
          kind: i.type || 'observation',
          subject: i.subject || i.title || '',
          message: i.message || i.description || '',
          priority: i.priority || 'low',
          category: i.category || '',
          confidence: i.confidence || 0,
          recommendation: i.recommendation || '',
          affectedEntities: i.affected_entities || [],
        }))
      : insights.map((i) => ({
          kind: i.kind || 'hallazgo',
          subject: i.subject || '',
          message: i.message || '',
        })),
    
    insightsSummary: hasEnriched ? {
      total: insightsData.summary?.total || 0,
      byType: insightsData.summary?.by_type || {},
      byPriority: insightsData.summary?.by_priority || {},
      topInsights: insightsData.top || [],
    } : null,

    entityInsights: entityInsights.map((e) => ({
      name: e.name || '',
      kind: e.kind || '',
      findingCount: typeof e.finding_count === 'number' ? e.finding_count : 0,
      findings: Array.isArray(e.findings)
        ? e.findings.map((f) => ({ kind: f.kind || 'riesgo', message: f.message || '' }))
        : [],
    })),

    layerNarrative: layerNarrative.map((l) => ({
      layer: l.layer || '',
      count: typeof l.count === 'number' ? l.count : 0,
      summary: l.summary || '',
      issueCount: typeof l.issue_count === 'number' ? l.issue_count : 0,
    })),

    hotspots: hotspots.map((h) => ({
      name: h.name || '',
      whyItMatters: h.why_it_matters || h.whyItMatters || '',
    })),

    heavyClasses: heavyClasses.map((h) => ({
      name: h.name || '',
      kind: h.kind || '',
      smell: h.smell || '',
    })),

    risks: risks.map((r) => ({
      topic: r.topic || '',
      detail: r.detail || '',
    })),

    graph: {
      nodeTotal: hasEnriched 
        ? (graph.num_nodes || 0)
        : (typeof graph.node_total === 'number' ? graph.node_total : 0),
      edgeTotal: hasEnriched
        ? (graph.num_edges || 0)
        : (typeof graph.edge_total === 'number' ? graph.edge_total : 0),
      density: typeof graph.density === 'number' ? graph.density : 0,
      hasCycles: hasEnriched 
        ? (graph.num_cycles > 0)
        : Boolean(graph.has_cycles),
      cycleCount: hasEnriched
        ? (graph.num_cycles || 0)
        : (typeof graph.cycle_count === 'number' ? graph.cycle_count : 0),
      cycles: hasEnriched ? (graph.cycles || []) : [],
      isolatedNodes: hasEnriched ? (graph.isolated_nodes || []) : [],
      clusters: hasEnriched ? (graph.clusters || []) : [],
      centralNodes: Array.isArray(graph.central_nodes)
        ? graph.central_nodes.map((n) => ({
            name: n.name || '',
            degree: typeof n.degree === 'number' ? n.degree : 0,
            incoming: typeof n.incoming === 'number' ? n.incoming : 0,
            outgoing: typeof n.outgoing === 'number' ? n.outgoing : 0,
          }))
        : [],
    },

    moduleMap: moduleMap.map((m) => ({
      module: m.module || m.key || '',
      key: m.key || '',
      entityCount: typeof m.entity_count === 'number' ? m.entity_count : 0,
      kinds: Array.isArray(m.kinds) ? m.kinds : [],
      entities: Array.isArray(m.entities) ? m.entities.map((e) => ({ name: e.name || '', kind: e.kind || '' })) : [],
    })),

    contextMap: contextMap.map((c) => ({
      context: c.context || '',
      dominantKind: c.dominant_kind || '',
      entityCount: typeof c.entity_count === 'number' ? c.entity_count : 0,
      entities: Array.isArray(c.entities) ? c.entities.map((e) => ({ name: e.name || '', kind: e.kind || '' })) : [],
    })),
  };
}

/** Returns true if the summary has meaningful architectural data to display. */
export function hasSummaryData(summary) {
  if (!summary) return false;
  return (
    summary.score.overall > 0 ||
    summary.smells.total > 0 ||
    summary.insights.length > 0 ||
    summary.entityInsights.length > 0 ||
    summary.layerNarrative.length > 0
  );
}
