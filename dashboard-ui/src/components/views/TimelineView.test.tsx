import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { TimelineEntry } from '@/types';
import { useDashboardStore } from '@/state/dashboardStore';
import { TimelineView } from './TimelineView';

const timelineMock = vi.hoisted(() => ({
  value: {
    timeline: [] as TimelineEntry[],
    isLoading: false,
    error: null as Error | null,
  },
}));

vi.mock('../../hooks', () => ({
  useTimeline: () => timelineMock.value,
}));

vi.mock('@/lib/api', () => ({
  api: {
    getProject: vi.fn(),
    getBranches: vi.fn(),
    compareBranches: vi.fn(),
  },
}));

vi.mock('recharts', () => {
  const Passthrough = ({ children }: { children?: React.ReactNode }) => <div>{children}</div>;
  return {
    ResponsiveContainer: Passthrough,
    BarChart: Passthrough,
    Bar: () => null,
    Cell: () => null,
    XAxis: () => null,
    YAxis: () => null,
    CartesianGrid: () => null,
    Tooltip: () => null,
    LineChart: Passthrough,
    Line: () => null,
    Legend: () => null,
  };
});

function entry(overrides: Partial<TimelineEntry> = {}): TimelineEntry {
  return {
    analyzed_at: '2026-10-20T10:00:00Z',
    score: 80,
    grade: 'B',
    classes_count: 12,
    endpoints_count: 4,
    smells_count: 2,
    complexity_score: 70,
    coupling_score: 60,
    maintainability_score: 90,
    cohesion_score: 85,
    ...overrides,
  };
}

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/project/project-1/snapshot/latest/timeline']}>
      <Routes>
        <Route
          path="/project/:projectId/snapshot/:snapshotId/*"
          element={<TimelineView model={{} as never} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('TimelineView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
    timelineMock.value = { timeline: [], isLoading: false, error: null };
  });

  it('shows an explicit empty state without snapshots', () => {
    renderView();

    expect(screen.getByText(/Ejecuta al menos dos análisis/)).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Historial' })).toHaveAttribute('aria-selected', 'true');
  });

  it('renders version history and comparison controls', () => {
    timelineMock.value = {
      timeline: [entry({ analyzed_at: '2026-10-20T10:00:00Z', score: 72 }), entry({ analyzed_at: '2026-10-21T10:00:00Z', score: 86 })],
      isLoading: false,
      error: null,
    };

    renderView();

    expect(screen.getAllByText('v1').length).toBeGreaterThan(0);
    expect(screen.getAllByText('v2').length).toBeGreaterThan(0);
    expect(screen.getByText('Evolución de la puntuación')).toBeInTheDocument();
    expect(screen.getByLabelText('Primera versión a comparar')).toBeInTheDocument();
    expect(screen.getByLabelText('Segunda versión a comparar')).toBeInTheDocument();
  });

  it('loads branches when switching to the comparison tab', async () => {
    const { api } = await import('@/lib/api');
    vi.mocked(api.getProject).mockResolvedValue({
      id: 'project-1',
      name: 'Demo',
      path: '/tmp/demo',
      created_at: '2026-11-30T00:00:00Z',
      updated_at: '2026-11-30T00:00:00Z',
    });
    vi.mocked(api.getBranches).mockResolvedValue({
      branches: ['main', 'feature'],
      current_branch: 'main',
      total: 2,
    });

    renderView();
    fireEvent.click(screen.getByRole('tab', { name: /Comparar ramas/ }));

    expect(screen.getByRole('tab', { name: /Comparar ramas/ })).toHaveAttribute('aria-selected', 'true');
    await waitFor(() => expect(api.getBranches).toHaveBeenCalledWith('/tmp/demo'));
    expect(screen.getByLabelText('Rama base')).toHaveValue('main');
    expect(screen.getByLabelText('Rama a comparar')).toHaveValue('feature');
  });

  it('translates the whole view to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    timelineMock.value = {
      timeline: [
        entry({ analyzed_at: '2026-10-20T10:00:00Z', score: 72 }),
        entry({ analyzed_at: '2026-10-21T10:00:00Z', score: 86 }),
      ],
      isLoading: false,
      error: null,
    };

    renderView();

    expect(screen.getByRole('heading', { name: 'Timeline' })).toBeInTheDocument();
    expect(screen.getByText('2 versions recorded')).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'History' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Compare branches' })).toBeInTheDocument();
    expect(screen.getByText('Score evolution')).toBeInTheDocument();
    expect(screen.getByLabelText('First version to compare')).toBeInTheDocument();
    expect(screen.getByLabelText('Second version to compare')).toBeInTheDocument();
    expect(screen.getAllByText('Findings: 2').length).toBeGreaterThan(0);
    expect(screen.queryByText('Hallazgos: 2')).not.toBeInTheDocument();
  });
});
