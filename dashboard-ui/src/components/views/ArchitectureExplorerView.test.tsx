import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ArchitectureExplorerView } from './ArchitectureExplorerView';

const apiMock = vi.hoisted(() => ({
  listArchitectureViews: vi.fn(),
  getArchitectureView: vi.fn(),
  exportArchitectureView: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));
vi.mock('../ui/MermaidRenderer', () => ({
  MermaidRenderer: () => <div data-testid="mermaid-diagram" />,
}));

const viewData = {
  type: 'landscape',
  title: 'System landscape',
  description: '',
  nodes: [
    {
      id: 'project',
      label: 'spring-rest-full',
      type: 'system',
      description: '',
      technology: '',
      tags: [],
      children: [],
      properties: {},
      metrics: {},
    },
    {
      id: 'entity-controller-OrderController',
      label: 'OrderController',
      type: 'controller',
      description: 'com.acme.orders',
      technology: 'API layer',
      tags: [],
      children: [],
      properties: {},
      metrics: { complexity: 3 },
    },
  ],
  edges: [{ source: 'project', target: 'entity-controller-OrderController', label: 'uses', type: 'dependency', technology: '' }],
  layout: 'hierarchical',
  properties: {},
};

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/project/p1']}>
      <Routes>
        <Route
          path="/project/:projectId"
          element={<ArchitectureExplorerView model={{ project_name: 'spring-rest-full' } as any} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ArchitectureExplorerView', () => {
  beforeEach(() => {
    sessionStorage.clear();
    apiMock.listArchitectureViews.mockReset().mockResolvedValue({
      views: [
        { type: 'landscape', title: 'Landscape', description: '' },
        { type: 'system', title: 'System', description: '' },
      ],
    });
    apiMock.getArchitectureView.mockReset().mockResolvedValue(viewData);
    apiMock.exportArchitectureView.mockReset().mockResolvedValue('flowchart TD\n  root["spring-rest-full"]');
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the C4 views and real nodes in Spanish', async () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Vistas C4' })).toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: 'Panorama del sistema' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Sistema' })).toBeInTheDocument();

    await waitFor(() => expect(apiMock.getArchitectureView).toHaveBeenCalledWith('p1', 'landscape'));
    expect(await screen.findByText('OrderController')).toBeInTheDocument();
    expect(screen.getByText('Controlador')).toBeInTheDocument();
    expect(screen.getByText('Relaciones (1)')).toBeInTheDocument();
  });

  it('moves focus between nodes with arrow keys (UX27-05)', async () => {
    renderView();
    await screen.findByText('OrderController');
    const nodeButtons = await screen.findAllByRole('button');
    const firstNode = nodeButtons.find((b) => b.hasAttribute('data-node-button'));
    expect(firstNode).toBeDefined();
    firstNode!.focus();
    expect(document.activeElement).toBe(firstNode);

    fireEvent.keyDown(firstNode!, { key: 'ArrowDown' });
    const ordered = Array.from(document.querySelectorAll('[data-node-button]'));
    expect(document.activeElement).toBe(ordered[1]);

    fireEvent.keyDown(ordered[1] as HTMLElement, { key: 'ArrowUp' });
    expect(document.activeElement).toBe(firstNode);
  });

  it('filters the node list by type from the legend (UX27-05)', async () => {
    renderView();
    await screen.findByText('OrderController');

    // Legend chips carry the counts of types actually present.
    fireEvent.click(screen.getByRole('button', { name: /Controlador \(1\)/ }));

    expect(screen.getByText('OrderController')).toBeInTheDocument();
    expect(screen.queryByText('spring-rest-full')).not.toBeInTheDocument();

    // Clicking again (or Todos) clears the filter.
    fireEvent.click(screen.getByRole('button', { name: /Todos \(2\)/ }));
    expect(screen.getByText('spring-rest-full')).toBeInTheDocument();
  });

  it('switches the view labels to English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderView();

    expect(screen.getByRole('heading', { name: 'C4 views' })).toBeInTheDocument();
    expect(await screen.findByRole('tab', { name: 'System landscape' })).toBeInTheDocument();
    expect(await screen.findByText('OrderController')).toBeInTheDocument();
    expect(screen.getByText('Controller')).toBeInTheDocument();
    expect(screen.getByText('Relationships (1)')).toBeInTheDocument();
  });
});
