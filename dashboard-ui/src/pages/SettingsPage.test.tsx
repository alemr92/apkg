import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { loadAlertThresholds } from '@/lib/alerts';
import { SettingsPage } from './SettingsPage';

const apiMock = vi.hoisted(() => ({
  getProjects: vi.fn(),
  updateRetention: vi.fn(),
  pruneSnapshots: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

vi.mock('@/components/layout/WorkspaceLayout', () => ({
  WorkspaceLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <SettingsPage />
    </QueryClientProvider>,
  );
}

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useDashboardStore.setState({ locale: 'es', theme: 'light' });
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
    apiMock.getProjects.mockReset().mockResolvedValue([
      { id: 'p1', name: 'spring-rest-full', keep_snapshots: 0 },
    ]);
    apiMock.updateRetention.mockReset().mockResolvedValue({ id: 'p1', keep_snapshots: 5 });
    apiMock.pruneSnapshots.mockReset().mockResolvedValue({ deleted: 3, remaining: 5, keep: 5 });
  });

  it('renders the workspace settings in Spanish', async () => {
    renderPage();

    expect(screen.getByRole('heading', { name: 'Ajustes' })).toBeInTheDocument();
    expect(screen.getByText('Gestiona la configuración de tu espacio de trabajo.')).toBeInTheDocument();
    expect(screen.getByText('Espacio de trabajo')).toBeInTheDocument();
    expect(screen.getByText('Inicio de sesión')).toBeInTheDocument();
    expect(screen.getByText('Sin cuentas: todo vive en tu máquina')).toBeInTheDocument();
    expect(screen.getByText('Servidor local (API en esta máquina)')).toBeInTheDocument();
    expect(screen.getByText('Español')).toBeInTheDocument();
    expect(screen.getByText('APKG Architecture Platform v2.6.0')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Alertas de umbral' })).toBeInTheDocument();
    const scoreInput = screen.getByLabelText('Puntuación mínima');
    expect(scoreInput).toHaveValue(70);
    expect(scoreInput).toHaveAttribute('aria-describedby', 'alert-hint-scoreMin');
    expect(document.getElementById('alert-hint-scoreMin')).toHaveTextContent(
      'Alerta si la puntuación global baja de este valor (0–100).',
    );
    expect(screen.getByLabelText('Hallazgos críticos máximos')).toHaveValue(10);
    expect(screen.getByLabelText('Ciclos máximos')).toHaveValue(0);
    expect(await screen.findByRole('heading', { name: 'Retención de snapshots' })).toBeInTheDocument();
    expect(await screen.findByText('spring-rest-full')).toBeInTheDocument();
    const retentionInput = screen.getByLabelText('Snapshots a conservar de spring-rest-full');
    expect(retentionInput).toHaveAttribute('aria-describedby', 'retention-help-p1');
    expect(document.getElementById('retention-help-p1')).toHaveTextContent('Historial ilimitado');
  });

  it('renders the workspace settings in English', () => {
    useDashboardStore.setState({ locale: 'en' });

    renderPage();

    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText('Manage your workspace configuration.')).toBeInTheDocument();
    expect(screen.getByText('Workspace')).toBeInTheDocument();
    expect(screen.getByText('Sign-in')).toBeInTheDocument();
    // D-05 fix: explain the local-first model instead of a bare "not implemented".
    expect(screen.getByText('No accounts: everything lives on your machine')).toBeInTheDocument();
    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.queryByText('Ajustes')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Threshold alerts' })).toBeInTheDocument();
    expect(screen.getByLabelText('Minimum score')).toHaveValue(70);
  });

  it('persists alert thresholds from the localized inputs', () => {
    renderPage();

    fireEvent.change(screen.getByLabelText('Puntuación mínima'), { target: { value: '85' } });
    fireEvent.change(screen.getByLabelText('Hallazgos críticos máximos'), {
      target: { value: '4' },
    });

    expect(loadAlertThresholds()).toEqual({
      scoreMin: 85,
      criticalMax: 4,
      cyclesMax: 0,
    });
    expect(screen.getByLabelText('Puntuación mínima')).toHaveValue(85);
  });

  it('saves the snapshot retention policy of a project', async () => {
    renderPage();

    const input = await screen.findByLabelText('Snapshots a conservar de spring-rest-full');
    expect(input).toHaveValue(0);
    fireEvent.change(input, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(apiMock.updateRetention).toHaveBeenCalledWith('p1', 5));
    expect(await screen.findByText('Política guardada y aplicada.')).toBeInTheDocument();
  });

  it('prunes snapshots with the selected policy', async () => {
    renderPage();

    const input = await screen.findByLabelText('Snapshots a conservar de spring-rest-full');
    fireEvent.change(input, { target: { value: '5' } });
    fireEvent.click(screen.getByRole('button', { name: 'Aplicar ahora' }));

    await waitFor(() => expect(apiMock.pruneSnapshots).toHaveBeenCalledWith('p1', 5));
  });

  it('toggles the theme from the localized action button', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Alternar Tema' }));

    expect(useDashboardStore.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('switches the language from the localized action button', () => {
    renderPage();

    fireEvent.click(screen.getByRole('button', { name: 'Alternar Idioma' }));

    expect(useDashboardStore.getState().locale).toBe('en');
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  });
});
