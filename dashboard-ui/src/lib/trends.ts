import type { TimelineEntry, TimelineLayerSummary } from '@/types';

export interface DimensionTrendPoint {
  analyzedAt: string;
  complexity: number | null;
  coupling: number | null;
  maintainability: number | null;
  cohesion: number | null;
}

export interface LayerTrendPoint extends TimelineLayerSummary {
  analyzedAt: string;
}

export interface LayerTrend {
  layer: string;
  points: LayerTrendPoint[];
}

function asFinite(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function sortedTimeline(timeline: TimelineEntry[]): TimelineEntry[] {
  return [...timeline].sort(
    (a, b) => new Date(a.analyzed_at).getTime() - new Date(b.analyzed_at).getTime(),
  );
}

/**
 * Builds the dimension series from real snapshot data. Snapshots that do not
 * carry dimension scores are skipped instead of being plotted as zero.
 */
export function buildDimensionTrends(timeline: TimelineEntry[]): DimensionTrendPoint[] {
  return sortedTimeline(timeline)
    .map((entry) => ({
      analyzedAt: entry.analyzed_at,
      complexity: asFinite(entry.complexity_score),
      coupling: asFinite(entry.coupling_score),
      maintainability: asFinite(entry.maintainability_score),
      cohesion: asFinite(entry.cohesion_score),
    }))
    .filter(
      (point) =>
        point.complexity !== null ||
        point.coupling !== null ||
        point.maintainability !== null ||
        point.cohesion !== null,
    );
}

/**
 * Builds one series per layer. Only snapshots that persisted the current layer
 * shape (architecture smells split from code smells) contribute points.
 *
 * Older snapshots recorded a single combined `smells` value. Mixing both shapes
 * in a delta would be misleading, so legacy snapshots are skipped instead of
 * being reinterpreted or plotted as zero.
 */
export function buildLayerTrends(timeline: TimelineEntry[]): LayerTrend[] {
  const layers = new Map<string, LayerTrendPoint[]>();
  for (const entry of sortedTimeline(timeline)) {
    if (!entry.layers || typeof entry.layers !== 'object') continue;
    for (const [layer, summary] of Object.entries(entry.layers)) {
      if (!summary || typeof summary !== 'object') continue;
      const codeSmells = asFinite(summary.code_smells);
      if (codeSmells === null) continue;
      const point: LayerTrendPoint = {
        analyzedAt: entry.analyzed_at,
        entities: asFinite(summary.entities) ?? 0,
        smells: asFinite(summary.smells) ?? 0,
        code_smells: codeSmells,
        critical: asFinite(summary.critical) ?? 0,
      };
      const list = layers.get(layer) ?? [];
      list.push(point);
      layers.set(layer, list);
    }
  }
  return [...layers.entries()].map(([layer, points]) => ({ layer, points }));
}

export function layerDelta(trend: LayerTrend): {
  entities: number;
  smells: number;
  codeSmells: number;
  critical: number;
} | null {
  if (trend.points.length < 2) return null;
  const first = trend.points[0]!;
  const last = trend.points[trend.points.length - 1]!;
  return {
    entities: last.entities - first.entities,
    smells: last.smells - first.smells,
    codeSmells: (last.code_smells ?? 0) - (first.code_smells ?? 0),
    critical: last.critical - first.critical,
  };
}
