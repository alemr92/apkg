import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { NewTopbar } from './NewTopbar';

const model = {
  metadata: { project_name: 'Demo', version: '2.6.0' },
};

function renderTopbar() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/project/p1/snapshot/latest/overview']}>
        <Routes>
          <Route
            path="/project/:projectId/snapshot/:latest/*"
            element={<NewTopbar model={model} />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('NewTopbar', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es', theme: 'dark' });
    sessionStorage.setItem('isStaticMode', 'true');
    sessionStorage.setItem(
      'staticProjects',
      JSON.stringify([{ id: 'p1', name: 'Demo', classes_count: 10 }]),
    );
  });

  it('renders the shell in Spanish', () => {
    renderTopbar();

    expect(screen.getByText('Proyecto')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Analizar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notificaciones' })).toBeInTheDocument();
    expect(screen.getByTitle('Espacio local')).toBeInTheDocument();
    expect(screen.getByText('Snapshot 2.6.0')).toBeInTheDocument();
  });

  it('localizes the notifications panel', () => {
    renderTopbar();

    fireEvent.click(screen.getByRole('button', { name: 'Notificaciones' }));

    expect(screen.getByText('No hay notificaciones')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar notificaciones' })).toBeInTheDocument();
  });

  it('switches to English from the language button', () => {
    renderTopbar();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }));

    expect(useDashboardStore.getState().locale).toBe('en');
    expect(screen.getByText('Project')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
    expect(screen.getByTitle('Local workspace')).toBeInTheDocument();
  });
});
