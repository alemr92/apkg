import { describe, it, expect, vi } from 'vitest';
import { act, render, screen, fireEvent } from '@testing-library/react';
import { EmptyState, ErrorState, LoadingState, RouteErrorBoundary, isChunkLoadError } from './RouteState';

function Boom({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error('Synthetic render crash');
  }
  return <div>Recovered view</div>;
}

describe('RouteState & RouteErrorBoundary (FE-04, UX-14, TR-05)', () => {
  it('renders EmptyState with honest unknown label', () => {
    render(
      <EmptyState
        title="No snapshots"
        description="Run an analysis first."
        unknownLabel="Unknown"
      />
    );
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText('No snapshots')).toBeInTheDocument();
    expect(screen.getByText('Unknown')).toBeInTheDocument();
  });

  it('renders ErrorState with role="alert", retry button, and Home link', () => {
    const onRetry = vi.fn();
    render(<ErrorState message="API offline" onRetry={onRetry} />);
    const alert = screen.getByRole('alert');
    expect(alert).toBeInTheDocument();
    expect(screen.getByText('API offline')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button'));
    expect(onRetry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole('link')).toHaveAttribute('href', '#/');
  });

  it('renders LoadingState with status role', () => {
    render(<LoadingState label="Loading project..." />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('Loading project...')).toBeInTheDocument();
  });

  it('isolates render errors in RouteErrorBoundary and recovers on retry', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    let shouldThrow = true;

    const { rerender } = render(
      <RouteErrorBoundary onRetry={() => { shouldThrow = false; }}>
        <Boom shouldThrow={shouldThrow} />
      </RouteErrorBoundary>
    );

    expect(screen.getByTestId('route-error-boundary')).toBeInTheDocument();
    expect(screen.getByText('Synthetic render crash')).toBeInTheDocument();

    rerender(
      <RouteErrorBoundary onRetry={() => { shouldThrow = false; }}>
        <Boom shouldThrow={false} />
      </RouteErrorBoundary>
    );
    fireEvent.click(screen.getByRole('button'));
    expect(screen.getByText('Recovered view')).toBeInTheDocument();
    spy.mockRestore();
  });

  it('offers a page reload instead of retry for stale chunk errors (FE-10)', () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const onReload = vi.fn();

    function ChunkBoom(): never {
      throw new Error('Failed to fetch dynamically imported module: http://x/chunk-abc.js');
    }

    render(
      <RouteErrorBoundary>
        <ChunkBoom />
      </RouteErrorBoundary>
    );

    expect(screen.getByTestId('error-state-reload')).toBeInTheDocument();
    act(() => {
      fireEvent.click(screen.getByTestId('error-state-reload'));
    });
    expect(onReload).not.toHaveBeenCalled();
    expect(isChunkLoadError(new Error('Loading chunk 5 failed'))).toBe(true);
    expect(isChunkLoadError(new Error('API offline'))).toBe(false);
    spy.mockRestore();
  });
});
