import { create } from 'zustand';

// ─── Store State ──────────────────────────────────────────────────────────────

export interface SearchState {
  isOpen: boolean;
  query: string;
  selectedIndex: number;
  /** Model of the project currently open, used for entity search. */
  model: unknown | null;
}

// ─── Store Actions ────────────────────────────────────────────────────────────

export interface SearchActions {
  openSearch: () => void;
  closeSearch: () => void;
  setQuery: (query: string) => void;
  setSelectedIndex: (selectedIndex: number) => void;
  incrementSelectedIndex: (maxIndex: number) => void;
  decrementSelectedIndex: (maxIndex: number) => void;
  setModel: (model: unknown | null) => void;
}

// ─── Store ────────────────────────────────────────────────────────────────────

export type SearchStore = SearchState & SearchActions;

export const useSearchStore = create<SearchStore>((set) => ({
  // Initial state
  isOpen: false,
  query: '',
  selectedIndex: 0,
  model: null,
  
  // Actions
  openSearch: () => set({ isOpen: true, query: '', selectedIndex: 0 }),
  closeSearch: () => set({ isOpen: false, query: '', selectedIndex: 0 }),
  setQuery: (query) => set({ query, selectedIndex: 0 }),
  setSelectedIndex: (selectedIndex) => set({ selectedIndex }),
  setModel: (model) => set({ model }),
  
  incrementSelectedIndex: (maxIndex) => set((state) => ({
    selectedIndex: state.selectedIndex < maxIndex ? state.selectedIndex + 1 : 0,
  })),
  
  decrementSelectedIndex: (maxIndex) => set((state) => ({
    selectedIndex: state.selectedIndex > 0 ? state.selectedIndex - 1 : maxIndex,
  })),
}));
