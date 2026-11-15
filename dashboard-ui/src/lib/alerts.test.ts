import { describe, expect, it } from 'vitest';
import {
  ALERT_THRESHOLDS_KEY,
  DEFAULT_ALERT_THRESHOLDS,
  evaluateThresholds,
  loadAlertThresholds,
  normalizeAlertThresholds,
  readAlertMetrics,
  saveAlertThresholds,
} from './alerts';

function memoryStorage(initial?: Record<string, string>) {
  const data = new Map<string, string>(Object.entries(initial ?? {}));
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => {
      data.set(key, value);
    },
    removeItem: (key: string) => {
      data.delete(key);
    },
    clear: () => data.clear(),
    key: (index: number) => Array.from(data.keys())[index] ?? null,
    get length() {
      return data.size;
    },
  } as Storage;
}

const realModel = {
  architecture_analysis: {
    score: { overall: 44.17 },
    graph: { num_cycles: 0 },
  },
  smell_analysis: {
    summary: { critical: 62, medium: 6 },
    by_severity: { critical: [{ type: 'layer_violation' }] },
  },
};

describe('readAlertMetrics', () => {
  it('reads the real analysis shape', () => {
    expect(readAlertMetrics(realModel)).toEqual({
      score: 44.17,
      critical: 62,
      cycles: 0,
    });
  });

  it('falls back to severity lists and architecture summaries', () => {
    expect(
      readAlertMetrics({
        architecture_analysis: {
          score: { overall: 80 },
          graph: { cycles: ['a', 'b'] },
          smells: { summary: { by_severity: { critical: 3 } } },
        },
        smell_analysis: { by_severity: { critical: [{}, {}] } },
      }),
    ).toEqual({ score: 80, critical: 2, cycles: 2 });
  });

  it('returns nulls when the model has no metrics', () => {
    expect(readAlertMetrics({})).toEqual({ score: null, critical: null, cycles: null });
    expect(readAlertMetrics(null)).toEqual({ score: null, critical: null, cycles: null });
  });
});

describe('evaluateThresholds', () => {
  it('raises score and critical alerts from real data', () => {
    const alerts = evaluateThresholds(realModel);

    expect(alerts).toEqual([
      {
        id: 'score',
        severity: 'critical',
        value: 44,
        threshold: 70,
        route: 'overview',
      },
      {
        id: 'critical',
        severity: 'critical',
        value: 62,
        threshold: 10,
        route: 'risks',
      },
    ]);
  });

  it('raises a cycles alert when the graph exceeds the limit', () => {
    const alerts = evaluateThresholds({
      architecture_analysis: {
        score: { overall: 90 },
        graph: { num_cycles: 2 },
      },
      smell_analysis: { summary: { critical: 0 } },
    });

    expect(alerts).toEqual([
      {
        id: 'cycles',
        severity: 'high',
        value: 2,
        threshold: 0,
        route: 'architecture',
      },
    ]);
  });

  it('returns no alerts when every metric is within the thresholds', () => {
    expect(
      evaluateThresholds(realModel, { scoreMin: 40, criticalMax: 70, cyclesMax: 5 }),
    ).toEqual([]);
  });

  it('uses the high severity for a score close to the limit', () => {
    const alerts = evaluateThresholds(
      { architecture_analysis: { score: { overall: 65 } } },
      { scoreMin: 70, criticalMax: 10, cyclesMax: 0 },
    );

    expect(alerts).toHaveLength(1);
    expect(alerts[0].severity).toBe('high');
  });
});

describe('alert thresholds storage', () => {
  it('round-trips normalized thresholds', () => {
    const storage = memoryStorage();

    const saved = saveAlertThresholds(
      { scoreMin: 85, criticalMax: 4, cyclesMax: 1 },
      storage,
    );

    expect(saved).toEqual({ scoreMin: 85, criticalMax: 4, cyclesMax: 1 });
    expect(loadAlertThresholds(storage)).toEqual(saved);
    expect(storage.getItem(ALERT_THRESHOLDS_KEY)).toBe(
      JSON.stringify({ scoreMin: 85, criticalMax: 4, cyclesMax: 1 }),
    );
  });

  it('falls back to defaults for missing or malformed storage', () => {
    expect(loadAlertThresholds(memoryStorage())).toEqual(DEFAULT_ALERT_THRESHOLDS);
    expect(
      loadAlertThresholds(memoryStorage({ [ALERT_THRESHOLDS_KEY]: '{not json' })),
    ).toEqual(DEFAULT_ALERT_THRESHOLDS);
  });

  it('clamps values into their valid ranges', () => {
    expect(normalizeAlertThresholds({ scoreMin: -5, criticalMax: -1, cyclesMax: -3 })).toEqual({
      scoreMin: 0,
      criticalMax: 0,
      cyclesMax: 0,
    });
    expect(normalizeAlertThresholds({ scoreMin: 140 })).toEqual({
      scoreMin: 100,
      criticalMax: 10,
      cyclesMax: 0,
    });
    expect(normalizeAlertThresholds({ scoreMin: 69.6 })).toEqual({
      scoreMin: 70,
      criticalMax: 10,
      cyclesMax: 0,
    });
  });
});
