import { create } from 'zustand';
import type { Entity, Method, AnalysisModel } from '@/types';

// ─── Filter Types ─────────────────────────────────────────────────────────────

export interface DashboardFilters {
  query: string;
  type: 'all' | 'controller' | 'service' | 'repository' | 'dto';
  httpMethod: 'all' | 'GET' | 'POST' | 'PUT' | 'DELETE' | 'PATCH';
  componentType: string | null;
  riskLevel: 'critical' | 'high' | 'medium' | 'low' | null;
}

const DEFAULT_FILTERS: DashboardFilters = {
  query: '',
  type: 'all',
  httpMethod: 'all',
  componentType: null,
  riskLevel: null,
};

// ─── Accent Colors Constants ──────────────────────────────────────────────────

export const ACCENT_VALUES = {
  light: {
    violet: 'oklch(0.60 0.24 285)',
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
  }
};

export function applyAccentColor(theme: 'light' | 'dark', accent: string) {
  if (typeof window === 'undefined') return;
  const colorVal = ACCENT_VALUES[theme]?.[accent as keyof typeof ACCENT_VALUES['light']] || ACCENT_VALUES[theme].violet;
  document.documentElement.style.setProperty('--violet', colorVal);
}

// ─── Store State ──────────────────────────────────────────────────────────────

export interface DashboardState {
  theme: 'light' | 'dark';
  locale: 'es' | 'en';
  accentColor: string;
  drawerOpen: boolean;
  mobileSidebarOpen: boolean;
  activeSection: string;
  filters: DashboardFilters;
  selectedComponent: Entity | null;
  selectedMethod: Method | null;
  focusModule: string | null;
  analysisData: AnalysisModel | null;
  showImportModal: boolean;
}

// ─── Store Actions ────────────────────────────────────────────────────────────

export interface DashboardActions {
  setTheme: (theme: 'light' | 'dark') => void;
  setLocale: (locale: 'es' | 'en') => void;
  setAccentColor: (accent: string) => void;
  toggleTheme: () => void;
  setDrawerOpen: (drawerOpen: boolean) => void;
  setMobileSidebarOpen: (mobileSidebarOpen: boolean) => void;
  setActiveSection: (activeSection: string) => void;
  setFilters: (patch: Partial<DashboardFilters> | ((prev: DashboardFilters) => DashboardFilters)) => void;
  setSelectedComponent: (selectedComponent: Entity | null) => void;
  setSelectedMethod: (selectedMethod: Method | null) => void;
  setFocusModule: (focusModule: string | null) => void;
  setAnalysisData: (analysisData: AnalysisModel | null) => void;
  setShowImportModal: (open: boolean) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export type DashboardStore = DashboardState & DashboardActions;

export const useDashboardStore = create<DashboardStore>((set) => {
  // Load theme and locale from localStorage
  const prefersDark = typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches;
  const savedTheme = (localStorage.getItem('theme') || (prefersDark ? 'dark' : 'light')) as 'light' | 'dark';
  const savedLocale = (localStorage.getItem('locale') || 'es') as 'es' | 'en';
  const savedAccent = (localStorage.getItem('accent') || 'violet') as string;

  if (typeof window !== 'undefined') {
    // Apply initial colors
    applyAccentColor(savedTheme, savedAccent);
  }

  return {
    // Initial state
    theme: savedTheme,
    locale: savedLocale,
    accentColor: savedAccent,
    drawerOpen: false,
    mobileSidebarOpen: false,
    activeSection: 'overview',
    filters: DEFAULT_FILTERS,
    selectedComponent: null,
    selectedMethod: null,
    focusModule: null,
    showImportModal: false,
    analysisData: null,

    // Actions
    setTheme: (theme) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', theme);
        const savedAccent = localStorage.getItem('accent') || 'violet';
        applyAccentColor(theme, savedAccent);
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
        const currentTheme = useDashboardStore.getState().theme;
        applyAccentColor(currentTheme, accentColor);
      }
      set({ accentColor });
    },
    toggleTheme: () => set((state) => {
      const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined') {
        localStorage.setItem('theme', nextTheme);
        applyAccentColor(nextTheme, state.accentColor);
      }
      return { theme: nextTheme };
    }),
    setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
    setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
    setActiveSection: (activeSection) => set({ activeSection }),
    setFilters: (patch) => 
      set((state) => ({ 
        filters: typeof patch === 'function' ? patch(state.filters) : { ...state.filters, ...patch } 
      })),
    setSelectedComponent: (selectedComponent) => set({ selectedComponent }),
    setSelectedMethod: (selectedMethod) => set({ selectedMethod }),
    setFocusModule: (focusModule) => set({ focusModule }),
    setAnalysisData: (analysisData) => set({ analysisData }),
    setShowImportModal: (showImportModal) => set({ showImportModal }),
  };
});

// ─── Convenience Hooks ────────────────────────────────────────────────────────

export const useAnalysisData = () => useDashboardStore((state) => state.analysisData);

export const useTheme = () => useDashboardStore((state) => state.theme);

export const useActiveSection = () => useDashboardStore((state) => state.activeSection);

export const useFilters = () => useDashboardStore((state) => state.filters);
