import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import type { ReactNode } from 'react';
import { useViewState } from './useViewState';

function wrapperWithUrl(initialEntry: string) {
  return function Wrapper({ children }: { children: ReactNode }) {
    return <MemoryRouter initialEntries={[initialEntry]}>{children}</MemoryRouter>;
  };
}

describe('useViewState URL synchronization (FE-07, UX-04)', () => {
  it('reads initial filters, sub-view, and selected entity from URL params', () => {
    const { result } = renderHook(() => useViewState(), {
      wrapper: wrapperWithUrl('/project/p1/snapshot/latest/classes?q=User&severity=high&entity=UserService&view=uml_class'),
    });

    expect(result.current.state).toEqual({
      q: 'User',
      severity: 'high',
      type: '',
      entity: 'UserService',
      view: 'uml_class',
    });
  });

  it('updates and clears URL search params without dropping unrelated keys', () => {
    const { result } = renderHook(() => useViewState(), {
      wrapper: wrapperWithUrl('/project/p1/snapshot/latest/classes?q=Order'),
    });

    act(() => {
      result.current.setViewState({ entity: 'OrderController', severity: 'critical' });
    });

    expect(result.current.state.q).toBe('Order');
    expect(result.current.state.entity).toBe('OrderController');
    expect(result.current.state.severity).toBe('critical');

    act(() => {
      result.current.setViewState({ entity: '' });
    });
    expect(result.current.state.entity).toBe('');
    expect(result.current.state.q).toBe('Order');

    act(() => {
      result.current.clearViewState();
    });
    expect(result.current.state).toEqual({ q: '', severity: '', type: '', entity: '', view: '' });
  });
});
