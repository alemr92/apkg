/**
 * Threshold alerts derived from the persisted analysis model.
 *
 * Alerts are computed from real analysis data (architecture score, critical
 * findings and dependency cycles). Thresholds are stored in the browser so a
 * user can tune them without a backend change.
 */

export interface AlertThresholds {
  scoreMin: number;
  criticalMax: number;
  cyclesMax: number;
}

export type AlertMetric = 'score' | 'critical' | 'cycles';
export type AlertSeverity = 'critical' | 'high' | 'medium';

export interface ThresholdAlert {
  id: AlertMetric;
  severity: AlertSeverity;
  value: number;
  threshold: number;
  route: 'overview' | 'risks' | 'architecture';
}

export interface AlertMetrics {
  score: number | null;
  critical: number | null;
  cycles: number | null;
}

export const ALERT_THRESHOLDS_KEY = 'apkg.alertThresholds.v1';
export const ALERT_THRESHOLDS_EVENT = 'apkg:alert-thresholds';

export const DEFAULT_ALERT_THRESHOLDS: AlertThresholds = {
  scoreMin: 70,
  criticalMax: 10,
  cyclesMax: 0,
};

const SEVERITY_RANK: Record<AlertSeverity, number> = {
  critical: 0,
  high: 1,
  medium: 2,
};

function clampInteger(value: unknown, fallback: number, min: number, max: number): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, Math.round(numeric)));
}

export function normalizeAlertThresholds(
  input: Partial<AlertThresholds> | null | undefined,
): AlertThresholds {
  return {
    scoreMin: clampInteger(input?.scoreMin, DEFAULT_ALERT_THRESHOLDS.scoreMin, 0, 100),
    criticalMax: clampInteger(
      input?.criticalMax,
      DEFAULT_ALERT_THRESHOLDS.criticalMax,
      0,
      100_000,
    ),
    cyclesMax: clampInteger(input?.cyclesMax, DEFAULT_ALERT_THRESHOLDS.cyclesMax, 0, 100_000),
  };
}

function resolveStorage(storage?: Storage): Storage | null {
  if (storage) return storage;
  try {
    return typeof localStorage === 'undefined' ? null : localStorage;
  } catch {
    return null;
  }
}

export function loadAlertThresholds(storage?: Storage): AlertThresholds {
  const target = resolveStorage(storage);
  if (!target) return { ...DEFAULT_ALERT_THRESHOLDS };

  try {
    const raw = target.getItem(ALERT_THRESHOLDS_KEY);
    if (!raw) return { ...DEFAULT_ALERT_THRESHOLDS };
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return { ...DEFAULT_ALERT_THRESHOLDS };
    return normalizeAlertThresholds(parsed as Partial<AlertThresholds>);
  } catch {
    return { ...DEFAULT_ALERT_THRESHOLDS };
  }
}

export function saveAlertThresholds(
  thresholds: Partial<AlertThresholds>,
  storage?: Storage,
): AlertThresholds {
  const normalized = normalizeAlertThresholds(thresholds);
  const target = resolveStorage(storage);

  try {
    target?.setItem(ALERT_THRESHOLDS_KEY, JSON.stringify(normalized));
  } catch {
    /* storage can be full or disabled; the in-memory value still applies */
  }

  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(ALERT_THRESHOLDS_EVENT));
  }

  return normalized;
}

function toNumber(value: unknown): number | null {
  if (typeof value === 'number') {
    return Number.isFinite(value) ? value : null;
  }
  if (typeof value === 'string' && value.trim() !== '') {
    const numeric = Number(value);
    return Number.isFinite(numeric) ? numeric : null;
  }
  return null;
}

function firstNumber(...values: unknown[]): number | null {
  for (const value of values) {
    const numeric = toNumber(value);
    if (numeric !== null) return numeric;
  }
  return null;
}

function arrayLength(value: unknown): number | null {
  return Array.isArray(value) ? value.length : null;
}

export function readAlertMetrics(model: unknown): AlertMetrics {
  const root = (model ?? {}) as Record<string, any>;
  const architecture = root.architecture_analysis ?? {};
  const smells = root.smell_analysis ?? {};

  const score = firstNumber(
    architecture?.score?.overall,
    root.summary?.archScore?.overall,
    root.architecture_score?.overall_score,
  );

  // The analysis persists severity counts in `smell_analysis.summary` and the
  // full lists in `smell_analysis.by_severity`. The architecture block has its
  // own summary, which is used only as a fallback.
  const critical = firstNumber(
    smells?.summary?.critical,
    arrayLength(smells?.by_severity?.critical),
    architecture?.smells?.summary?.by_severity?.critical,
    architecture?.smells?.summary?.critical,
  );

  const cycles = firstNumber(
    architecture?.graph?.num_cycles,
    architecture?.graph?.cycleCount,
    arrayLength(architecture?.graph?.cycles),
  );

  return { score, critical, cycles };
}

export function evaluateThresholds(
  model: unknown,
  thresholds: AlertThresholds = DEFAULT_ALERT_THRESHOLDS,
): ThresholdAlert[] {
  const limits = normalizeAlertThresholds(thresholds);
  const { score, critical, cycles } = readAlertMetrics(model);
  const alerts: ThresholdAlert[] = [];

  if (score !== null && score < limits.scoreMin) {
    alerts.push({
      id: 'score',
      severity: score <= limits.scoreMin - 20 ? 'critical' : 'high',
      value: Math.round(score),
      threshold: limits.scoreMin,
      route: 'overview',
    });
  }

  if (critical !== null && critical > limits.criticalMax) {
    alerts.push({
      id: 'critical',
      severity: critical >= Math.max(1, limits.criticalMax * 2) ? 'critical' : 'high',
      value: critical,
      threshold: limits.criticalMax,
      route: 'risks',
    });
  }

  if (cycles !== null && cycles > limits.cyclesMax) {
    alerts.push({
      id: 'cycles',
      severity: 'high',
      value: cycles,
      threshold: limits.cyclesMax,
      route: 'architecture',
    });
  }

  return alerts.sort((a, b) => SEVERITY_RANK[a.severity] - SEVERITY_RANK[b.severity]);
}
