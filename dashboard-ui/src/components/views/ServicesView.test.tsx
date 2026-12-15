import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { ServicesView } from './ServicesView';

vi.mock('reactflow', () => {
  const Graph = ({ nodes, onNodeClick }: any) => (
    <div data-testid="services-graph">
      {nodes?.map((node: any) => (
        <button
          key={node.id}
          type="button"
          className="react-flow__node"
          data-id={node.id}
          onClick={() => onNodeClick?.({}, node)}
        >
          {node.data.label}
        </button>
      ))}
    </div>
  );
  return {
    default: Graph,
    Background: () => null,
    BackgroundVariant: { Dots: 'dots' },
    Controls: () => null,
    MarkerType: { ArrowClosed: 'arrowclosed' },
  };
});

const model = {
  entities: {
    controllers: [
      {
        name: 'OrderController',
        stereotype: 'RestController',
        methods: [{ name: 'list' }, { name: 'create' }],
        dependencies: ['OrderService'],
        source_span: { start_line: 1, end_line: 41 },
      },
    ],
    services: [
      {
        name: 'OrderService',
        stereotype: 'Service',
        methods: [{ name: 'create' }, { name: 'find' }, { name: 'cancel' }],
        dependencies: ['OrderRepository'],
        lines_of_code: 120,
      },
    ],
  },
  smell_analysis: {
    smells: [{ entity: 'OrderService', severity: 'critical' }],
  },
} as unknown as AnalysisModel;

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/project/project-1/snapshot/latest/services']}>
      <Routes>
        <Route
          path="/project/:projectId/snapshot/:snapshotId/services/:serviceId"
          element={<div>Detalle del servicio</div>}
        />
        <Route
          path="/project/:projectId/snapshot/:snapshotId/*"
          element={<ServicesView model={model} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ServicesView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the localized grid with real entity counts and risks', () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Servicios y componentes' })).toBeInTheDocument();
    expect(screen.getByText('2 de 2 componentes')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Buscar componentes...')).toBeInTheDocument();
    expect(screen.getByText('OrderController')).toBeInTheDocument();
    expect(screen.getByText('OrderService')).toBeInTheDocument();
    expect(screen.getByText('Controlador')).toBeInTheDocument();
    expect(screen.getByText('Riesgo alto')).toBeInTheDocument();
    expect(screen.getByText('2 métodos')).toBeInTheDocument();
  });

  it('switches to the table view and keeps the headers localized', () => {
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Tabla' }));

    expect(screen.getByRole('columnheader', { name: 'Nombre' })).toBeInTheDocument();
    expect(screen.getByRole('columnheader', { name: 'Riesgo estático' })).toBeInTheDocument();
    expect(screen.getByRole('row', { name: /OrderService/ })).toBeInTheDocument();
  });

  it('persists the table density in the URL (UX27-06)', () => {
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Tabla' }));
    const comfortable = screen.getByRole('button', { name: 'Cómoda' });
    expect(comfortable).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('row', { name: /OrderService/ })).toHaveStyle({ height: '37px' });

    fireEvent.click(comfortable);

    // The URL-backed state flips the row height to its compact value.
    expect(screen.getByRole('button', { name: 'Compacta' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('row', { name: /OrderService/ })).toHaveStyle({ height: '28px' });
  });

  it('filters entities by name and keeps the meta honest', () => {
    renderView();

    fireEvent.change(screen.getByLabelText('Buscar componentes'), {
      target: { value: 'OrderService' },
    });

    expect(screen.getByText('1 de 2 componentes')).toBeInTheDocument();
    expect(screen.getByText('OrderService')).toBeInTheDocument();
    expect(screen.queryByText('OrderController')).not.toBeInTheDocument();
  });

  it('renders the graph mode with the detected entities', () => {
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Grafo' }));

    expect(screen.getByTestId('services-graph')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'OrderService' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descargar diagrama en PNG' })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'SVG no disponible para este diagrama.' }),
    ).toBeDisabled();
  });

  it('opens the focused service with the keyboard', () => {
    renderView();

    fireEvent.click(screen.getByRole('button', { name: 'Grafo' }));
    fireEvent.keyDown(screen.getByRole('button', { name: 'OrderService' }), { key: 'Enter' });

    expect(screen.getByText('Detalle del servicio')).toBeInTheDocument();
  });

  it('translates every visible string to English', () => {
    useDashboardStore.setState({ locale: 'en' });

    renderView();

    expect(screen.getByRole('heading', { name: 'Services and components' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search components...')).toBeInTheDocument();
    expect(screen.getByText('2 of 2 components')).toBeInTheDocument();
    expect(screen.getByText('Controller')).toBeInTheDocument();
    expect(screen.getByText('High risk')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Table' }));

    expect(screen.getByRole('columnheader', { name: 'Static risk' })).toBeInTheDocument();
    expect(screen.queryByText('Riesgo estático')).not.toBeInTheDocument();
  });
});
