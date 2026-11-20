import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ClassesView } from './ClassesView';

const model = {
  universal: {
    classes: [
      {
        name: 'OrderController',
        package: 'com.acme.orders',
        stereotype: 'controller',
        source_span: { start_line: 10, end_line: 60 },
        methods: [{ complexity: { cyclomatic_complexity: 4 } }, { complexity: { cyclomatic_complexity: 3 } }],
        coupling_metrics: { fan_in: 2, fan_out: 5 },
      },
      {
        name: 'OrderService',
        package: 'com.acme.orders',
        stereotype: 'service',
        source_span: { start_line: 1, end_line: 40 },
        methods: [{ complexity: { cyclomatic_complexity: 6 } }],
        coupling_metrics: { fan_in: 3, fan_out: 2 },
      },
    ],
  },
  smell_analysis: {
    smells: [{ entity: 'OrderController', severity: 'high' }],
  },
} as any;

describe('ClassesView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the inventory in Spanish', () => {
    render(<ClassesView model={model} />);

    expect(screen.getByRole('heading', { name: 'Clases y componentes' })).toBeInTheDocument();
    expect(screen.getByText('2 clases analizadas')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Nombre' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Riesgo' })).toBeInTheDocument();
    expect(screen.getByText('Controlador')).toBeInTheDocument();
    expect(screen.getByText('Servicio')).toBeInTheDocument();
    expect(screen.getByText('Alto')).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1–2 de 2')).toBeInTheDocument();
  });

  it('switches the inventory and pagination copy to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    render(<ClassesView model={model} />);

    expect(screen.getByRole('heading', { name: 'Classes and components' })).toBeInTheDocument();
    expect(screen.getByText('2 classes analyzed')).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Risk' })).toBeInTheDocument();
    expect(screen.getByText('Controller')).toBeInTheDocument();
    expect(screen.getByText('Service')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Showing 1–2 of 2')).toBeInTheDocument();
  });

  it('shows the empty state when there are no classes', () => {
    render(<ClassesView model={{ universal: { classes: [] } } as any} />);

    expect(screen.getByText('Sin clases')).toBeInTheDocument();
    expect(screen.getByText('Ejecuta un análisis para poblar el inventario.')).toBeInTheDocument();
  });
});
