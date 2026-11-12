import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  clearReportHistory,
  loadReportHistory,
  REPORTS_STORAGE_PREFIX,
  saveReportHistory,
} from './reportHistory';

interface Report {
  id: string;
  name: string;
}

describe('report history storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('round-trips reports per project', () => {
    const reports: Report[] = [{ id: '1', name: 'Onboarding' }];

    saveReportHistory('project-a', reports);

    expect(loadReportHistory<Report>('project-a')).toEqual(reports);
    expect(loadReportHistory<Report>('project-b')).toEqual([]);
  });

  it('uses a stable, versioned key', () => {
    saveReportHistory('project-a', []);

    expect(localStorage.getItem(`${REPORTS_STORAGE_PREFIX}.project-a`)).toBe('[]');
  });

  it('falls back to the default key when no project is active', () => {
    saveReportHistory(undefined, [{ id: '1', name: 'Audit' }]);

    expect(loadReportHistory<Report>(undefined)).toHaveLength(1);
    expect(localStorage.getItem(`${REPORTS_STORAGE_PREFIX}.default`)).toContain('Audit');
  });

  it('returns an empty list for invalid JSON', () => {
    localStorage.setItem(`${REPORTS_STORAGE_PREFIX}.project-a`, '{not-json');

    expect(loadReportHistory<Report>('project-a')).toEqual([]);
  });

  it('returns an empty list when the stored value is not an array', () => {
    localStorage.setItem(`${REPORTS_STORAGE_PREFIX}.project-a`, '{"id":"1"}');

    expect(loadReportHistory<Report>('project-a')).toEqual([]);
  });

  it('clears only the requested project history', () => {
    saveReportHistory('project-a', [{ id: '1', name: 'A' }]);
    saveReportHistory('project-b', [{ id: '2', name: 'B' }]);

    clearReportHistory('project-a');

    expect(loadReportHistory<Report>('project-a')).toEqual([]);
    expect(loadReportHistory<Report>('project-b')).toEqual([{ id: '2', name: 'B' }]);
  });

  it('does not throw when storage rejects writes', () => {
    const setItem = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('QuotaExceededError');
    });

    expect(() => saveReportHistory('project-a', [])).not.toThrow();

    setItem.mockRestore();
  });
});
