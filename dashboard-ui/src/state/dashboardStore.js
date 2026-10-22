import { create } from 'zustand';

const DEFAULT_FILTERS = {
  query: '',
  type: 'all',
  httpMethod: 'all',
  componentType: null,
  riskLevel: null,
};

export const ACCENT_VALUES = {
  light: {
    violet: 'oklch(0.54 0.22 285)',
    sky: 'oklch(0.68 0.15 230)',
    teal: 'oklch(0.70 0.12 190)',
    emerald: 'oklch(0.70 0.15 155)',
    amber: 'oklch(0.78 0.15 75)',
    coral: 'oklch(0.66 0.20 25)',
  },
  dark: {
    violet: 'oklch(0.72 0.22 295)',
    sky: 'oklch(0.75 0.18 220)',
    teal: 'oklch(0.78 0.16 185)',
    emerald: 'oklch(0.76 0.18 155)',
    amber: 'oklch(0.82 0.18 70)',
    coral: 'oklch(0.72 0.22 25)',
  },
};

export function applyAccentColor(theme, accent) {
  if (typeof document === 'undefined') return;
  const palette = ACCENT_VALUES[theme] || ACCENT_VALUES.light;
  const color = palette[accent] || palette.violet;
  document.documentElement.style.setProperty('--violet', color);
}

function readInitialState() {
  if (typeof window === 'undefined') {
    return { theme: 'light', locale: 'es', accentColor: 'violet' };
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)').matches;
  return {
    theme: localStorage.getItem('theme') || (prefersDark ? 'dark' : 'light'),
    locale: localStorage.getItem('locale') || 'es',
    accentColor: localStorage.getItem('accent') || 'violet',
  };
}

const initial = readInitialState();
if (typeof document !== 'undefined') {
  applyAccentColor(initial.theme, initial.accentColor);
}

export const useDashboardStore = create((set, get) => ({
  ...initial,
  drawerOpen: false,
  mobileSidebarOpen: false,
  activeSection: 'home',
  filters: DEFAULT_FILTERS,
  selectedComponent: null,
  selectedMethod: null,
  focusModule: null,
  analysisData: null,
  showImportModal: false,

  setTheme: (theme) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', theme);
      applyAccentColor(theme, get().accentColor);
    }
    set({ theme });
  },
  setLocale: (locale) => {
    if (typeof window !== 'undefined') localStorage.setItem('locale', locale);
    set({ locale });
  },
  setAccentColor: (accentColor) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('accent', accentColor);
      applyAccentColor(get().theme, accentColor);
    }
    set({ accentColor });
  },
  toggleTheme: () => set((state) => {
    const theme = state.theme === 'dark' ? 'light' : 'dark';
    if (typeof window !== 'undefined') {
      localStorage.setItem('theme', theme);
      applyAccentColor(theme, state.accentColor);
    }
    return { theme };
  }),
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setFilters: (patch) => set((state) => ({
    filters: typeof patch === 'function' ? patch(state.filters) : { ...state.filters, ...patch },
  })),
  setSelectedComponent: (selectedComponent) => set({ selectedComponent }),
  setSelectedMethod: (selectedMethod) => set({ selectedMethod }),
  setFocusModule: (focusModule) => set({ focusModule }),
  setAnalysisData: (analysisData) => set({ analysisData }),
  setShowImportModal: (showImportModal) => set({ showImportModal }),
}));

// Convenience hooks
export const useAnalysisData = () => useDashboardStore((state) => state.analysisData);
export const useTheme = () => useDashboardStore((state) => state.theme);
export const useActiveSection = () => useDashboardStore((state) => state.activeSection);
export const useFilters = () => useDashboardStore((state) => state.filters);
