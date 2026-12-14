import { create } from 'zustand';
import type { AnalysisModel, Entity } from '@/types';

export type ThemeMode = 'light' | 'dark';
export type LocaleCode = 'es' | 'en';
export type AccentColor = 'gold' | 'teal' | 'rose' | 'sky' | 'emerald' | 'coral' | 'violet';

export interface DashboardFilters {
  query: string;
  type: string;
  httpMethod: string;
  componentType: string | null;
  riskLevel: string | null;
}

export type FilterPatch =
  | Partial<DashboardFilters>
  | ((prev: DashboardFilters) => DashboardFilters);

export interface DashboardState {
  theme: ThemeMode;
  locale: LocaleCode;
  /** WS-13 workspace whose locale preference applies; null = global only. */
  activeWorkspaceId: string | null;
  accentColor: AccentColor;
  drawerOpen: boolean;
  mobileSidebarOpen: boolean;
  activeSection: string;
  filters: DashboardFilters;
  selectedComponent: Entity | null;
  selectedMethod: unknown | null;
  focusModule: string | null;
  analysisData: AnalysisModel | null;
  showImportModal: boolean;
}

export interface DashboardActions {
  setTheme: (theme: ThemeMode) => void;
  setLocale: (locale: LocaleCode) => void;
  /** I18N27-02: apply the saved locale for a workspace (or the global one). */
  setActiveWorkspaceId: (workspaceId: string | null) => void;
  setAccentColor: (accentColor: AccentColor) => void;
  toggleTheme: () => void;
  setDrawerOpen: (drawerOpen: boolean) => void;
  setMobileSidebarOpen: (mobileSidebarOpen: boolean) => void;
  setActiveSection: (activeSection: string) => void;
  setFilters: (patch: FilterPatch) => void;
  setSelectedComponent: (selectedComponent: Entity | null) => void;
  setSelectedMethod: (selectedMethod: unknown | null) => void;
  setFocusModule: (focusModule: string | null) => void;
  setAnalysisData: (analysisData: AnalysisModel | null) => void;
  setShowImportModal: (showImportModal: boolean) => void;
}

export type DashboardStore = DashboardState & DashboardActions;

const DEFAULT_FILTERS: DashboardFilters = {
  query: '',
  type: 'all',
  httpMethod: 'all',
  componentType: null,
  riskLevel: null,
};

// Premium accent set. The signal colour is gold by default; the data palette
// (teal / rose / sky / emerald / coral) is used for charts and status, never as
// a second competing brand colour.
export const ACCENT_VALUES: Record<ThemeMode, Record<AccentColor, string>> = {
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

function normalizeTheme(value: string | null): ThemeMode {
  // DS27-01: warm light is the 2027 default. Only an explicit saved
  // 'dark' opts into the derived dark theme; everything else is light.
  return value === 'dark' ? 'dark' : 'light';
}

function normalizeLocale(value: string | null): LocaleCode {
  return value === 'en' ? 'en' : 'es';
}

function detectBrowserLocale(): LocaleCode {
  // I18N-10: without a saved preference, follow the browser instead of
  // silently forcing Spanish on English-speaking users.
  try {
    const languages = window.navigator.languages ?? [window.navigator.language];
    return languages.some((tag) => tag?.toLowerCase().startsWith('en')) ? 'en' : 'es';
  } catch {
    return 'es';
  }
}

function normalizeAccent(value: string | null): AccentColor {
  if (
    value === 'gold' ||
    value === 'teal' ||
    value === 'rose' ||
    value === 'sky' ||
    value === 'emerald' ||
    value === 'coral' ||
    value === 'violet'
  ) {
    return value;
  }
  return 'gold';
}

export function applyAccentColor(theme: ThemeMode, accent: AccentColor): void {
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

/** DS27-01: single source of truth — `data-theme` on <html> mirrors the
 *  legacy `dark`/`light` classes so existing selectors keep working. */
export function applyThemeAttribute(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.classList.toggle('dark', theme === 'dark');
  root.classList.toggle('light', theme === 'light');
}

function readInitialState(): Pick<DashboardState, 'theme' | 'locale' | 'activeWorkspaceId' | 'accentColor'> {
  if (typeof window === 'undefined' || typeof localStorage === 'undefined') {
    return { theme: 'light', locale: 'es', activeWorkspaceId: null, accentColor: 'gold' };
  }
  // DS27-01: warm light is the default identity (explicit saved 'dark' wins);
  // the locale follows the browser when no preference is saved.
  const savedLocale = localStorage.getItem('locale');
  return {
    theme: normalizeTheme(localStorage.getItem('theme')),
    locale: savedLocale ? normalizeLocale(savedLocale) : detectBrowserLocale(),
    activeWorkspaceId: null,
    accentColor: normalizeAccent(localStorage.getItem('accent')),
  };
}

const initial = readInitialState();
if (typeof document !== 'undefined') {
  applyAccentColor(initial.theme, initial.accentColor);
  applyThemeAttribute(initial.theme);
}

export const useDashboardStore = create<DashboardStore>((set, get) => ({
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
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem('theme', theme);
      applyAccentColor(theme, get().accentColor);
      applyThemeAttribute(theme);
    }
    set({ theme });
  },
  setLocale: (locale) => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem('locale', locale);
      // I18N27-02: remember the choice per active workspace as well, so
      // switching workspaces restores each workspace's own language.
      const workspaceId = get().activeWorkspaceId;
      if (workspaceId) {
        localStorage.setItem(`locale:${workspaceId}`, locale);
      }
    }
    set({ locale });
  },
  setActiveWorkspaceId: (workspaceId) => {
    let locale: LocaleCode | undefined;
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined' && workspaceId) {
      const saved = localStorage.getItem(`locale:${workspaceId}`);
      if (saved) locale = normalizeLocale(saved);
    }
    set((state) => ({
      activeWorkspaceId: workspaceId,
      locale: locale ?? state.locale,
    }));
  },
  setAccentColor: (accentColor) => {
    if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
      localStorage.setItem('accent', accentColor);
      applyAccentColor(get().theme, accentColor);
    }
    set({ accentColor });
  },
  toggleTheme: () =>
    set((state) => {
      const theme: ThemeMode = state.theme === 'dark' ? 'light' : 'dark';
      if (typeof window !== 'undefined' && typeof localStorage !== 'undefined') {
        localStorage.setItem('theme', theme);
        applyAccentColor(theme, state.accentColor);
        applyThemeAttribute(theme);
      }
      return { theme };
    }),
  setDrawerOpen: (drawerOpen) => set({ drawerOpen }),
  setMobileSidebarOpen: (mobileSidebarOpen) => set({ mobileSidebarOpen }),
  setActiveSection: (activeSection) => set({ activeSection }),
  setFilters: (patch) =>
    set((state) => ({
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
