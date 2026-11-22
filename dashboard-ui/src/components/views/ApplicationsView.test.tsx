import { render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ApplicationsView } from './ApplicationsView';

const model = {
  entities: {
    controllers: [{ name: 'OrderController', endpoints: [{ method: 'GET', path: '/orders' }] }],
    services: [{ name: 'OrderService' }],
    repositories: [{ name: 'OrderRepository' }],
    dtos: [{ name: 'OrderDto' }],
  },
  smell_analysis: {
    smells: [{ entity: 'OrderController', severity: 'high' }],
  },
} as any;

describe('ApplicationsView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the real layers and findings in Spanish', () => {
    render(<ApplicationsView model={model} />);

    expect(screen.getByRole('heading', { name: 'Aplicaciones y subsistemas' })).toBeInTheDocument();
    expect(screen.getByText('Capas')).toBeInTheDocument();
    expect(screen.getByText('Controladores')).toBeInTheDocument();
    expect(screen.getByText('Servicios')).toBeInTheDocument();
    expect(screen.getByText('Repositorios')).toBeInTheDocument();
    expect(screen.getByText('DTOs')).toBeInTheDocument();
    expect(screen.getByText('1 hallazgo')).toBeInTheDocument();
    expect(screen.getAllByText(/1 entidad/)).toHaveLength(4);
  });

  it('switches the module labels to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    render(<ApplicationsView model={model} />);

    expect(screen.getByRole('heading', { name: 'Applications and subsystems' })).toBeInTheDocument();
    expect(screen.getByText('Layers')).toBeInTheDocument();
    expect(screen.getByText('Controllers')).toBeInTheDocument();
    expect(screen.getByText('Services')).toBeInTheDocument();
    expect(screen.getByText('Repositories')).toBeInTheDocument();
    expect(screen.getByText('1 finding')).toBeInTheDocument();
    expect(screen.getAllByText(/1 entity/)).toHaveLength(4);
  });

  it('shows an honest empty state without layers', () => {
    render(<ApplicationsView model={{ entities: {} } as any} />);

    expect(screen.getByText('Sin capas')).toBeInTheDocument();
    expect(
      screen.getByText('No se han detectado capas de aplicación en este snapshot.'),
    ).toBeInTheDocument();
  });
});
