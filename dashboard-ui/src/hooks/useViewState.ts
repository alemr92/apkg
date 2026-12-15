import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';

export interface ViewState {
  q: string;
  severity: string;
  type: string;
  entity: string;
  view: string;
  /** Deep link to a finding: "EntityName" or "EntityName:line" (PROD-06). */
  finding: string;
  /** Detail-panel tab to open: overview|code|methods|dependencies|insights. */
  tab: string;
  /** Per-table row density persisted in the URL (UX27-06): compact|comfortable. */
  density: string;
}

/**
 * Synchronizes view filters, sub-view, and selected entity with URL search params (FE-07, UX-04).
 */
export function useViewState() {
  const [searchParams, setSearchParams] = useSearchParams();

  const state: ViewState = useMemo(
    () => ({
      q: searchParams.get('q') ?? '',
      severity: searchParams.get('severity') ?? '',
      type: searchParams.get('type') ?? '',
      entity: searchParams.get('entity') ?? '',
      view: searchParams.get('view') ?? '',
      finding: searchParams.get('finding') ?? '',
      tab: searchParams.get('tab') ?? '',
      density: searchParams.get('density') ?? '',
    }),
    [searchParams],
  );

  const setViewState = useCallback(
    (patch: Partial<ViewState>) => {
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(patch)) {
            if (value === undefined || value === '') {
              next.delete(key);
            } else {
              next.set(key, value);
            }
          }
          return next;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const clearViewState = useCallback(() => {
    setSearchParams(new URLSearchParams(), { replace: true });
  }, [setSearchParams]);

  return { state, setViewState, clearViewState };
}
