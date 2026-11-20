import { fireEvent, render, screen } from '@testing-library/react';
import { beforeAll, beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ArchitectureView } from './ArchitectureView';

beforeAll(() => {
  globalThis.ResizeObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
});

const model = {
  project_name: 'spring-rest-full',
  entities: {
    controllers: [{ name: 'OrderController' }, { name: 'AdminController' }],
    services: [{ name: 'OrderService', dependencies: ['OrderRepository'] }],
    repositories: [{ name: 'OrderRepository' }],
    dtos: [{ name: 'OrderDto' }],
  },
  architecture_analysis: {
    score: { dimensions: { maintainability: 82, cohesion: 58 } },
    graph: {
      num_nodes: 5,
      num_edges: 4,
      num_cycles: 1,
      hotspots: [
        { name: 'OrderService', type: 'service', in_degree: 3, out_degree: 1, degree_centrality: 0.5, score: 0.9 },
      ],
    },
  },
  smell_analysis: {
    smells: [
      {
        type: 'layer_violation',
        entity: 'AdminController',
        severity: 'critical',
        description: 'Controller skips the service layer',
        metrics: { details: { source_layer: 'controllers', target_layer: 'repositories', expected_intermediate: 'services' } },
      },
    ],
  },
} as any;

describe('ArchitectureView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders layers, dimensions and violations in Spanish', () => {
    render(<ArchitectureView model={model} />);

    expect(screen.getByRole('heading', { name: 'Arquitectura del sistema' })).toBeInTheDocument();
    expect(screen.getByText('5 nodos · 4 aristas · 1 ciclos')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Capas' })).toBeInTheDocument();
    expect(screen.getByText('Presentación')).toBeInTheDocument();
    expect(screen.getByText('2 entidades')).toBeInTheDocument();
    expect(screen.getByText('Mantenibilidad')).toBeInTheDocument();
    expect(screen.getByText('1 saltos de capa detectados')).toBeInTheDocument();
    expect(screen.getByText('Revisar')).toBeInTheDocument();
  });

  it('switches tabs and copy to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    render(<ArchitectureView model={model} />);

    expect(screen.getByRole('heading', { name: 'System architecture' })).toBeInTheDocument();
    expect(screen.getByText('5 nodes · 4 edges · 1 cycles')).toBeInTheDocument();
    expect(screen.getByText('Presentation')).toBeInTheDocument();
    expect(screen.getByText('Maintainability')).toBeInTheDocument();
    expect(screen.getByText('1 layer jumps detected')).toBeInTheDocument();
    expect(screen.getByText('Review')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Modules' }));
    expect(screen.getByText('Composition by layer')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Dependencies' }));
    expect(screen.getByText('Dependency matrix')).toBeInTheDocument();
    expect(screen.getByText('Origin \\ Destination')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Hotspots' }));
    expect(screen.getByText('Graph hotspots')).toBeInTheDocument();
    expect(screen.getByText('Service')).toBeInTheDocument();
  });

  it('shows the honest empty state without architecture or entities', () => {
    render(<ArchitectureView model={{ project_name: 'empty' } as any} />);

    expect(screen.getByText('Sin datos de arquitectura')).toBeInTheDocument();
    expect(
      screen.getByText('Ejecuta un análisis para descubrir capas, dependencias y hotspots reales del repositorio.'),
    ).toBeInTheDocument();
  });
});
