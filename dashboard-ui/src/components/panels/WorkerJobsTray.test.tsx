import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { WorkerJobsTray } from './WorkerJobsTray';
import { api } from '@/lib/api';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      getWorkerStatus: vi.fn(),
      cancelWorkerJob: vi.fn().mockResolvedValue({ status: 'cancelled', job: {} }),
      startAnalysis: vi.fn().mockResolvedValue({ task_id: 'new-1' }),
    },
  };
});

describe('WorkerJobsTray (UX-07)', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    sessionStorage.setItem('isStaticMode', 'false');
  });

  it('lists worker jobs and supports cancel on pending and retry on failed', async () => {
    vi.mocked(api.getWorkerStatus).mockResolvedValue({
      jobs: [
        { id: 'job-1', type: 'analysis', status: 'pending', params: { project_id: 'p1' }, progress: 'Queued' },
        { id: 'job-2', type: 'analysis', status: 'failed', params: { project_id: 'p2' }, progress: 'Failed' },
      ],
      watchers: {},
      metrics: {},
    });

    const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    render(
      <QueryClientProvider client={qc}>
        <WorkerJobsTray />
      </QueryClientProvider>
    );

    fireEvent.click(screen.getByTestId('worker-jobs-trigger'));

    await waitFor(() => {
      expect(screen.getByText(/analysis · p1/)).toBeInTheDocument();
      expect(screen.getByText(/analysis · p2/)).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Cancel job-1|Cancelar job-1/i }));
    await waitFor(() => expect(api.cancelWorkerJob).toHaveBeenCalledWith('job-1'));

    fireEvent.click(screen.getByRole('button', { name: /Retry p2|Reintentar p2/i }));
    await waitFor(() => expect(api.startAnalysis).toHaveBeenCalledWith('p2'));
  });
});
