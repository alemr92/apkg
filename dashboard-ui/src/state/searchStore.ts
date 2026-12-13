import { create } from 'zustand';
import type { AnalysisModel } from '@/types';

export interface SearchState {
  isOpen: boolean;
  query: string;
  selectedIndex: number;
  /** Model of the project currently open, used for entity search. */
  model: AnalysisModel | null;
  /** Most recent non-empty queries, newest first. */
  recentQueries: string[];
}

export interface SearchActions {
  openSearch: () => void;
  closeSearch: () => void;
  setQuery: (query: string) => void;
  setSelectedIndex: (selectedIndex: number) => void;
  incrementSelectedIndex: (maxIndex: number) => void;
  decrementSelectedIndex: (maxIndex: number) => void;
  setModel: (model: AnalysisModel | null) => void;
  /** Store a query that led to a navigation, ignoring duplicates and noise. */
  rememberQuery: (query: string) => void;
  clearRecentQueries: () => void;
}

export type SearchStore = SearchState & SearchActions;

const RECENT_SEARCH_KEY = 'apkg.recentSearches.v1';
const RECENT_SEARCH_LIMIT = 5;
const RECENT_SEARCH_MIN_LENGTH = 2;

function readRecentQueries(): string[] {
  if (typeof localStorage === 'undefined') return [];
  try {
    const raw = localStorage.getItem(RECENT_SEARCH_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
      .slice(0, RECENT_SEARCH_LIMIT);
  } catch {
    return [];
  }
}

function writeRecentQueries(queries: string[]): void {
  if (typeof localStorage === 'undefined') return;
  try {
    if (queries.length === 0) {
      localStorage.removeItem(RECENT_SEARCH_KEY);
    } else {
      localStorage.setItem(RECENT_SEARCH_KEY, JSON.stringify(queries));
    }
  } catch {
    // Storage can be blocked or full; recents are a convenience, not state.
  }
}

export const useSearchStore = create<SearchStore>((set) => ({
  isOpen: false,
  query: '',
  selectedIndex: 0,
  model: null,
  recentQueries: readRecentQueries(),

  openSearch: () => set({ isOpen: true, query: '', selectedIndex: 0 }),
  closeSearch: () => set({ isOpen: false, query: '', selectedIndex: 0 }),
  setQuery: (query) => set({ query, selectedIndex: 0 }),
  setSelectedIndex: (selectedIndex) => set({ selectedIndex }),
  setModel: (model) => set({ model }),

  incrementSelectedIndex: (maxIndex) =>
    set((state) => ({
      selectedIndex: state.selectedIndex < maxIndex ? state.selectedIndex + 1 : 0,
    })),

  decrementSelectedIndex: (maxIndex) =>
    set((state) => ({
      selectedIndex: state.selectedIndex > 0 ? state.selectedIndex - 1 : maxIndex,
    })),

  rememberQuery: (raw) =>
    set((state) => {
      const query = raw.trim().replace(/\s+/g, ' ');
      if (query.length < RECENT_SEARCH_MIN_LENGTH) return state;
      const others = state.recentQueries.filter(
        (item) => item.toLowerCase() !== query.toLowerCase(),
      );
      const recentQueries = [query, ...others].slice(0, RECENT_SEARCH_LIMIT);
      writeRecentQueries(recentQueries);
      return { recentQueries };
    }),

  clearRecentQueries: () => {
    writeRecentQueries([]);
    set({ recentQueries: [] });
  },
}));
