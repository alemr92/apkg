import { useCallback, useEffect, useState } from 'react';

export interface SavedViewPreset {
  id: string;
  name: string;
  query: string;
  sort?: string;
  filters: Record<string, string>;
  createdAt: string;
}

const STORAGE_PREFIX = 'apkg.savedViews.';

function readPresets(storageKey: string): SavedViewPreset[] {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function useSavedViews(projectId: string | undefined, scope = 'default') {
  const storageKey = `${STORAGE_PREFIX}${projectId || 'global'}.${scope}`;
  const [presets, setPresets] = useState<SavedViewPreset[]>(() => readPresets(storageKey));

  useEffect(() => {
    setPresets(readPresets(storageKey));
  }, [storageKey]);

  const persist = useCallback(
    (next: SavedViewPreset[]) => {
      setPresets(next);
      try {
        window.localStorage.setItem(storageKey, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors in restricted browsers.
      }
    },
    [storageKey],
  );

  const saveView = useCallback(
    (name: string, payload: Omit<SavedViewPreset, 'id' | 'name' | 'createdAt'>) => {
      const trimmed = name.trim();
      if (!trimmed) return null;
      const item: SavedViewPreset = {
        id: `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`,
        name: trimmed,
        ...payload,
        createdAt: new Date().toISOString(),
      };
      persist([item, ...presets.filter((p) => p.name !== trimmed)]);
      return item;
    },
    [persist, presets],
  );

  const deleteView = useCallback(
    (id: string) => {
      persist(presets.filter((p) => p.id !== id));
    },
    [persist, presets],
  );

  return { presets, saveView, deleteView };
}
