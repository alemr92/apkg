import { describe, expect, it } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, useLocation } from 'react-router-dom';
import { ViewFiltersProvider, useViewFilters } from './useViewFilters';

function StateProbe() {
  const { state, setState } = useViewFilters();
  return (
    <div>
      <output data-testid="state">{state.q}|{state.severity}</output>
      <button type="button" onClick={() => setState({ q: 'order', severity: 'high' })}>
        update
      </button>
    </div>
  );
}

function Probe() {
  const location = useLocation();
  return (
    <div>
      <StateProbe />
      <output data-testid="search">{location.search}</output>
    </div>
  );
}

describe('useViewFilters URL synchronization (FE-02)', () => {
  it('reads filters from the URL and writes updates back to it', () => {
    render(
      <MemoryRouter initialEntries={['/project/p1?q=payment&severity=critical']}>
        <ViewFiltersProvider>
          <Probe />
        </ViewFiltersProvider>
      </MemoryRouter>,
    );

    expect(screen.getByTestId('state')).toHaveTextContent('payment|critical');

    fireEvent.click(screen.getByRole('button', { name: 'update' }));

    expect(screen.getByTestId('state')).toHaveTextContent('order|high');
    expect(screen.getByTestId('search')).toHaveTextContent('?q=order&severity=high');
  });

  it('falls back to local state when no provider or router is present', () => {
    render(<StateProbe />);

    expect(screen.getByTestId('state')).toHaveTextContent('|');
    fireEvent.click(screen.getByRole('button', { name: 'update' }));
    expect(screen.getByTestId('state')).toHaveTextContent('order|high');
  });
});
