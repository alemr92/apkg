import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ReportsPage } from './ReportsPage';

const { getPortfolioSummary, getProjects } = vi.hoisted(() => ({
  getPortfolioSummary: vi.fn(),
  getProjects: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: {
    getPortfolioSummary: (...args: unknown[]) => getPortfolioSummary(...args),
    getProjects: (...args: unknown[]) => getProjects(...args),
  },
}));

vi.mock('@/components/layout/WorkspaceLayout', () => ({
  WorkspaceLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ReportsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ReportsPage', () => {
  beforeEach(() => {
    getPortfolioSummary.mockReset();
    getProjects.mockReset();
    getPortfolioSummary.mockResolvedValue({
      total_projects: 2,
      average_score: 61.4,
      total_classes: 43,
      total_smells: 12,
    });
    getProjects.mockResolvedValue([
      { id: 'project-1', name: 'spring-rest-full', language: 'Java', last_analysis_at: '2026-11-04T10:00:00Z' },
    ]);
    useDashboardStore.setState({ locale: 'es' });
  });

  it('shows real portfolio metrics with Spanish labels', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Informes' })).toBeInTheDocument();
    expect(
      screen.getByText('Métricas de arquitectura del espacio de trabajo e informes generados'),
    ).toBeInTheDocument();
    expect(screen.getByText('Proyectos')).toBeInTheDocument();
    expect(screen.getByText('Puntuación media')).toBeInTheDocument();
    expect(await screen.findByText('61%')).toBeInTheDocument();
    expect(screen.getByText('Informes por proyecto')).toBeInTheDocument();
    expect(screen.getByText('1 proyecto')).toBeInTheDocument();
  });

  it('shows the same metrics in English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Reports' })).toBeInTheDocument();
    expect(screen.getByText('Average score')).toBeInTheDocument();
    expect(screen.getByText('Findings')).toBeInTheDocument();
    expect(await screen.findByText('1 project')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
  });

  it('keeps an honest empty state when no project has been analyzed', async () => {
    getPortfolioSummary.mockResolvedValue({
      total_projects: 0,
      average_score: null,
      total_classes: 0,
      total_smells: 0,
    });
    getProjects.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText('Todavía no hay proyectos analizados')).toBeInTheDocument();
    expect(screen.getByText('Sin proyectos')).toBeInTheDocument();
    expect(screen.queryByText('%')).not.toBeInTheDocument();
  });
});
