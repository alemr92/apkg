import type { TimelineEntry } from '@/types';

export interface TimelineMetric {
  label: string;
  value: number;
}

export interface TimelineVersion {
  version: string;
  score: number;
  date: string;
  author: string;
  commit: string;
  prevScore: number;
  changes: string[];
  metrics: TimelineMetric[];
}

function clampScore(value: number | null | undefined, fallback: number): number {
  const numeric = typeof value === 'number' && Number.isFinite(value) ? value : fallback;
  return Math.max(0, Math.min(100, Math.round(numeric)));
}

/**
 * Convert raw timeline entries into the version model used by the UI.
 *
 * When several analyses happen on the same day, keep the latest one so the
 * timeline stays readable. API results are ordered oldest-first.
 */
export function buildTimelineVersions(timeline: TimelineEntry[]): TimelineVersion[] {
  if (!timeline?.length) return [];

  const dailyMap = new Map<string, TimelineEntry>();
  timeline.forEach((entry) => {
    const dateKey = new Date(entry.analyzed_at).toLocaleDateString();
    dailyMap.set(dateKey, entry);
  });
  const filteredTimeline = Array.from(dailyMap.values());

  return filteredTimeline.map((entry, index) => {
    const score = Math.round(entry.score || 0);
    const prevScore = index > 0 ? Math.round(filteredTimeline[index - 1]?.score || 0) : score;
    return {
      version: `v${index + 1}`,
      score,
      date: new Date(entry.analyzed_at).toLocaleDateString(),
      author: 'Git Auditor',
      commit: `Snapshot ${index + 1}`,
      prevScore,
      changes: [
        `Classes: ${entry.classes_count}`,
        `Endpoints: ${entry.endpoints_count}`,
        `Smells: ${entry.smells_count}`,
      ],
      metrics: [
        { label: 'Comp', value: clampScore(entry.complexity_score, score) },
        { label: 'Coup', value: clampScore(entry.coupling_score, score) },
        { label: 'Maint', value: clampScore(entry.maintainability_score, score) },
        { label: 'Coh', value: clampScore(entry.cohesion_score, score) },
      ],
    };
  });
}
