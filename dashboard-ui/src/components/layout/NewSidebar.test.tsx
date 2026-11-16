import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { NewSidebar } from './NewSidebar';

const apiMock = vi.hoisted(() => ({
  health: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

function renderSidebar() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/project/p1/snapshot/latest/overview']}>
        <Routes>
          <Route
            path="/project/:projectId/snapshot/:latest/*"
            element={<NewSidebar />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('NewSidebar', () => {
  beforeEach(() => {
    apiMock.health.mockReset().mockResolvedValue({ status: 'ok' });
    useDashboardStore.setState({ locale: 'es', activeSection: 'overview' });
    sessionStorage.setItem('isStaticMode', 'false');
  });

  it('localizes the navigation groups and connection state in Spanish', async () => {
    renderSidebar();

    expect(screen.getByRole('complementary', { name: 'Secciones del proyecto' })).toBeInTheDocument();
    expect(screen.getByText('Espacio de proyecto')).toBeInTheDocument();

    const quality = screen.getByRole('navigation', { name: 'Calidad' });
    expect(within(quality).getByText('Riesgos')).toBeInTheDocument();
    expect(within(quality).getByText('Salud técnica')).toBeInTheDocument();

    expect(screen.getByRole('navigation', { name: 'Entrega' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Sistema' })).toBeInTheDocument();

    await waitFor(() => expect(screen.getByText('APKG Core conectado')).toBeInTheDocument());
    expect(screen.getByText('En línea')).toBeInTheDocument();
  });

  it('switches every shell string to English', async () => {
    useDashboardStore.setState({ locale: 'en' });

    renderSidebar();

    expect(screen.getByRole('complementary', { name: 'Project sections' })).toBeInTheDocument();
    expect(screen.getByText('Project workspace')).toBeInTheDocument();

    const quality = screen.getByRole('navigation', { name: 'Quality' });
    expect(within(quality).getByText('Risks')).toBeInTheDocument();
    expect(within(quality).getByText('Compliance')).toBeInTheDocument();

    expect(screen.getByRole('navigation', { name: 'Delivery' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'System' })).toBeInTheDocument();

    await waitFor(() => expect(screen.getByText('APKG Core connected')).toBeInTheDocument());
    expect(screen.getByText('Online')).toBeInTheDocument();
    expect(screen.queryByText('Calidad')).not.toBeInTheDocument();
  });

  it('reports the static bundle state honestly', () => {
    sessionStorage.setItem('isStaticMode', 'true');

    renderSidebar();

    expect(screen.getByText('Informe estático')).toBeInTheDocument();
    expect(screen.getByText('Bundle offline')).toBeInTheDocument();
    expect(apiMock.health).not.toHaveBeenCalled();
  });
});
