import { describe, expect, it } from 'vitest';
import { normalizeAnalysisStatus } from './analysisStatus';

describe('normalizeAnalysisStatus', () => {
  it('exposes the server error field as message for failed analyses', () => {
    const status = normalizeAnalysisStatus({
      status: 'failed',
      error: 'queue is full',
    });

    expect(status.message).toBe('queue is full');
    expect(status.status).toBe('failed');
  });

  it('keeps an explicit message when present', () => {
    const status = normalizeAnalysisStatus({
      status: 'failed',
      message: 'explicit reason',
      error: 'fallback reason',
    });

    expect(status.message).toBe('explicit reason');
  });

  it('does not invent a message for successful analyses', () => {
    const status = normalizeAnalysisStatus({ status: 'completed' });

    expect(status.message).toBeUndefined();
  });
});
