import { renderHook, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TimelineEntry } from '@/types';
import { api } from '@/lib/api';
import { useTimeline } from './useTimeline';

vi.mock('@/lib/api', () => ({
  api: {
    getProjectTimeline: vi.fn(),
  },
}));

const getProjectTimeline = vi.mocked(api.getProjectTimeline);

function entry(score: number): TimelineEntry {
  return {
    analyzed_at: `2026-10-${score > 80 ? '21' : '20'}T10:00:00Z`,
    score,
    grade: 'B',
    classes_count: 10,
    endpoints_count: 3,
    smells_count: 1,
  };
}

describe('useTimeline', () => {
  beforeEach(() => {
    getProjectTimeline.mockReset();
  });

  it('loads the project timeline', async () => {
    getProjectTimeline.mockResolvedValue([entry(75), entry(82)]);

    const { result } = renderHook(() => useTimeline('project-1'));

    expect(result.current.isLoading).toBe(true);
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(getProjectTimeline).toHaveBeenCalledWith('project-1', true);
    expect(result.current.timeline).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });

  it('returns an empty timeline and an error when the request fails', async () => {
    getProjectTimeline.mockRejectedValue(new Error('backend unavailable'));

    const { result } = renderHook(() => useTimeline('project-1'));

    await waitFor(() => expect(result.current.isLoading).toBe(false));

    expect(result.current.timeline).toEqual([]);
    expect(result.current.error?.message).toBe('backend unavailable');
  });

  it('reloads when the project changes', async () => {
    getProjectTimeline
      .mockResolvedValueOnce([entry(70)])
      .mockResolvedValueOnce([entry(90)]);

    const { result, rerender } = renderHook(({ projectId }) => useTimeline(projectId), {
      initialProps: { projectId: 'project-1' },
    });

    await waitFor(() => expect(result.current.timeline).toHaveLength(1));
    expect(result.current.timeline[0].score).toBe(70);

    rerender({ projectId: 'project-2' });

    await waitFor(() => expect(getProjectTimeline).toHaveBeenCalledWith('project-2', true));
    await waitFor(() => expect(result.current.timeline[0].score).toBe(90));
  });
});
