import { describe, it, expect, vi } from 'vitest';
import { QueryClient } from '@tanstack/react-query';
import { queryKeys, invalidateProjectRelated, invalidateReportsRelated } from './queryKeys';

describe('queryKeys factory (FE-06)', () => {
  it('produces stable tuple keys', () => {
    expect(queryKeys.health()).toEqual(['health']);
    expect(queryKeys.projects()).toEqual(['projects']);
    expect(queryKeys.project('p1')).toEqual(['projects', 'p1']);
    expect(queryKeys.boundedContexts('p1')).toEqual(['bounded-contexts', 'p1']);
    expect(queryKeys.workerStatus()).toEqual(['worker-status']);
  });

  it('invalidates related project and report queries', async () => {
    const qc = new QueryClient();
    const spy = vi.spyOn(qc, 'invalidateQueries');

    await invalidateProjectRelated(qc);
    expect(spy).toHaveBeenCalledWith({ queryKey: ['projects'] });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['portfolio'] });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['portfolio-summary'] });

    await invalidateReportsRelated(qc);
    expect(spy).toHaveBeenCalledWith({ queryKey: ['reports'] });
    expect(spy).toHaveBeenCalledWith({ queryKey: ['report-schedules'] });
  });
});
