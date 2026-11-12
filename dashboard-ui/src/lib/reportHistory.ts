/**
 * Browser persistence for generated report history.
 *
 * The history is intentionally local to the browser: APKG has no server-side
 * report registry, so the UI must not imply that reports are shared across
 * machines or users.
 */
export const REPORTS_STORAGE_PREFIX = 'apkg.generatedReports.v1';

function storageKey(projectId?: string): string {
  return `${REPORTS_STORAGE_PREFIX}.${projectId || 'default'}`;
}

export function loadReportHistory<T>(projectId?: string): T[] {
  try {
    const saved = localStorage.getItem(storageKey(projectId));
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch {
    // localStorage may be unavailable, disabled or contain invalid JSON.
    return [];
  }
}

export function saveReportHistory<T>(projectId: string | undefined, reports: T[]): void {
  try {
    localStorage.setItem(storageKey(projectId), JSON.stringify(reports));
  } catch {
    // localStorage may be unavailable or full; the in-memory state still works.
  }
}

export function clearReportHistory(projectId?: string): void {
  try {
    localStorage.removeItem(storageKey(projectId));
  } catch {
    // localStorage may be unavailable.
  }
}
