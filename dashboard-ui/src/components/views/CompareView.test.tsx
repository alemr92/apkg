import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { CompareView } from './CompareView';

const apiMock = vi.hoisted(() => ({
  getProject: vi.fn(),
  getBranches: vi.fn(),
  getSnapshots: vi.fn(),
  compareBranches: vi.fn(),
  compareSnapshots: vi.fn(),
  setBaseline: vi.fn(),
  clearBaseline: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/project/p1']}>
      <Routes>
        <Route
          path="/project/:projectId"
          element={
            <CompareView
              model={
                {
                  project_name: 'spring-rest-full',
                  entities: { controllers: [], services: [], repositories: [], dtos: [] },
                } as never
              }
            />
          }
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('CompareView', () => {
  beforeEach(() => {
    apiMock.getProject.mockReset().mockResolvedValue({ path: '/repo', language: 'java' });
    apiMock.getBranches
      .mockReset()
      .mockResolvedValue({ branches: ['main', 'dev'], current_branch: 'main' });
    apiMock.getSnapshots.mockReset().mockResolvedValue([
      { id: 's1', analyzed_at: '2026-01-01T10:00:00Z', score: 80 },
    ]);
    apiMock.setBaseline.mockReset().mockResolvedValue({ id: 's1', is_baseline: 1 });
    apiMock.clearBaseline.mockReset().mockResolvedValue({ id: 's1', is_baseline: 0 });
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the git comparison form in Spanish', async () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Comparar versiones' })).toBeInTheDocument();
    expect(
      screen.getByText(/Análisis diferencial de spring-rest-full entre ramas git/),
    ).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Ramas git' })).toBeInTheDocument();
    expect(screen.getByText('Rama base')).toBeInTheDocument();
    expect(screen.getByText('Rama a comparar')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Comparar ramas/ })).toBeInTheDocument();
    expect(screen.getByText('Selecciona dos ramas')).toBeInTheDocument();

    const baseSelect = await screen.findByLabelText('Rama base');
    expect(await within(baseSelect).findByRole('option', { name: 'dev' })).toBeInTheDocument();
    const targetSelect = screen.getByLabelText('Rama a comparar');
    expect(within(targetSelect).getByRole('option', { name: 'main' })).toBeInTheDocument();

    expect(apiMock.getProject).toHaveBeenCalledWith('p1');
    expect(apiMock.getBranches).toHaveBeenCalledWith('/repo');
  });

  it('switches to English and explains the missing second snapshot', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderView();

    expect(screen.getByRole('heading', { name: 'Compare versions' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Git branches' })).toBeInTheDocument();
    expect(screen.getByText('Base branch')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Compare branches/ })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Snapshots' }));

    expect(screen.getByText('Base snapshot')).toBeInTheDocument();
    expect(screen.getByText('At least two snapshots are required.')).toBeInTheDocument();
    expect(
      screen.getByText(/Run a new analysis to create a second snapshot/),
    ).toBeInTheDocument();
    expect(screen.getByText('Select two snapshots')).toBeInTheDocument();
    const snapshotOptions = await screen.findAllByRole('option', { name: /80\.0\/100/ });
    expect(snapshotOptions.length).toBeGreaterThanOrEqual(1);
  });

  it('marks the selected snapshot as the baseline', async () => {
    renderView();

    fireEvent.click(screen.getByRole('tab', { name: 'Snapshots' }));

    const button = await screen.findByRole('button', { name: /Marcar baseline/ });
    fireEvent.click(button);

    await waitFor(() => expect(apiMock.setBaseline).toHaveBeenCalledWith('p1', 's1'));
  });
});
