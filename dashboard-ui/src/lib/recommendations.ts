/**
 * Normalizes the recommendation sources of the analysis model.
 *
 * The model exposes two different shapes:
 * - `analysis_report.recommendations`: structured recommendations with an
 *   explicit effort, impact, ROI, action steps and before/after metrics.
 * - `architecture_analysis.insights`: findings with a priority, confidence and
 *   evidence, but usually without an effort or impact estimate.
 *
 * The UI must not invent the missing values, so `effort` and `impact` are only
 * set when the model provides them. Everything else is surfaced as evidence.
 */

import type { AnalysisModel } from '@/types';

export type RecommendationSource = 'analysis_report' | 'insight';

/**
 * The normalizer only reads a few optional slices of the model and must
 * accept partial fixtures (tests, static payloads) without inventing
 * the parts it does not read.
 */
export type RecommendationModelInput = {
  analysis_report?: { recommendations?: unknown };
  architecture_analysis?: { insights?: unknown };
  summary?: { insights?: unknown; risks?: unknown };
} & Partial<Pick<AnalysisModel, 'summary'>>;

export interface RecommendationActionStep {
  stepNumber: number;
  description: string;
  expectedOutcome: string;
}

export interface RecommendationMetric {
  key: string;
  before: number | null;
  after: number | null;
}

export interface NormalizedRecommendation {
  id: string;
  source: RecommendationSource;
  category: string;
  title: string;
  description: string;
  priority: string | null;
  effort: string | null;
  impact: string | null;
  roiScore: number | null;
  confidence: number | null;
  rationale: string;
  actionSteps: RecommendationActionStep[];
  metrics: RecommendationMetric[];
  affectedEntities: string[];
  evidence: Record<string, unknown> | null;
}

const PRIORITY_ORDER: Record<string, number> = {
  critical: 0,
  high: 1,
  medium: 2,
  low: 3,
  info: 4,
};

function asRecord(value: unknown): Record<string, unknown> | null {
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function asString(value: unknown): string {
  return typeof value === 'string' ? value : '';
}

function asNumber(value: unknown): number | null {
  return typeof value === 'number' && Number.isFinite(value) ? value : null;
}

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.filter((item): item is string => typeof item === 'string') : [];
}

function metricKeys(before: Record<string, unknown>, after: Record<string, unknown>): string[] {
  const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...keys].filter((key) => asNumber(before[key]) !== null || asNumber(after[key]) !== null);
}

function normalizeActionSteps(value: unknown): RecommendationActionStep[] {
  if (!Array.isArray(value)) return [];
  return value
    .map((step, index) => {
      const record = asRecord(step);
      if (!record) return null;
      const description = asString(record.description);
      if (!description) return null;
      return {
        stepNumber: asNumber(record.step_number) ?? index + 1,
        description,
        expectedOutcome: asString(record.expected_outcome),
      };
    })
    .filter((step): step is RecommendationActionStep => step !== null);
}

function fromAnalysisReport(model: RecommendationModelInput | null | undefined): NormalizedRecommendation[] {
  const report = asRecord((model as unknown as { analysis_report?: unknown } | null | undefined)?.analysis_report);
  const list = Array.isArray(report?.recommendations) ? report.recommendations : [];
  return list.map((raw: unknown, index: number) => {
    const rec = asRecord(raw) ?? {};
    const before = asRecord(rec.metrics_before) ?? {};
    const after = asRecord(rec.metrics_after_expected) ?? {};
    const metrics = metricKeys(before, after).map((key) => ({
      key,
      before: asNumber(before[key]),
      after: asNumber(after[key]),
    }));
    return {
      id: asString(rec.id) || `report-${index}`,
      source: 'analysis_report' as const,
      category: asString(rec.category) || 'architecture',
      title: asString(rec.title) || asString(rec.description) || `recommendation-${index}`,
      description: asString(rec.description),
      priority: asString(rec.priority) || null,
      effort: asString(rec.effort) || null,
      impact: asString(rec.impact) || null,
      roiScore: asNumber(rec.roi_score),
      confidence: asNumber(rec.confidence),
      rationale: asString(rec.rationale),
      actionSteps: normalizeActionSteps(rec.action_steps),
      metrics,
      affectedEntities: asStringArray(rec.affected_entities),
      evidence: asRecord(rec.evidence),
    };
  });
}

