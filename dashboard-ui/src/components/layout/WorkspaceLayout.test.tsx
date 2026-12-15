import { fireEvent, render, screen, within } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { WorkspaceLayout } from './WorkspaceLayout';

function renderLayout() {
  return render(
    <MemoryRouter initialEntries={['/reports']}>
      <WorkspaceLayout>
        <p>Contenido</p>
      </WorkspaceLayout>
    </MemoryRouter>,
  );
}

describe('WorkspaceLayout', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es', theme: 'dark' });
  });

  // QA fix 2026-12-15: global navigation lives ONLY in the AppShell rail.
  // The topbar used to repeat the six tabs, overflowing/desyncing the
  // chrome on narrow widths. These tests pin the rail as the single nav.
  it('localizes the rail navigation in Spanish without a duplicate topbar nav', () => {
    renderLayout();

    const rail = screen.getByRole('navigation', { name: 'Navegación de la aplicación' });
    expect(within(rail).getByRole('button', { name: 'Informes' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(rail).getByRole('button', { name: 'Proyectos' })).toBeInTheDocument();
    expect(within(rail).getByRole('button', { name: 'Cartera' })).toBeInTheDocument();
    expect(within(rail).getByRole('button', { name: 'Integraciones' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'APKG Architecture Intelligence' })).toBeInTheDocument();
    expect(screen.getByText('Local-first')).toBeInTheDocument();
    expect(screen.getByText('APKG · Análisis determinista de arquitectura')).toBeInTheDocument();
  });

  it('translates the shell chrome to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    renderLayout();

    const rail = screen.getByRole('navigation', { name: 'Application navigation' });
    expect(within(rail).getByRole('button', { name: 'Reports' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(rail).getByRole('button', { name: 'Projects' })).toBeInTheDocument();
    expect(within(rail).getByRole('button', { name: 'Portfolio' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'APKG Architecture Intelligence' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
    expect(screen.getByText('APKG · Deterministic architecture analysis')).toBeInTheDocument();
    expect(screen.queryByText('Navegación principal')).not.toBeInTheDocument();
  });

  it('opens the account menu with localized entries', () => {
    renderLayout();

    fireEvent.click(screen.getByRole('button', { name: 'AP · Menú de cuenta' }));

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Workspace local')).toBeInTheDocument();
    expect(screen.getByText('Sin autenticación configurada')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Preferencias' })).toBeInTheDocument();
  });
});
