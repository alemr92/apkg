import type { QueryClient } from '@tanstack/react-query';

/**
 * Centralized React Query key factory and invalidation helpers (FE-06).
 */
export const queryKeys = {
  health: () => ['health'] as const,
  projects: () => ['projects'] as const,
  project: (projectId: string) => ['projects', projectId] as const,
  portfolio: () => ['portfolio'] as const,
  portfolioSummary: () => ['portfolio-summary'] as const,
  reports: () => ['reports'] as const,
  reportSchedules: () => ['report-schedules'] as const,
  integrations: () => ['integrations'] as const,
  capabilities: () => ['capabilities'] as const,
  boundedContexts: (projectId: string) => ['bounded-contexts', projectId] as const,
  workerStatus: () => ['worker-status'] as const,
} as const;

export async function invalidateProjectRelated(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.projects() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.portfolio() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.portfolioSummary() }),
  ]);
}

export async function invalidateReportsRelated(queryClient: QueryClient): Promise<void> {
  await Promise.all([
    queryClient.invalidateQueries({ queryKey: queryKeys.reports() }),
    queryClient.invalidateQueries({ queryKey: queryKeys.reportSchedules() }),
  ]);
}
