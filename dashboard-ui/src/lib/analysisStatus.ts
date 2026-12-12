import type { AnalysisStatus } from './api';

/**
 * The analysis API reports failures as `error`, while older consumers read
 * `message`. Normalize both so the UI can always show the real reason.
 *
 * It also maps the snake_case stage fields from the API (`stage_index`,
 * `files_done`, …) to the camelCase shape the UI consumes.
 */
export function normalizeAnalysisStatus(
  status: AnalysisStatus & { [key: string]: unknown },
): AnalysisStatus {
  return {
    ...status,
    message: status.message ?? status.error,
    percent:
      status.percent ??
      (typeof status.percent === 'number' ? status.percent : undefined),
    stageIndex: status.stageIndex ?? (status.stage_index as number | undefined),
    stageTotal: status.stageTotal ?? (status.stage_total as number | undefined),
    filesDone: status.filesDone ?? (status.files_done as number | undefined),
    filesTotal: status.filesTotal ?? (status.files_total as number | undefined),
  };
}
