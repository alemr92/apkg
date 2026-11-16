import type { TimelineEntry } from '@/types';

export interface TimelineMetric {
  label: string;
  value: number | null;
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

export interface TimelineLabels {
  classes: string;
  endpoints: string;
  smells: string;
  complexity: string;
  coupling: string;
  maintainability: string;
  cohesion: string;
  snapshot: string;
}

const DEFAULT_LABELS: TimelineLabels = {
  classes: 'Clases',
  endpoints: 'Endpoints',
  smells: 'Hallazgos',
  complexity: 'Complejidad',
  coupling: 'Acoplamiento',
  maintainability: 'Mantenibilidad',
  cohesion: 'Cohesión',
  snapshot: 'Snapshot',
};

function clampScore(value: number | null | undefined): number | null {
  if (typeof value !== 'number' || !Number.isFinite(value)) return null;
  return Math.max(0, Math.min(100, Math.round(value)));
}

/**
 * Convert raw timeline entries into the version model used by the UI.
 *
 * When several analyses happen on the same day, keep the latest one so the
 * timeline stays readable. API results are ordered oldest-first.
 */
export function buildTimelineVersions(
  timeline: TimelineEntry[],
  labels: TimelineLabels = DEFAULT_LABELS,
): TimelineVersion[] {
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
      commit: `${labels.snapshot} ${index + 1}`,
      prevScore,
      changes: [
        `${labels.classes}: ${entry.classes_count}`,
        `${labels.endpoints}: ${entry.endpoints_count}`,
        `${labels.smells}: ${entry.smells_count}`,
      ],
      metrics: [
        { label: labels.complexity, value: clampScore(entry.complexity_score) },
        { label: labels.coupling, value: clampScore(entry.coupling_score) },
        { label: labels.maintainability, value: clampScore(entry.maintainability_score) },
        { label: labels.cohesion, value: clampScore(entry.cohesion_score) },
      ],
    };
  });
}
