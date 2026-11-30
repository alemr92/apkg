/**
 * Normalizes raw SUMMARY.json data for consumption by React dashboard components.
 * Returns null if the raw data is missing or structurally invalid.
 */

export interface NormalizedSummaryScore {
  overall: number;
  severity: string;
  grade: string;
  subscores: Record<string, unknown>;
  signals: Record<string, unknown>;
  dimensions: Record<string, unknown>;
}

export interface NormalizedSmellEntry {
  type?: string;
  name?: string;
  severity?: string;
  [key: string]: unknown;
}

export interface NormalizedSummarySmells {
  fatControllers: NormalizedSmellEntry[];
  fatServices: NormalizedSmellEntry[];
  godClasses: NormalizedSmellEntry[];
  otherHeavy: NormalizedSmellEntry[];
  unstableEntities: NormalizedSmellEntry[];
  layerViolations: NormalizedSmellEntry[];
  allDetected: NormalizedSmellEntry[];
  total: number;
  bySeverity: Record<string, number>;
}

export interface NormalizedSummaryInsight {
  kind: string;
  subject: string;
  message: string;
  priority?: string;
  category?: string;
  confidence?: number;
  recommendation?: string;
  affectedEntities?: string[];
}

export interface NormalizedSummary {
  projectName: string;
  hasEnrichedAnalysis: boolean;
  score: NormalizedSummaryScore;
  smells: NormalizedSummarySmells;
  insights: NormalizedSummaryInsight[];
  insightsSummary: {
    total: number;
    byType: Record<string, unknown>;
    byPriority: Record<string, unknown>;
    topInsights: unknown[];
  } | null;
  entityInsights: Array<{
    name: string;
    kind: string;
    findingCount: number;
    findings: Array<{ kind: string; message: string }>;
  }>;
  layerNarrative: Array<{
    layer: string;
    count: number;
    summary: string;
    issueCount: number;
  }>;
  hotspots: Array<{ name: string; whyItMatters: string }>;
  heavyClasses: Array<{ name: string; kind: string; smell: string }>;
  risks: Array<{ topic: string; detail: string }>;
  graph: {
    nodeTotal: number;
    edgeTotal: number;
    density: number;
    hasCycles: boolean;
    cycleCount: number;
    cycles: unknown[];
    isolatedNodes: unknown[];
    clusters: unknown[];
    centralNodes: Array<{ name: string; degree: number; incoming: number; outgoing: number }>;
  };
  moduleMap: Array<{
    module: string;
    key: string;
    entityCount: number;
    kinds: string[];
    entities: Array<{ name: string; kind: string }>;
  }>;
  contextMap: Array<{
    context: string;
    dominantKind: string;
    entityCount: number;
    entities: Array<{ name: string; kind: string }>;
  }>;
}

type RawRecord = Record<string, unknown>;

function asRecord(value: unknown): RawRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as RawRecord) : {};
}

function asArray<T = RawRecord>(value: unknown): T[] {
  return Array.isArray(value) ? (value as T[]) : [];
}

function asString(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback;
}

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

