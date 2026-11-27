import { render, screen, within } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { PortfolioPage } from './PortfolioPage';

const apiMock = vi.hoisted(() => ({
  getPortfolio: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

const portfolio = {
  projects: [
    {
      id: 'p1',
      name: 'spring-rest-full',
      path: 'C:/src/spring-rest-full',
      score: 82,
      grade: 'B',
      classes_count: 12,
      endpoints_count: 8,
      smells_count: 3,
      last_analysis_at: '2026-05-01T10:00:00Z',
      snapshot_count: 4,
      has_model: true,
      trend: {
        from_analyzed_at: '2026-04-01T10:00:00Z',
        to_analyzed_at: '2026-05-01T10:00:00Z',
        score_delta: 4.5,
        smells_delta: -2,
        classes_delta: 1,
        endpoints_delta: 0,
      },
    },
    {
      id: 'p2',
      name: 'spring-basic-audit',
      path: 'C:/src/spring-basic-audit',
      score: 64,
      grade: 'D',
      classes_count: 8,
      endpoints_count: 7,
      smells_count: 6,
      last_analysis_at: '2026-04-15T10:00:00Z',
      snapshot_count: 1,
      has_model: true,
      trend: null,
    },
  ],
  totals: {
    projects: 2,
    analyzed_projects: 2,
    snapshots: 5,
    score_average: 73,
    classes: 20,
    endpoints: 15,
    smells: 9,
  },
};

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/portfolio']}>
        <PortfolioPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('PortfolioPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
    useDashboardStore.setState({ locale: 'es' });
    apiMock.getPortfolio.mockReset().mockResolvedValue(portfolio);
  });

  it('renders real totals and per-project trends in Spanish', async () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Cartera' })).toBeInTheDocument();
    expect((await screen.findAllByText('spring-rest-full')).length).toBeGreaterThan(0);
    expect(screen.getByText('73%')).toBeInTheDocument();
    // The compact mobile list and the desktop table both render the trend.
    expect(screen.getAllByText('+4.5').length).toBeGreaterThan(0);
    expect(screen.getAllByText('Sin histórico').length).toBeGreaterThan(0);

    const table = screen.getByRole('table');
    expect(within(table).getByText('spring-basic-audit')).toBeInTheDocument();
    expect(within(table).getByText('Sin histórico')).toBeInTheDocument();

    const mobileList = screen.getByRole('list', { name: 'Cartera' });
    expect(within(mobileList).getAllByRole('listitem')).toHaveLength(2);
    expect(within(mobileList).getByText('spring-basic-audit')).toBeInTheDocument();
    expect(within(mobileList).getAllByRole('button', { name: /Abrir/ })).toHaveLength(2);
  });

  it('switches the portfolio chrome to English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderPage();

    expect(screen.getByRole('heading', { name: 'Portfolio' })).toBeInTheDocument();
    expect((await screen.findAllByText('spring-rest-full')).length).toBeGreaterThan(0);
    expect(screen.getByText('Average score')).toBeInTheDocument();
    expect(screen.getAllByText('No history').length).toBeGreaterThan(0);
    expect(screen.getByText('Last analysis')).toBeInTheDocument();
  });

  it('shows an honest empty state without projects', async () => {
    apiMock.getPortfolio.mockResolvedValue({
      projects: [],
      totals: {
        projects: 0,
        analyzed_projects: 0,
        snapshots: 0,
        score_average: null,
        classes: 0,
        endpoints: 0,
        smells: 0,
      },
    });
    renderPage();

    expect(await screen.findByText('Sin proyectos')).toBeInTheDocument();
    expect(screen.getByText('Importa y analiza un proyecto para compararlo aquí.')).toBeInTheDocument();
  });

  it('surfaces a localized error when the API fails', async () => {
    apiMock.getPortfolio.mockRejectedValue(new Error('offline'));
    renderPage();

    expect(await screen.findByRole('alert')).toHaveTextContent('No se pudo cargar la cartera.');
  });
});
