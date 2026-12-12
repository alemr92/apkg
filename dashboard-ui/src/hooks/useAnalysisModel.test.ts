import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { api } from '@/lib/api';
import { useDashboardStore } from '@/state/dashboardStore';
import { useToastStore } from '@/state/toastStore';
import { useAnalysisModel } from './useAnalysisModel';

vi.mock('@/lib/api', () => ({
  api: {
    getProjectModel: vi.fn(),
    getProject: vi.fn(),
    getAnalysisStatus: vi.fn(),
    startAnalysis: vi.fn(),
  },
  // API-04: default stream = unavailable → hook falls back to polling.
  createAnalysisStream: vi.fn(() => Promise.resolve(null)),
}));

import { createAnalysisStream } from '@/lib/api';

const getProjectModel = vi.mocked(api.getProjectModel);
const getProject = vi.mocked(api.getProject);
const getAnalysisStatus = vi.mocked(api.getAnalysisStatus);
const startAnalysis = vi.mocked(api.startAnalysis);
const createStream = vi.mocked(createAnalysisStream);

describe('useAnalysisModel', () => {
  beforeEach(() => {
    sessionStorage.clear();
    getProjectModel.mockReset();
    getProject.mockReset();
    getAnalysisStatus.mockReset();
    startAnalysis.mockReset();
    createStream.mockReset();
    createStream.mockResolvedValue(null);
    getProject.mockResolvedValue(undefined as never);
    useToastStore.getState().clear();
    useDashboardStore.setState({ locale: 'en' });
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

  it('notifies with a toast when a running analysis completes (PROD-10)', async () => {
    getProjectModel.mockResolvedValue({
      project_name: 'demo',
      metadata: {},
      entities: { controllers: [], services: [], repositories: [], dtos: [] },
    } as never);
    startAnalysis.mockResolvedValue(undefined as never);
    getAnalysisStatus.mockResolvedValue({
      status: 'running',
      percent: 60,
      stage: 'Building knowledge model...',
      progress: 'Building knowledge model...',
    } as never);

    const { result } = renderHook(() => useAnalysisModel('demo'));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    vi.useFakeTimers();
    await result.current.runAnalysis();
    await vi.advanceTimersByTimeAsync(2000);
    await vi.advanceTimersByTimeAsync(2000);

    expect(result.current.progress?.percent).toBe(60);

    getAnalysisStatus.mockResolvedValue({ status: 'completed' } as never);
    await vi.advanceTimersByTimeAsync(2000);

    const toasts = useToastStore.getState().toasts;
    expect(toasts).toHaveLength(1);
    expect(toasts[0]?.tone).toBe('success');
    expect(toasts[0]?.title).toBe('Analysis complete');
    vi.useRealTimers();
  });

  it('prefers the SSE stream when it delivers frames (API-04)', async () => {
    getProjectModel.mockResolvedValue({
      project_name: 'demo',
      metadata: {},
      entities: { controllers: [], services: [], repositories: [], dtos: [] },
    } as never);
    startAnalysis.mockResolvedValue(undefined as never);
    // Polling would say "running 10%"; the stream says 85% then completes.
    // A live stream must win and polling must not override it afterwards.
    getAnalysisStatus.mockResolvedValue({ status: 'running', percent: 10 } as never);

    let emitStatus: ((s: unknown) => void) | null = null;
    const close = vi.fn();
    createStream.mockImplementation(async (_id: string, onStatus: (s: never) => void) => {
      emitStatus = onStatus as (s: unknown) => void;
      return { close, connected: true } as never;
    });

    const { result } = renderHook(() => useAnalysisModel('demo'));
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await result.current.runAnalysis();
    await waitFor(() => expect(createStream).toHaveBeenCalled());
    expect(emitStatus).not.toBeNull();

    emitStatus!({ status: 'running', percent: 85, stage: 'parse' });
    await waitFor(() => expect(result.current.progress?.percent).toBe(85));

    emitStatus!({ status: 'completed' });
    // Completion flips the hook back to idle and reloads the model; the
    // reload lands on 'completed' once the fresh model resolves.
    await waitFor(() => expect(result.current.analysisStatus).not.toBe('running'));
    expect(close).toHaveBeenCalled();
  });
});
