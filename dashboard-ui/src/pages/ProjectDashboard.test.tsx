import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import ProjectDashboard from './ProjectDashboard';

vi.mock('../hooks', () => ({
  useAnalysisModel: () => ({
    model: null,
    isLoading: true,
    runAnalysis: vi.fn(),
    analysisStatus: 'idle',
  }),
}));

vi.mock('../components/layout/MainLayout.jsx', () => ({
  MainLayout: ({ main }: { main: React.ReactNode }) => <div>{main}</div>,
}));

vi.mock('../components/layout/NewSidebar.tsx', () => ({ NewSidebar: () => null }));
vi.mock('../components/layout/NewTopbar.tsx', () => ({ NewTopbar: () => null }));
vi.mock('../components/shared/GlobalSearchDialog.tsx', () => ({ GlobalSearchDialog: () => null }));

function renderDashboard() {
  return render(
    <MemoryRouter initialEntries={['/project/project-1/snapshot/snapshot-1/overview']}>
      <Routes>
        <Route path="/project/:projectId/snapshot/:snapshotId/*" element={<ProjectDashboard />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ProjectDashboard', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('announces the loading state in Spanish', () => {
    renderDashboard();

    expect(screen.getByText('Cargando análisis del proyecto…')).toBeInTheDocument();
  });

  it('announces the loading state in English', () => {
    useDashboardStore.setState({ locale: 'en' });
    renderDashboard();

    expect(screen.getByText('Loading project analysis…')).toBeInTheDocument();
    expect(screen.queryByText('Cargando análisis del proyecto…')).not.toBeInTheDocument();
  });
});
