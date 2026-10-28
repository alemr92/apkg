import type { AnalysisStatus } from './api';

/**
 * The analysis API reports failures as `error`, while older consumers read
 * `message`. Normalize both so the UI can always show the real reason.
 */
export function normalizeAnalysisStatus(status: AnalysisStatus): AnalysisStatus {
  return {
    ...status,
    message: status.message ?? status.error,
  };
}
