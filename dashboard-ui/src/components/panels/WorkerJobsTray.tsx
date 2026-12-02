import { useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Activity, RefreshCw, XCircle } from 'lucide-react';
import { api } from '@/lib/api';
import { queryKeys } from '@/lib/queryKeys';
import { useTranslation } from '@/hooks/useTranslation';
import { EmptyState } from '@/components/shared/RouteState';

export function WorkerJobsTray() {
  const { locale } = useTranslation();
  const isEs = locale === 'es';
  const [open, setOpen] = useState(false);
  const queryClient = useQueryClient();
  const isStatic = sessionStorage.getItem('isStaticMode') === 'true';

  const { data } = useQuery({
    queryKey: queryKeys.workerStatus(),
    queryFn: () => api.getWorkerStatus(),
    refetchInterval: open ? 4000 : 12000,
    enabled: !isStatic,
    retry: false,
  });

  const cancelMutation = useMutation({
    mutationFn: (jobId: string) => api.cancelWorkerJob(jobId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.workerStatus() }),
  });

  const retryMutation = useMutation({
    mutationFn: (projectId: string) => api.startAnalysis(projectId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: queryKeys.workerStatus() }),
  });

  const jobs = Array.isArray(data?.jobs) ? data.jobs : [];
  const activeCount = jobs.filter((j) => j.status === 'pending' || j.status === 'running').length;

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-label={isEs ? 'Trabajos en segundo plano' : 'Background jobs'}
        data-testid="worker-jobs-trigger"
        className="relative flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border)] text-[var(--foreground)] transition-colors hover:bg-[var(--surface-muted)]"
      >
        <Activity size={16} aria-hidden="true" />
        {activeCount > 0 && (
          <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[var(--primary)] px-1 text-[10px] font-bold text-[var(--primary-foreground)]">
            {activeCount}
          </span>
        )}
      </button>

      {open && (
        <div
          role="region"
          aria-label={isEs ? 'Centro de trabajos asíncronos' : 'Async jobs center'}
          data-testid="worker-jobs-tray"
          className="absolute right-0 top-11 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-[var(--border)] bg-[var(--popover)] p-3 shadow-2xl"
        >
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold text-[var(--foreground)]">
              {isEs ? 'Trabajos asíncronos' : 'Background Jobs'}
            </h3>
            <span className="text-[11px] text-[var(--muted-foreground)]">
              {jobs.length}
            </span>
          </div>

          {jobs.length === 0 ? (
            <EmptyState
              title={isEs ? 'Sin trabajos recientes' : 'No recent jobs'}
              description={
                isEs
                  ? 'Los análisis y exportaciones en segundo plano aparecerán aquí.'
                  : 'Background analyses and exports will appear here.'
              }
            />
          ) : (
            <ul className="max-h-64 space-y-2 overflow-y-auto">
              {jobs.slice(0, 12).map((job) => {
                const jobId = String(job.id || '');
                const status = String(job.status || 'unknown');
                const projectId = job.params?.project_id ? String(job.params.project_id) : '';
                return (
                  <li
                    key={jobId}
                    className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-2.5 py-2 text-xs"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-[var(--foreground)]">
                        {String(job.type || 'job')} {projectId ? `· ${projectId}` : ''}
                      </p>
                      <p className="truncate text-[11px] text-[var(--muted-foreground)]">
                        {status}
                        {job.progress ? ` — ${String(job.progress)}` : ''}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1">
                      {status === 'pending' && jobId && (
                        <button
                          type="button"
                          onClick={() => cancelMutation.mutate(jobId)}
                          aria-label={isEs ? `Cancelar ${jobId}` : `Cancel ${jobId}`}
                          className="rounded p-1 text-[var(--coral)] hover:bg-[var(--surface-muted)]"
                        >
                          <XCircle size={14} aria-hidden="true" />
                        </button>
                      )}
                      {status === 'failed' && projectId && job.type === 'analysis' && (
                        <button
                          type="button"
                          onClick={() => retryMutation.mutate(projectId)}
                          aria-label={isEs ? `Reintentar ${projectId}` : `Retry ${projectId}`}
                          className="rounded p-1 text-[var(--primary)] hover:bg-[var(--surface-muted)]"
                        >
                          <RefreshCw size={14} aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
