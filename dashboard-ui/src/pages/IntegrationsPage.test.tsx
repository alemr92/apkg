import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { IntegrationsPage } from './IntegrationsPage';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      getCapabilities: vi.fn().mockResolvedValue({
        apkg_version: '2.6.0',
        python_version: '3.14.0',
        pdf_renderer: 'modern',
        analyzers: [],
        renderers: [],
      }),
      listCredentials: vi.fn().mockResolvedValue({ keys: [] }),
    },
  };
});

describe('IntegrationsPage (QA-15)', () => {
  beforeEach(() => {
    sessionStorage.setItem('isStaticMode', 'false');
  });

  it('renders IntegrationsView inside WorkspaceLayout', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <MemoryRouter>
          <IntegrationsPage />
        </MemoryRouter>
      </QueryClientProvider>
    );

    expect(screen.getAllByText(/Integrations|Integraciones/i).length).toBeGreaterThan(0);
  });
});
