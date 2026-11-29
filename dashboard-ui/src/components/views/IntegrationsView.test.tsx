import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { IntegrationsView } from './IntegrationsView';

const apiMock = vi.hoisted(() => ({
  getIntegrations: vi.fn(),
  getCapabilities: vi.fn(),
  deleteIntegration: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

const capabilities = {
  apkg_version: '2.6.0',
  python_version: '3.12.0',
  pdf_renderer: 'modern' as const,
  analyzers: [
    { id: 'pydriller', name: 'PyDriller', available: true, detail: 'Git history available' },
    { id: 'semgrep', name: 'Semgrep', available: false, detail: 'Not installed' },
  ],
  renderers: [{ id: 'weasyprint', name: 'WeasyPrint', available: true, detail: 'Modern renderer' }],
  languages: [
    { id: 'java', extensions: ['.java'] },
    { id: 'typescript', extensions: ['.ts', '.tsx'] },
  ],
};

function renderView() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <IntegrationsView />
    </QueryClientProvider>,
  );
}

describe('IntegrationsView', () => {
  beforeEach(() => {
    sessionStorage.clear();
    apiMock.getIntegrations.mockReset().mockResolvedValue({
      integrations: [{ name: 'github', connected: true }],
    });
    apiMock.getCapabilities.mockReset().mockResolvedValue(capabilities);
    apiMock.deleteIntegration.mockReset();
    useDashboardStore.setState({ locale: 'es' });
  });

  it('localizes the capability panel and credential cards in Spanish', async () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Integraciones' })).toBeInTheDocument();
    expect(screen.getByText('Solo credenciales')).toBeInTheDocument();
    expect(await screen.findByText('Capacidades del entorno')).toBeInTheDocument();
    expect(await screen.findByText('PDF: moderno')).toBeInTheDocument();
    expect(await screen.findByText('PyDriller')).toBeInTheDocument();
    expect(screen.getAllByText('Disponible').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('No disponible')).toBeInTheDocument();
    expect(screen.getByText('Eliminar credencial')).toBeInTheDocument();
    expect(screen.getAllByText('No configurado').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Lenguajes analizables')).toBeInTheDocument();
    expect(screen.getByText('typescript · .ts .tsx')).toBeInTheDocument();
  });

  it('switches every string when the locale changes', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderView();

    expect(screen.getByRole('heading', { name: 'Integrations' })).toBeInTheDocument();
    expect(screen.getByText('Credentials only')).toBeInTheDocument();
    expect(await screen.findByText('Environment capabilities')).toBeInTheDocument();
    expect(await screen.findByText('PDF: modern')).toBeInTheDocument();
    expect(await screen.findByText('PyDriller')).toBeInTheDocument();
    expect(screen.getAllByText('Available').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.getByText('Remove credential')).toBeInTheDocument();
  });
});
