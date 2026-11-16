import { describe, expect, it } from 'vitest';
import type { TimelineEntry } from '@/types';
import { buildTimelineVersions } from './timeline';

function entry(overrides: Partial<TimelineEntry> = {}): TimelineEntry {
  return {
    analyzed_at: '2026-10-20T10:00:00Z',
    score: 80,
    grade: 'B',
    classes_count: 12,
    endpoints_count: 4,
    smells_count: 2,
    complexity_score: 70,
    coupling_score: 60,
    maintainability_score: 90,
    cohesion_score: 85,
    ...overrides,
  };
}

describe('buildTimelineVersions', () => {
  it('returns an empty list for an empty timeline', () => {
    expect(buildTimelineVersions([])).toEqual([]);
  });

  it('keeps the latest analysis per calendar day', () => {
    const versions = buildTimelineVersions([
      entry({ analyzed_at: '2026-10-20T08:00:00Z', score: 60 }),
      entry({ analyzed_at: '2026-10-20T18:00:00Z', score: 82 }),
      entry({ analyzed_at: '2026-10-21T09:00:00Z', score: 91 }),
    ]);

    expect(versions).toHaveLength(2);
    expect(versions.map((version) => version.score)).toEqual([82, 91]);
    expect(versions.map((version) => version.version)).toEqual(['v1', 'v2']);
  });

  it('calculates deltas and exposes bounded dimension metrics', () => {
    const versions = buildTimelineVersions([
      entry({ analyzed_at: '2026-10-20T10:00:00Z', score: 70 }),
      entry({
        analyzed_at: '2026-10-21T10:00:00Z',
        score: 88,
        complexity_score: 140,
        coupling_score: -10,
        maintainability_score: null,
        cohesion_score: 72.6,
      }),
    ]);

    const latest = versions[1];
    expect(latest.prevScore).toBe(70);
    expect(latest.score).toBe(88);
    expect(latest.metrics).toEqual([
      { label: 'Complejidad', value: 100 },
      { label: 'Acoplamiento', value: 0 },
      { label: 'Mantenibilidad', value: null },
      { label: 'Cohesión', value: 73 },
    ]);
    expect(latest.changes).toEqual(['Clases: 12', 'Endpoints: 4', 'Hallazgos: 2']);
  });

  it('accepts localized labels without changing the data', () => {
    const [version] = buildTimelineVersions([entry()], {
      classes: 'Classes',
      endpoints: 'Endpoints',
      smells: 'Findings',
      complexity: 'Complexity',
      coupling: 'Coupling',
      maintainability: 'Maintainability',
      cohesion: 'Cohesion',
      snapshot: 'Snapshot',
    });

    expect(version.changes).toEqual(['Classes: 12', 'Endpoints: 4', 'Findings: 2']);
    expect(version.metrics.map((metric) => metric.label)).toEqual([
      'Complexity',
      'Coupling',
      'Maintainability',
      'Cohesion',
    ]);
  });
});
