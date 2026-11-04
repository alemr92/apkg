import { create } from 'zustand';

const DEFAULT_FILTERS = {
  query: '',
  type: 'all',
  httpMethod: 'all',
  componentType: null,
  riskLevel: null,
};

// Premium accent set. The signal colour is gold by default; the data palette
// (teal / rose / sky / emerald / coral) is used for charts and status, never as
// a second competing brand colour.
export const ACCENT_VALUES = {
  light: {
    gold: '#9a6f13',
    teal: '#0f766e',
    rose: '#b03a72',
    sky: '#1d4ed8',
    emerald: '#047857',
    coral: '#b42318',
    // Legacy name kept so an existing saved preference still resolves.
    violet: '#9a6f13',
  },
  dark: {
    gold: '#e9c46a',
    teal: '#5eead4',
    rose: '#f9a8d4',
    sky: '#93c5fd',
    emerald: '#6ee7b7',
    coral: '#f87171',
    violet: '#e9c46a',
  },
};

export function applyAccentColor(theme, accent) {
  if (typeof document === 'undefined') return;
  const palette = ACCENT_VALUES[theme] || ACCENT_VALUES.dark;
  const color = palette[accent] || palette.gold;
  const root = document.documentElement;
  root.style.setProperty('--violet', color);
  root.style.setProperty('--primary', color);
  root.style.setProperty('--violet-solid', color);
  root.style.setProperty('--primary-solid', color);
  root.style.setProperty('--ring', color);
}

function readInitialState() {
  if (typeof window === 'undefined') {
    return { theme: 'dark', locale: 'es', accentColor: 'gold' };
  }
  // The premium identity is dark-first. A saved explicit preference still wins.
  return {
    theme: localStorage.getItem('theme') || 'dark',
    locale: localStorage.getItem('locale') || 'es',
    accentColor: localStorage.getItem('accent') || 'gold',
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
