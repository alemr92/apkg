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

  it('localizes the global navigation in Spanish', () => {
    renderLayout();

    const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
    expect(within(nav).getByRole('button', { name: 'Informes' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('button', { name: 'Proyectos' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Cartera' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Integraciones' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'APKG Architecture Intelligence' })).toBeInTheDocument();
    expect(screen.getByText('Local-first')).toBeInTheDocument();
    expect(screen.getByText('APKG · Análisis determinista de arquitectura')).toBeInTheDocument();
  });

  it('translates the shell chrome to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    renderLayout();

    const nav = screen.getByRole('navigation', { name: 'Main navigation' });
    expect(within(nav).getByRole('button', { name: 'Reports' })).toHaveAttribute(
      'aria-current',
      'page',
    );
    expect(within(nav).getByRole('button', { name: 'Projects' })).toBeInTheDocument();
    expect(within(nav).getByRole('button', { name: 'Portfolio' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'APKG Architecture Intelligence' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Switch to light theme' })).toBeInTheDocument();
    expect(screen.getByText('APKG · Deterministic architecture analysis')).toBeInTheDocument();
    expect(screen.queryByText('Navegación principal')).not.toBeInTheDocument();
  });

  it('opens the account menu with localized entries', () => {
    renderLayout();

    fireEvent.click(screen.getByRole('button', { name: 'Menú de cuenta (AP)' }));

    expect(screen.getByRole('menu')).toBeInTheDocument();
    expect(screen.getByText('Workspace local')).toBeInTheDocument();
    expect(screen.getByText('Sin autenticación configurada')).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: 'Preferencias' })).toBeInTheDocument();
  });
});
