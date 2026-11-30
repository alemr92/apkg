import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ServiceDetailPage } from './ServiceDetailPage';

vi.mock('../hooks', () => ({
  useAnalysisModel: () => ({
    model: {
      entities: {
        services: [
          {
            name: 'OrderService',
            file: 'src/OrderService.java',
            stereotype: 'Service',
            summary: 'Handles the order lifecycle.',
            responsibility: 'Coordinates order use cases.',
            dependencies: ['OrderRepository'],
            methods: [
              {
                name: 'createOrder',
                visibility: 'public',
                complexity: { cyclomatic_complexity: 12 },
                source_span: { start_line: 10, end_line: 25 },
                description: { summary: 'Creates a new order.' },
              },
              {
                name: 'findOrder',
                visibility: 'public',
                complexity: { cyclomatic_complexity: 2 },
                source_span: { start_line: 30, end_line: 34 },
              },
            ],
            coupling_metrics: { fan_in: 2, fan_out: 1 },
            cohesion_metrics: { cohesion_level: 'high' },
            method_summary: { primary_intent: 'Business logic' },
          },
        ],
      },
    },
    isLoading: false,
    runAnalysis: vi.fn(),
    analysisStatus: 'idle',
  }),
}));

vi.mock('reactflow', () => ({
  default: ({ children }: { children?: React.ReactNode }) => <div data-testid="reactflow-mock">{children}</div>,
  Background: () => null,
  MarkerType: { ArrowClosed: 'arrowclosed' },
  Position: { Left: 'left', Right: 'right' },
}));

vi.mock('../components/ui/PageTransition', () => ({
  PageTransition: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

vi.mock('../components/layout/MainLayout', () => ({
  MainLayout: ({ main }: { main: React.ReactNode }) => <div>{main}</div>,
}));

vi.mock('../components/layout/NewSidebar.tsx', () => ({
  NewSidebar: () => null,
}));

vi.mock('../components/layout/NewTopbar.tsx', () => ({
  NewTopbar: () => null,
}));

function renderPage() {
  return render(
    <MemoryRouter initialEntries={['/project/project-1/services/OrderService']}>
      <Routes>
        <Route path="/project/:projectId/services/:serviceId" element={<ServiceDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ServiceDetailPage', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('localizes the page and shows only real model values in Spanish', () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'OrderService' })).toBeInTheDocument();
    expect(screen.getByText('Handles the order lifecycle.')).toBeInTheDocument();
    expect(screen.getByText('Responsabilidad')).toBeInTheDocument();
    expect(screen.getByText('Coordinates order use cases.')).toBeInTheDocument();
    expect(screen.getByText('Métodos')).toBeInTheDocument();
    expect(screen.getByText('Dependencias de salida')).toBeInTheDocument();
    expect(screen.getByText('Mapa de complejidad de métodos')).toBeInTheDocument();
    expect(screen.getByText(/Alta \(requiere refactorización\)/)).toBeInTheDocument();
    expect(screen.getByText('Código fuente')).toBeInTheDocument();
    expect(
      screen.getByText(/El modelo de análisis no incluye el código fuente del método/),
    ).toBeInTheDocument();
    expect(screen.getByText('L10–L25')).toBeInTheDocument();
  });

  it('switches every string when the locale changes', () => {
    useDashboardStore.setState({ locale: 'en' });
    renderPage();

    expect(screen.getByRole('heading', { name: 'OrderService' })).toBeInTheDocument();
    expect(screen.getByText('Responsibility')).toBeInTheDocument();
    expect(screen.getByText('Methods')).toBeInTheDocument();
    expect(screen.getByText('Outbound deps')).toBeInTheDocument();
    expect(screen.getByText('Method complexity heatmap')).toBeInTheDocument();
    expect(screen.getByText(/High \(requires refactoring\)/)).toBeInTheDocument();
    expect(screen.getByText('Source code')).toBeInTheDocument();
  });
});
