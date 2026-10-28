import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';
import { useAnalysisModel } from './useAnalysisModel';

vi.mock('@/lib/api', () => ({
  api: {
    getProjectModel: vi.fn(),
    getAnalysisStatus: vi.fn(),
    startAnalysis: vi.fn(),
  },
}));

const getProjectModel = vi.mocked(api.getProjectModel);
const getAnalysisStatus = vi.mocked(api.getAnalysisStatus);

describe('useAnalysisModel', () => {
  beforeEach(() => {
    sessionStorage.clear();
    getProjectModel.mockReset();
    getAnalysisStatus.mockReset();
  });

  it('shows the persisted failure reason when loading a failed analysis', async () => {
    getProjectModel.mockRejectedValue(
      Object.assign(new Error('not found'), { status: 404 }),
    );
    getAnalysisStatus.mockResolvedValue({
      status: 'failed',
      message: 'queue is full',
    });

    const { result } = renderHook(() => useAnalysisModel('failed-project'));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.analysisStatus).toBe('failed');
    expect(result.current.error?.message).toBe('queue is full');
  });
});
