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
      finding: '',
      tab: '',
      density: '',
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
    expect(result.current.state).toEqual({
      q: '', severity: '', type: '', entity: '', view: '', finding: '', tab: '', density: '',
    });
  });

  it('reads and writes the per-table density from the URL (UX27-06)', () => {
    const { result } = renderHook(() => useViewState(), {
      wrapper: wrapperWithUrl('/project/p1/snapshot/latest/classes?density=comfortable'),
    });

    expect(result.current.state.density).toBe('comfortable');

    act(() => {
      result.current.setViewState({ density: 'compact' });
    });
    expect(result.current.state.density).toBe('compact');

    act(() => {
      result.current.setViewState({ density: '' });
    });
    expect(result.current.state.density).toBe('');
  });

  it('reads finding deep links and panel tabs from the URL (PROD-06)', () => {
    const { result } = renderHook(() => useViewState(), {
      wrapper: wrapperWithUrl('/project/p1/snapshot/latest/risks?finding=OrderService:42&tab=code'),
    });

    expect(result.current.state.finding).toBe('OrderService:42');
    expect(result.current.state.tab).toBe('code');

    act(() => {
      result.current.setViewState({ finding: 'BillingService:7', tab: 'methods' });
    });
    expect(result.current.state.finding).toBe('BillingService:7');
    expect(result.current.state.tab).toBe('methods');
  });
});
