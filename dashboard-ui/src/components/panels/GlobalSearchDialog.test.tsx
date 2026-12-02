import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { GlobalSearchDialog } from './GlobalSearchDialog';
import { useSearchStore } from '@/state/searchStore';
import { useDashboardStore } from '@/state/dashboardStore';

describe('GlobalSearchDialog actions (UX-02, UX-06)', () => {
  beforeEach(() => {
    useSearchStore.setState({ isOpen: true, query: '', recentQueries: [] });
    useDashboardStore.setState({ showImportModal: false, theme: 'dark' });
  });

  it('renders global action items and triggers Add Project and Theme toggle', () => {
    render(
      <MemoryRouter>
        <GlobalSearchDialog />
      </MemoryRouter>
    );

    const addProj = screen.getByText(/Registrar nuevo proyecto|Register new project/i);
    expect(addProj).toBeInTheDocument();
    expect(screen.getByText(/Cambiar tema|Toggle light\/dark theme/i)).toBeInTheDocument();
    expect(screen.getByText(/Copiar enlace|Copy view link/i)).toBeInTheDocument();
    expect(screen.getByText(/Exportar informes|Export reports/i)).toBeInTheDocument();

    fireEvent.click(addProj);
    expect(useDashboardStore.getState().showImportModal).toBe(true);
    expect(useSearchStore.getState().isOpen).toBe(false);
  });
});
