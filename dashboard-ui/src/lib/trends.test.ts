import { describe, expect, it } from 'vitest';
import type { TimelineEntry } from '@/types';
import { buildDimensionTrends, buildLayerTrends, layerDelta } from './trends';

function entry(overrides: Partial<TimelineEntry>): TimelineEntry {
  return {
    analyzed_at: '2026-10-20T10:00:00Z',
    score: 70,
    grade: 'C',
    classes_count: 10,
    endpoints_count: 3,
    smells_count: 2,
    ...overrides,
  };
}

describe('buildDimensionTrends', () => {
  it('sorts snapshots and keeps the real dimension values', () => {
    const points = buildDimensionTrends([
      entry({
        analyzed_at: '2026-10-21T10:00:00Z',
        complexity_score: 90,
        coupling_score: 40,
      }),
      entry({
        analyzed_at: '2026-10-20T10:00:00Z',
        complexity_score: 80,
        coupling_score: 50,
        maintainability_score: 70,
        cohesion_score: 60,
      }),
    ]);

    expect(points).toEqual([
      {
        analyzedAt: '2026-10-20T10:00:00Z',
        complexity: 80,
        coupling: 50,
        maintainability: 70,
        cohesion: 60,
      },
      {
        analyzedAt: '2026-10-21T10:00:00Z',
        complexity: 90,
        coupling: 40,
        maintainability: null,
        cohesion: null,
      },
    ]);
  });

  it('skips snapshots without dimension data instead of plotting zeros', () => {
    const points = buildDimensionTrends([
      entry({ analyzed_at: '2026-10-20T10:00:00Z' }),
      entry({ analyzed_at: '2026-10-21T10:00:00Z', complexity_score: 75 }),
    ]);

    expect(points).toHaveLength(1);
    expect(points[0]?.complexity).toBe(75);
  });
});

describe('buildLayerTrends', () => {
  it('builds one series per layer from snapshots that recorded layers', () => {
    const trends = buildLayerTrends([
      entry({
        analyzed_at: '2026-10-20T10:00:00Z',
        layers: {
          controllers: { entities: 2, smells: 1, code_smells: 3, critical: 0 },
          services: { entities: 3, smells: 2, code_smells: 1, critical: 1 },
        },
      }),
      entry({ analyzed_at: '2026-10-21T10:00:00Z' }),
      entry({
        analyzed_at: '2026-10-22T10:00:00Z',
        layers: {
          controllers: { entities: 2, smells: 0, code_smells: 2, critical: 0 },
          services: { entities: 4, smells: 1, code_smells: 0, critical: 0 },
        },
      }),
    ]);

    expect(trends.map((trend) => trend.layer)).toEqual(['controllers', 'services']);
    expect(trends[0]?.points).toHaveLength(2);
    expect(trends[1]?.points.map((point) => point.entities)).toEqual([3, 4]);
    expect(trends[0]?.points.map((point) => point.code_smells)).toEqual([3, 2]);
  });

  it('keeps architecture smells and code smells as separate series values', () => {
    const [trend] = buildLayerTrends([
      entry({
        layers: {
          controllers: { entities: 1, smells: 1, code_smells: 11, critical: 10 },
        },
      }),
    ]);

    expect(trend?.points[0]).toMatchObject({
      entities: 1,
      smells: 1,
      code_smells: 11,
      critical: 10,
    });
  });

  it('computes deltas from the first and last recorded point', () => {
    const [trend] = buildLayerTrends([
      entry({
        analyzed_at: '2026-10-20T10:00:00Z',
        layers: { services: { entities: 3, smells: 2, code_smells: 4, critical: 1 } },
      }),
      entry({
        analyzed_at: '2026-10-22T10:00:00Z',
        layers: { services: { entities: 4, smells: 1, code_smells: 2, critical: 0 } },
      }),
    ]);

    expect(trend).toBeDefined();
    expect(layerDelta(trend!)).toEqual({
      entities: 1,
      smells: -1,
      codeSmells: -2,
      critical: -1,
    });
  });

  it('skips legacy layer snapshots that lack the code smell split', () => {
    const trends = buildLayerTrends([
      entry({
        analyzed_at: '2026-10-20T10:00:00Z',
        layers: { services: { entities: 3, smells: 2, critical: 1 } },
      }),
      entry({
        analyzed_at: '2026-10-22T10:00:00Z',
        layers: { services: { entities: 4, smells: 1, code_smells: 2, critical: 0 } },
      }),
    ]);

    expect(trends[0]?.points).toHaveLength(1);
    expect(trends[0]?.points[0]?.code_smells).toBe(2);
    expect(layerDelta(trends[0]!)).toBeNull();
  });

  it('returns null when a layer has a single point', () => {
    const [trend] = buildLayerTrends([
      entry({ layers: { services: { entities: 3, smells: 2, code_smells: 1, critical: 1 } } }),
    ]);

    expect(trend).toBeDefined();
    expect(layerDelta(trend!)).toBeNull();
  });
});
