import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { AppShell } from './AppShell';

describe('AppShell (DS27-02 single shell)', () => {
  beforeEach(() => {
    useDashboardStore.setState({ theme: 'light', locale: 'es', mobileSidebarOpen: false });
  });

  it('renders the floating rail with the six global destinations', () => {
    render(
      <MemoryRouter initialEntries={['/projects']}>
        <AppShell>
          <p>Contenido global</p>
        </AppShell>
      </MemoryRouter>,
    );

    const rail = screen.getByTestId('app-shell-rail');
    expect(rail).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Proyectos' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('button', { name: 'Informes' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ajustes' })).toBeInTheDocument();
    expect(screen.getByText('Contenido global')).toBeInTheDocument();
  });

  it('renders the contextual project panel and topbar slot when provided', () => {
    render(
      <MemoryRouter initialEntries={['/project/p1/snapshot/latest/overview']}>
        <AppShell
          topbar={<div>Barra de proyecto</div>}
          panel={<nav aria-label="Secciones">Panel contextual</nav>}
          main={<p>Overview del proyecto</p>}
        />
      </MemoryRouter>,
    );

    expect(screen.getByText('Panel contextual')).toBeInTheDocument();
    expect(screen.getByText('Barra de proyecto')).toBeInTheDocument();
    expect(screen.getByText('Overview del proyecto')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Saltar al contenido principal' })).toBeInTheDocument();
  });

  it('mounts the entity drawer only when open', () => {
    const { rerender } = render(
      <MemoryRouter>
        <AppShell main={<p>Main</p>} drawer={<p>Detalle entidad</p>} drawerOpen={false} onDrawerClose={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.queryByText('Detalle entidad')).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <AppShell main={<p>Main</p>} drawer={<p>Detalle entidad</p>} drawerOpen onDrawerClose={() => {}} />
      </MemoryRouter>,
    );
    expect(screen.getByText('Detalle entidad')).toBeInTheDocument();
  });
});