function insightList(model: RecommendationModelInput | null | undefined): unknown[] {
  const archInsights = model?.architecture_analysis?.insights as unknown;
  const summaryInsights = model?.summary?.insights;

  let safeArch: unknown[] = [];
  const archRecord = asRecord(archInsights);
  if (Array.isArray(archInsights)) {
    safeArch = archInsights;
  } else if (Array.isArray(archRecord?.all)) {
    safeArch = archRecord.all;
  } else if (Array.isArray(archRecord?.top_insights)) {
    safeArch = archRecord.top_insights;
  }
  const safeSummary = Array.isArray(summaryInsights) ? summaryInsights : [];
  const combined = [...safeArch, ...safeSummary];
  if (combined.length > 0) return combined;

  const summaryRisks = model?.summary?.risks;
  if (!Array.isArray(summaryRisks)) return [];
  return summaryRisks.map((rawRisk: unknown, index: number) => {
    const risk = asRecord(rawRisk) ?? {};
    return {
    id: `risk-derived-${index}`,
    type: risk?.type || 'risk',
    title: risk?.type,
    description: risk?.description,
    priority:
      risk?.severity === 'critical'
        ? 'critical'
        : risk?.severity === 'high'
          ? 'high'
          : risk?.severity === 'medium'
            ? 'medium'
            : 'low',
    recommendation: typeof risk.recommendation === 'string' ? risk.recommendation : undefined,
    affected_entities: typeof risk.component === 'string' && risk.component ? [risk.component] : [],
    };
  });
}

function fromInsights(model: RecommendationModelInput | null | undefined): NormalizedRecommendation[] {
  return insightList(model).map((raw: unknown, index: number) => {
    const ins = asRecord(raw) ?? {};
    return {
      id: asString(ins.id) || `insight-${index}`,
      source: 'insight' as const,
      category: asString(ins.type) || asString(ins.category) || 'architecture',
      title: asString(ins.title) || asString(ins.message) || asString(ins.description) || `insight-${index}`,
      description: asString(ins.description) || asString(ins.message) || asString(ins.title),
      priority: asString(ins.priority) || asString(ins.severity) || null,
      effort: asString(ins.effort) || null,
      impact: asString(ins.impact) || null,
      roiScore: asNumber(ins.roi_score),
      confidence: asNumber(ins.confidence),
      rationale: asString(ins.recommendation) || asString(ins.reasoning),
      actionSteps: normalizeActionSteps(ins.action_steps),
      metrics: [],
      affectedEntities: asStringArray(ins.affected_entities),
      evidence: asRecord(ins.evidence),
    };
  });
}

function priorityRank(priority: string | null): number {
  if (!priority) return 99;
  return PRIORITY_ORDER[priority.toLowerCase()] ?? 50;
}

function sortRecommendations(items: NormalizedRecommendation[]): NormalizedRecommendation[] {
  return items
    .map((item, index) => ({ item, index }))
    .sort((a, b) => {
      if (a.item.source !== b.item.source) {
        return a.item.source === 'analysis_report' ? -1 : 1;
      }
      if (a.item.roiScore !== null || b.item.roiScore !== null) {
        return (b.item.roiScore ?? -1) - (a.item.roiScore ?? -1);
      }
      const byPriority = priorityRank(a.item.priority) - priorityRank(b.item.priority);
      if (byPriority !== 0) return byPriority;
      return a.index - b.index;
    })
    .map(({ item }) => item);
}

export function normalizeRecommendations(model: RecommendationModelInput | null | undefined): NormalizedRecommendation[] {
  const structured = fromAnalysisReport(model);
  const knownTitles = new Set(structured.map((item) => item.title.trim().toLowerCase()));
  const insights = fromInsights(model).filter(
    (item) => !knownTitles.has(item.title.trim().toLowerCase()),
  );
  return sortRecommendations([...structured, ...insights]);
}

export function formatMetricKey(key: string): string {
  return key
    .split('_')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}
