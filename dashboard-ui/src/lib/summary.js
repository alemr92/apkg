/**
 * Normalizes raw SUMMARY.json data for consumption by React dashboard components.
 * Returns null if the raw data is missing or structurally invalid.
 */
export function normalizeSummary(raw) {
  if (!raw || typeof raw !== 'object') return null;

  const arch = raw.architecture || {};
  const score = arch.score || {};
  const smells = arch.smells || {};
  const insights = Array.isArray(arch.insights) ? arch.insights : [];
  const entityInsights = Array.isArray(arch.entity_insights) ? arch.entity_insights : [];
  const layerNarrative = Array.isArray(arch.layer_narrative) ? arch.layer_narrative : [];
  const hotspots = Array.isArray(arch.hotspots) ? arch.hotspots : [];
  const heavyClasses = Array.isArray(arch.heavy_classes) ? arch.heavy_classes : [];
  const graph = arch.graph || {};
  const moduleMap = Array.isArray(arch.module_map) ? arch.module_map : [];
  const contextMap = Array.isArray(arch.context_map) ? arch.context_map : [];
  const risks = Array.isArray(raw.risks) ? raw.risks : [];

  return {
    projectName: (raw.overview || {}).project_name || '',

    score: {
      overall: typeof score.overall === 'number' ? score.overall : 0,
      severity: score.severity || 'desconocida',
      subscores: score.subscores || {},
      signals: score.signals || {},
    },

    smells: {
      fatControllers: Array.isArray(smells.fat_controllers) ? smells.fat_controllers : [],
      fatServices: Array.isArray(smells.fat_services) ? smells.fat_services : [],
      godClasses: Array.isArray(smells.god_classes) ? smells.god_classes : [],
      otherHeavy: Array.isArray(smells.other_heavy) ? smells.other_heavy : [],
      unstableEntities: Array.isArray(smells.unstable_entities) ? smells.unstable_entities : [],
      total: typeof smells.total === 'number' ? smells.total : 0,
    },

    insights: insights.map((i) => ({
      kind: i.kind || 'hallazgo',
      subject: i.subject || '',
      message: i.message || '',
    })),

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
      whyItMatters: h.why_it_matters || '',
    })),

    heavyClasses: heavyClasses.map((h) => ({
      name: h.name || '',
      kind: h.kind || '',
      smell: h.smell || '',
      severity: h.severity || '',
      methodCount: typeof h.method_count === 'number' ? h.method_count : 0,
      whyItMatters: h.why_it_matters || '',
    })),

    risks: risks.map((r) => ({
      topic: r.topic || '',
      detail: r.detail || '',
    })),

    graph: {
      nodeTotal: typeof graph.node_total === 'number' ? graph.node_total : 0,
      edgeTotal: typeof graph.edge_total === 'number' ? graph.edge_total : 0,
      density: typeof graph.density === 'number' ? graph.density : 0,
      hasCycles: Boolean(graph.has_cycles),
      cycleCount: typeof graph.cycle_count === 'number' ? graph.cycle_count : 0,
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
