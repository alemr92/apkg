import { create } from 'zustand';

const DEFAULT_FILTERS = {
  query: '',
  type: 'all',
  httpMethod: 'all',
  componentType: null,
  riskLevel: null,
};

export const useDashboardStore = create((set) => ({
  theme: 'light',
  locale: 'es',
  drawerOpen: false,
  activeSection: 'home',
  filters: DEFAULT_FILTERS,
  selectedComponent: null,
  selectedMethod: null,
  focusModule: null,
  analysisData: null,
  setTheme: (theme) => set({ theme }),
  setLocale: (locale) => set({ locale }),
  toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setFilters: (patch) => set((state) => ({ filters: typeof patch === 'function' ? patch(state.filters) : { ...state.filters, ...patch } })),
  setSelectedComponent: (selectedComponent) => set({ selectedComponent }),
  setSelectedMethod: (selectedMethod) => set({ selectedMethod }),
  setFocusModule: (focusModule) => set({ focusModule }),
  setAnalysisData: (analysisData) => set({ analysisData }),
}));

// Convenience hook for analysis data
export const useAnalysisData = () => useDashboardStore((state) => state.analysisData);