export function normalizeSummary(raw: unknown): NormalizedSummary | null {
  if (!raw || typeof raw !== 'object') return null;

  const root = raw as RawRecord;
  const arch = asRecord(root.architecture);
  const overview = asRecord(root.overview);
  const hasEnriched = arch.has_enriched_analysis === true;

  const score = asRecord(arch.score);
  const smells = hasEnriched ? asRecord(arch.smells_new) : asRecord(arch.smells);
  const insightsData = hasEnriched ? asRecord(arch.insights_new) : {};
  const insights = hasEnriched ? asArray<RawRecord>(insightsData.all) : asArray<RawRecord>(arch.insights);

  const entityInsights = asArray<RawRecord>(arch.entity_insights);
  const layerNarrative = asArray<RawRecord>(arch.layer_narrative);
  const graph = asRecord(arch.graph);
  const hotspots: RawRecord[] = hasEnriched
    ? asArray<string>(graph.hotspots).map((name) => ({
        name,
        why_it_matters: 'Nodo con alta centralidad en el grafo',
      }))
    : asArray<RawRecord>(arch.hotspots);
  const heavyClasses = asArray<RawRecord>(arch.heavy_classes);
  const moduleMap = asArray<RawRecord>(arch.module_map);
  const contextMap = asArray<RawRecord>(arch.context_map);
  const risks = asArray<RawRecord>(root.risks);

  const detectedSmells = asArray<NormalizedSmellEntry>(smells.detected);
  const scoreDimensions = hasEnriched ? asRecord(score.dimensions) : asRecord(score.subscores);

  return {
    projectName: asString(overview.project_name),
    hasEnrichedAnalysis: hasEnriched,

    score: {
      overall: asNumber(score.overall),
      severity: asString(score.severity) || asString(score.health_status, 'desconocida'),
      grade: asString(score.grade, '—'),
      subscores: scoreDimensions,
      signals: asRecord(score.signals),
      dimensions: scoreDimensions,
    },

    smells: {
      fatControllers: hasEnriched
        ? detectedSmells.filter((s) => s.type === 'fat_controller')
        : asArray<NormalizedSmellEntry>(smells.fat_controllers),
      fatServices: hasEnriched
        ? detectedSmells.filter((s) => s.type === 'fat_service')
        : asArray<NormalizedSmellEntry>(smells.fat_services),
      godClasses: hasEnriched
        ? detectedSmells.filter((s) => s.type === 'god_class')
        : asArray<NormalizedSmellEntry>(smells.god_classes),
      otherHeavy: hasEnriched
        ? detectedSmells.filter((s) => s.type === 'high_complexity')
        : asArray<NormalizedSmellEntry>(smells.other_heavy),
      unstableEntities: hasEnriched
        ? detectedSmells.filter((s) => s.type === 'excessive_dependencies')
        : asArray<NormalizedSmellEntry>(smells.unstable_entities),
      layerViolations: hasEnriched
        ? detectedSmells.filter((s) => s.type === 'layer_violation')
        : [],
      allDetected: hasEnriched ? detectedSmells : [],
      total: asNumber(smells.total),
      bySeverity: hasEnriched ? (asRecord(smells.by_severity) as Record<string, number>) : {},
    },

    insights: hasEnriched
      ? insights.map((i) => ({
          kind: asString(i.type, 'observation'),
          subject: asString(i.subject) || asString(i.title),
          message: asString(i.message) || asString(i.description),
          priority: asString(i.priority, 'low'),
          category: asString(i.category),
          confidence: asNumber(i.confidence),
          recommendation: asString(i.recommendation),
          affectedEntities: asArray<string>(i.affected_entities),
        }))
      : insights.map((i) => ({
          kind: asString(i.kind, 'hallazgo'),
          subject: asString(i.subject),
          message: asString(i.message),
        })),

    insightsSummary: hasEnriched
      ? {
          total: asNumber(asRecord(insightsData.summary).total),
          byType: asRecord(asRecord(insightsData.summary).by_type),
          byPriority: asRecord(asRecord(insightsData.summary).by_priority),
          topInsights: asArray(insightsData.top),
        }
      : null,

    entityInsights: entityInsights.map((e) => ({
      name: asString(e.name),
      kind: asString(e.kind),
      findingCount: asNumber(e.finding_count),
      findings: asArray<RawRecord>(e.findings).map((f) => ({
        kind: asString(f.kind, 'riesgo'),
        message: asString(f.message),
      })),
    })),

    layerNarrative: layerNarrative.map((l) => ({
      layer: asString(l.layer),
      count: asNumber(l.count),
      summary: asString(l.summary),
      issueCount: asNumber(l.issue_count),
    })),

    hotspots: hotspots.map((h) => ({
      name: asString(h.name),
      whyItMatters: asString(h.why_it_matters) || asString(h.whyItMatters),
    })),

    heavyClasses: heavyClasses.map((h) => ({
      name: asString(h.name),
      kind: asString(h.kind),
      smell: asString(h.smell),
    })),

    risks: risks.map((r) => ({
      topic: asString(r.topic),
      detail: asString(r.detail),
    })),

    graph: {
      nodeTotal: hasEnriched ? asNumber(graph.num_nodes) : asNumber(graph.node_total),
      edgeTotal: hasEnriched ? asNumber(graph.num_edges) : asNumber(graph.edge_total),
      density: asNumber(graph.density),
      hasCycles: hasEnriched ? asNumber(graph.num_cycles) > 0 : Boolean(graph.has_cycles),
      cycleCount: hasEnriched ? asNumber(graph.num_cycles) : asNumber(graph.cycle_count),
      cycles: hasEnriched ? asArray(graph.cycles) : [],
      isolatedNodes: hasEnriched ? asArray(graph.isolated_nodes) : [],
      clusters: hasEnriched ? asArray(graph.clusters) : [],
      centralNodes: asArray<RawRecord>(graph.central_nodes).map((n) => ({
        name: asString(n.name),
        degree: asNumber(n.degree),
        incoming: asNumber(n.incoming),
        outgoing: asNumber(n.outgoing),
      })),
    },

    moduleMap: moduleMap.map((m) => ({
      module: asString(m.module) || asString(m.key),
      key: asString(m.key),
      entityCount: asNumber(m.entity_count),
      kinds: asArray<string>(m.kinds),
      entities: asArray<RawRecord>(m.entities).map((e) => ({
        name: asString(e.name),
        kind: asString(e.kind),
      })),
    })),

    contextMap: contextMap.map((c) => ({
      context: asString(c.context),
      dominantKind: asString(c.dominant_kind),
      entityCount: asNumber(c.entity_count),
      entities: asArray<RawRecord>(c.entities).map((e) => ({
        name: asString(e.name),
        kind: asString(e.kind),
      })),
    })),
  };
}

/** Returns true if the summary has meaningful architectural data to display. */
export function hasSummaryData(summary: NormalizedSummary | null | undefined): boolean {
  if (!summary) return false;
  return (
    summary.score.overall > 0 ||
    summary.smells.total > 0 ||
    summary.insights.length > 0 ||
    summary.entityInsights.length > 0 ||
    summary.layerNarrative.length > 0
  );
}
