import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import type { AnalysisModel } from '@/types';
import { NewTopbar } from './NewTopbar';

const baseModel: AnalysisModel = {
  metadata: { project_name: 'Demo', version: '2.6.0' } as AnalysisModel['metadata'],
  entities: { controllers: [], services: [], repositories: [], dtos: [] },
};

function renderTopbar(
  model: AnalysisModel = baseModel,
  topbarProps: Record<string, unknown> = {},
) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });

  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter initialEntries={['/project/p1/snapshot/latest/overview']}>
        <Routes>
          <Route
            path="/project/:projectId/snapshot/:latest/*"
            element={<NewTopbar model={model} {...topbarProps} />}
          />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('NewTopbar', () => {
  beforeEach(() => {
    localStorage.clear();
    useDashboardStore.setState({ locale: 'es', theme: 'dark' });
    sessionStorage.setItem('isStaticMode', 'true');
    sessionStorage.setItem(
      'staticProjects',
      JSON.stringify([{ id: 'p1', name: 'Demo', classes_count: 10 }]),
    );
  });

  it('renders the shell in Spanish', () => {
    renderTopbar();

    expect(screen.getByText('Proyecto')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Analizar' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notificaciones' })).toBeInTheDocument();
    expect(screen.getByTitle('Espacio local')).toBeInTheDocument();
    expect(screen.getByText('Snapshot 2.6.0')).toBeInTheDocument();
  });

  it('localizes the notifications panel', () => {
    renderTopbar();

    fireEvent.click(screen.getByRole('button', { name: 'Notificaciones' }));

    expect(screen.getByText('No hay notificaciones')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cerrar notificaciones' })).toBeInTheDocument();
  });

  it('shows threshold alerts computed from the analysis model', () => {
    renderTopbar({
      ...baseModel,
      architecture_analysis: {
        score: { overall: 44.17, grade: 'F', dimensions: {} },
        graph: { nodeTotal: 0, edgeTotal: 0, density: 0, cycleCount: 0, num_cycles: 0, nodes: [], edges: [] },
        insights: [],
        smells: { summary: {} },
      } as AnalysisModel['architecture_analysis'],
      smell_analysis: { summary: { critical: 62 } },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Notificaciones' }));

    expect(
      screen.getByText('Puntuación 44 por debajo del mínimo 70'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('62 hallazgos críticos superan el máximo de 10'),
    ).toBeInTheDocument();
    expect(screen.queryByText('No hay notificaciones')).not.toBeInTheDocument();
  });

  it('renders a determinate analysis progress bar while running (AN-19)', () => {
    renderTopbar(baseModel, {
      analysisStatus: 'running',
      analysisProgress: {
        percent: 45,
        stage: 'Building knowledge model...',
        stageIndex: 6,
        stageTotal: 11,
        filesDone: 12,
        filesTotal: 30,
        message: 'Building knowledge model...',
      },
    });

    const bar = screen.getByRole('progressbar');
    expect(bar).toHaveAttribute('aria-valuenow', '45');
    expect(bar).toHaveAttribute('aria-valuemin', '0');
    expect(bar).toHaveAttribute('aria-valuemax', '100');
    expect(bar).toHaveAttribute('aria-label', 'Building knowledge model...');

    const live = screen.getByTestId('analysis-progress-live');
    expect(live).toHaveAttribute('role', 'status');
    expect(live).toHaveAttribute('aria-live', 'polite');
    expect(live).toHaveTextContent('Building knowledge model... 45%');
  });

  it('does not render a progress bar when idle', () => {
    renderTopbar(baseModel, { analysisStatus: 'idle' });

    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('switches to English from the language button', () => {
    renderTopbar();

    fireEvent.click(screen.getByRole('button', { name: 'Switch to English' }));

    expect(useDashboardStore.getState().locale).toBe('en');
    expect(screen.getByText('Project')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Analyze' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument();
    expect(screen.getByTitle('Local workspace')).toBeInTheDocument();
  });
});
