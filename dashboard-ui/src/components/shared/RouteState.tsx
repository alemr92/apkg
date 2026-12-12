import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, Home, Inbox, RefreshCw, RefreshCcw } from 'lucide-react';
import { useTranslation } from '@/hooks/useTranslation';

export interface EmptyStateProps {
  icon?: ReactNode;
  title?: string;
  description?: string;
  action?: ReactNode;
  unknownLabel?: string;
  testId?: string;
}

export function EmptyState({
  icon,
  title,
  description,
  action,
  unknownLabel,
  testId = 'empty-state',
}: EmptyStateProps) {
  const { t } = useTranslation();
  return (
    <div
      data-testid={testId}
      className="flex flex-col items-center justify-center rounded-xl border border-dashed px-6 py-10 text-center"
      style={{
        borderColor: 'var(--border)',
        background: 'var(--surface)',
      }}
    >
      <div
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-full"
        style={{ background: 'var(--surface-elevated, var(--surface))', color: 'var(--muted-foreground)' }}
        aria-hidden="true"
      >
        {icon ?? <Inbox size={20} />}
      </div>
      <h3 className="text-sm font-semibold text-[var(--foreground)]">
        {title || t.get('routeState.emptyTitle')}
      </h3>
      <p className="mt-1 max-w-md text-xs text-[var(--muted-foreground)]">
        {description || t.get('routeState.emptyDescription')}
      </p>
      {unknownLabel && (
        <span
          className="mt-2 inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-medium"
          style={{ borderColor: 'var(--border)', color: 'var(--muted-foreground)' }}
        >
          {unknownLabel}
        </span>
      )}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export interface ErrorStateProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
  homeHref?: string;
  testId?: string;
  /** When set, renders a full-page reload action instead of the in-place retry (FE-10). */
  onReload?: () => void;
}

export function ErrorState({
  title,
  message,
  onRetry,
  homeHref = '/',
  testId = 'error-state',
  onReload,
}: ErrorStateProps) {
  const { t } = useTranslation();
  return (
    <div
      role="alert"
      data-testid={testId}
      className="flex flex-col items-center justify-center rounded-xl border px-6 py-10 text-center"
      style={{
        borderColor: 'var(--coral, #ef4444)',
        background: 'var(--surface)',
      }}
    >
      <div
        className="mb-3 flex h-11 w-11 items-center justify-center rounded-full"
        style={{ background: 'rgba(239, 68, 68, 0.12)', color: 'var(--coral, #ef4444)' }}
        aria-hidden="true"
      >
        <AlertTriangle size={20} />
      </div>
      <h3 className="text-sm font-semibold text-[var(--foreground)]">
        {title || t.get('routeState.errorTitle')}
      </h3>
      <p className="mt-1 max-w-lg text-xs text-[var(--muted-foreground)]">
        {message || t.get('routeState.errorDescription')}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
        {onReload ? (
          <button
            type="button"
            onClick={onReload}
            data-testid="error-state-reload"
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
            style={{ background: 'var(--primary)' }}
          >
            <RefreshCcw size={13} aria-hidden="true" />
            {t.get('routeState.reloadPage')}
          </button>
        ) : (
          onRetry && (
            <button
              type="button"
              onClick={onRetry}
              className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-white transition-opacity hover:opacity-90"
              style={{ background: 'var(--primary)' }}
            >
              <RefreshCw size={13} aria-hidden="true" />
              {t.get('routeState.retry')}
            </button>
          )
        )}
        <a
          href={`#${homeHref}`}
          onClick={(e) => {
            if (homeHref.startsWith('/')) {
              e.preventDefault();
              window.location.hash = `#${homeHref}`;
            }
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold text-[var(--foreground)] hover:bg-[var(--surface)]"
          style={{ borderColor: 'var(--border)' }}
        >
          <Home size={13} aria-hidden="true" />
          {t.get('routeState.backHome')}
        </a>
      </div>
    </div>
  );
}

export function LoadingState({ label }: { label?: string }) {
  const { t } = useTranslation();
  return (
    <div
      className="w-full min-w-0 space-y-4 px-3 py-5 sm:px-6 sm:py-8"
      role="status"
      aria-live="polite"
      data-testid="loading-state"
    >
      <div className="skeleton h-4 w-40" />
      <div className="skeleton h-8 w-64 max-w-full" />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
        <div className="skeleton h-28" />
      </div>
      <span className="sr-only">{label || t.get('workspace.loading')}</span>
    </div>
  );
}

interface RouteErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
  onRetry?: () => void;
  homeHref?: string;
}

interface RouteErrorBoundaryState {
  error: Error | null;
}

/**
 * Vite/Rollup surface a failed dynamic import (stale chunk after a deploy)
 * as an error whose message/name mentions the chunk or the failed fetch.
 * Those get a dedicated recovery: a full page reload fetches the current
 * bundle instead of retrying the same missing module in place (FE-10).
 */
/** Seam kept tiny so tests can assert the reload without a real navigation. */
export function reloadPage(): void {
  window.location.reload();
}

export function isChunkLoadError(error: Error | null): boolean {
  if (!error) return false;
  const text = `${error.name} ${error.message}`.toLowerCase();
  return (
    text.includes('chunk') ||
    text.includes('failed to fetch dynamically imported module') ||
    text.includes('loading chunk') ||
    text.includes('dynamically imported module') ||
    text.includes('importing a module script failed')
  );
}

function ChunkErrorState({
  isChunkError,
  message,
  onRetry,
  homeHref,
}: {
  isChunkError: boolean;
  message: string;
  onRetry: () => void;
  homeHref: string;
}) {
  const { t } = useTranslation();
  if (!isChunkError) {
    return (
      <ErrorState message={message} onRetry={onRetry} homeHref={homeHref} testId="route-error-boundary" />
    );
  }
  return (
    <ErrorState
      title={t.get('routeState.chunkTitle')}
      message={t.get('routeState.chunkDescription')}
      // A stale lazy chunk only recovers by fetching the current bundle.
      onReload={() => reloadPage()}
      homeHref={homeHref}
      testId="route-error-boundary"
    />
  );
}

export class RouteErrorBoundary extends Component<
  RouteErrorBoundaryProps,
  RouteErrorBoundaryState
> {
  state: RouteErrorBoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): RouteErrorBoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('RouteErrorBoundary caught render error:', error, info.componentStack);
  }

  componentDidUpdate(prevProps: RouteErrorBoundaryProps): void {
    if (prevProps.resetKey !== this.props.resetKey && this.state.error) {
      this.setState({ error: null });
    }
  }

  private handleRetry = () => {
    this.setState({ error: null });
    this.props.onRetry?.();
  };

  render() {
    if (this.state.error) {
      const chunkError = isChunkLoadError(this.state.error);
      return (
        <div className="mx-auto max-w-2xl px-4 py-12">
          <ChunkErrorState
            isChunkError={chunkError}
            message={this.state.error.message}
            onRetry={this.handleRetry}
            homeHref={this.props.homeHref || '/'}
          />
        </div>
      );
    }
    return this.props.children;
  }
}
