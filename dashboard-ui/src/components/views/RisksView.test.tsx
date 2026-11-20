import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { RisksView } from './RisksView';

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
});

const model = {
  project_name: 'spring-rest-full',
  smell_analysis: {
    smells: [
      {
        type: 'layer_violation',
        entity: 'OrderController',
        severity: 'critical',
        description: 'Controller accesses repository directly',
        recommendation: 'Route the call through a service.',
        file_path: 'src/main/java/OrderController.java',
      },
      {
        type: 'high_coupling',
        entity: 'OrderService',
        severity: 'medium',
        description: 'Service depends on many components',
        metrics: { details: { affected_nodes: ['OrderService', 'OrderRepository'] } },
      },
    ],
  },
} as any;

describe('RisksView', () => {
  beforeEach(() => {
    sessionStorage.clear();
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the findings and severity distribution in Spanish', () => {
    render(<RisksView model={model} />);

    expect(screen.getByRole('heading', { name: 'Riesgos y hallazgos' })).toBeInTheDocument();
    expect(screen.getByText('2 hallazgos · 2 entidades afectadas')).toBeInTheDocument();
    expect(screen.getByText('1 críticos')).toBeInTheDocument();
    expect(screen.getByText('Violación de capas')).toBeInTheDocument();
    expect(screen.getByText('Acoplamiento alto')).toBeInTheDocument();
    expect(screen.getByText('Distribución por severidad')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Todas las severidades' })).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1–2 de 2')).toBeInTheDocument();
  });

  it('switches the findings, filters and drawer copy to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    render(<RisksView model={model} />);

    expect(screen.getByRole('heading', { name: 'Risks and findings' })).toBeInTheDocument();
    expect(screen.getByText('2 findings · 2 affected entities')).toBeInTheDocument();
    expect(screen.getByText('1 critical')).toBeInTheDocument();
    expect(screen.getByText('Layer violation')).toBeInTheDocument();
    expect(screen.getByText('High coupling')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'All severities' })).toBeInTheDocument();

    fireEvent.click(screen.getByText('Layer violation'));
    expect(screen.getByText('Severity')).toBeInTheDocument();
    expect(screen.getByText('Mark as reviewed')).toBeInTheDocument();
    expect(screen.getByText('Analyzer recommendation')).toBeInTheDocument();
  });

  it('shows the honest empty state without smells', () => {
    render(<RisksView model={{ project_name: 'empty' } as any} />);

    expect(screen.getByText('Sin hallazgos')).toBeInTheDocument();
    expect(
      screen.getByText('El análisis no ha registrado problemas estáticos para este proyecto.'),
    ).toBeInTheDocument();
  });
});
