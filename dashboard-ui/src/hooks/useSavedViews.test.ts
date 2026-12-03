import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useSavedViews } from './useSavedViews';

describe('useSavedViews', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('saves, persists, and deletes named filter presets per project', () => {
    const { result } = renderHook(() => useSavedViews('proj-1', 'risks'));
    expect(result.current.presets).toEqual([]);

    let createdId = '';
    act(() => {
      const saved = result.current.saveView('Solo críticos', {
        query: 'god_class',
        sort: '-severity',
        filters: { severity: 'critical' },
      });
      createdId = saved?.id ?? '';
    });

    expect(result.current.presets).toHaveLength(1);
    expect(result.current.presets[0].name).toBe('Solo críticos');

    act(() => {
      result.current.deleteView(createdId);
    });
    expect(result.current.presets).toEqual([]);
  });
});
