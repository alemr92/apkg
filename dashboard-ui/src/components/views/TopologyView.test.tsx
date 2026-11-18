import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { AnalysisModel } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { TopologyView } from './TopologyView';

vi.mock('reactflow', () => {
  const Graph = ({ nodes }: any) => (
    <div data-testid="topology-graph">
      {nodes?.map((node: any) => (
        <div key={node.id} className="react-flow__node" data-id={node.id} tabIndex={0}>
          {node.data.node.label}
        </div>
      ))}
    </div>
  );
  return {
    default: Graph,
    Background: () => null,
    BackgroundVariant: { Dots: 'dots' },
    Controls: () => null,
    MarkerType: { ArrowClosed: 'arrowclosed' },
    Handle: () => null,
    Position: { Left: 'left', Right: 'right' },
  };
});

const model = {
  entities: {
    controllers: [
      {
        name: 'OrderController',
        package: 'com.example.orders',
        LOC: 120,
        methods: [{ name: 'list' }],
        dependencies: [],
      },
    ],
    services: [
      {
        name: 'OrderService',
        package: 'com.example.orders',
        LOC: 80,
        methods: [{ name: 'create' }, { name: 'cancel' }],
        dependencies: ['OrderRepository'],
      },
    ],
  },
  relations: { calls: [] },
} as unknown as AnalysisModel;

function renderView() {
  return render(<TopologyView model={model} />);
}

describe('TopologyView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the localized topology header, tabs and real totals', () => {
    renderView();

    expect(
      screen.getByRole('heading', { name: 'Topología de arquitectura interactiva' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/2 nodos · 0 relaciones/)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Sistema' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Capas' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Componentes' })).toBeInTheDocument();
    expect(screen.getByText('Modelo estático')).toBeInTheDocument();
    expect(screen.getByText('Nodos del modelo')).toBeInTheDocument();
    expect(screen.getByText('Conexiones')).toBeInTheDocument();
    expect(screen.getByText('Métodos totales')).toBeInTheDocument();
    expect(screen.getByText('Líneas de código')).toBeInTheDocument();
    expect(screen.getByTestId('topology-graph')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descargar diagrama en PNG' })).toBeEnabled();
    expect(
      screen.getByRole('button', { name: 'SVG no disponible para este diagrama.' }),
    ).toBeDisabled();
  });

  it('switches between topology tabs and keeps the graph populated', () => {
    renderView();

    fireEvent.click(screen.getByRole('tab', { name: 'Capas' }));

    expect(screen.getByRole('tab', { name: 'Capas' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByText('OrderController')).toBeInTheDocument();
    expect(screen.getByText('OrderService')).toBeInTheDocument();
  });

  it('selects a node with the keyboard and closes it with Escape', () => {
    renderView();

    const node = screen.getByText('OrderService').closest('.react-flow__node') as HTMLElement;
    fireEvent.keyDown(node, { key: 'Enter' });

    expect(screen.getByRole('heading', { name: 'OrderService' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar detalle del nodo' })).toBeInTheDocument();

    fireEvent.keyDown(node, { key: 'Escape' });

    expect(
      screen.queryByRole('button', { name: 'Cerrar detalle del nodo' }),
    ).not.toBeInTheDocument();
  });

  it('translates the topology chrome to English', () => {
    useDashboardStore.setState({ locale: 'en' });

    renderView();

    expect(
      screen.getByRole('heading', { name: 'Interactive Architecture Topology' }),
    ).toBeInTheDocument();
    expect(screen.getByText(/2 nodes · 0 relations/)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'System' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Layers' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Components' })).toBeInTheDocument();
    expect(screen.getByText('STATIC MODEL')).toBeInTheDocument();
    expect(screen.getByText('Model Nodes')).toBeInTheDocument();
    expect(screen.getByText('Connections')).toBeInTheDocument();
    expect(screen.getByRole('tablist', { name: 'Topology views' })).toBeInTheDocument();
    expect(screen.queryByText('Modelo estático')).not.toBeInTheDocument();
  });
});
