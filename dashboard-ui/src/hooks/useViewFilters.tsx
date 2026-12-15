import { createContext, useContext, useState, type ReactNode } from 'react';
import { useViewState, type ViewState } from './useViewState';

type ViewFiltersPatch = Partial<ViewState>;

interface ViewFiltersValue {
  state: ViewState;
  setState: (patch: ViewFiltersPatch) => void;
}

const EMPTY: ViewState = {
  q: '', severity: '', type: '', entity: '', view: '', finding: '', tab: '', density: '',
};

const ViewFiltersContext = createContext<ViewFiltersValue | null>(null);

/**
 * Shares project view filters with the URL when rendered inside the dashboard.
 * Views can also be rendered in isolation (tests, storybook) and keep working
 * with local state instead of requiring a router.
 */
export function ViewFiltersProvider({ children }: { children: ReactNode }) {
  const { state, setViewState } = useViewState();
  return (
    <ViewFiltersContext.Provider value={{ state, setState: setViewState }}>
      {children}
    </ViewFiltersContext.Provider>
  );
}

export function useViewFilters(): ViewFiltersValue {
  const context = useContext(ViewFiltersContext);
  const [local, setLocal] = useState<ViewState>(EMPTY);

  if (context) {
    return context;
  }

  return {
    state: local,
    setState: (patch) => setLocal((previous) => ({ ...previous, ...patch })),
  };
}
