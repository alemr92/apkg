import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ReportsPage } from './ReportsPage';

const { getPortfolioSummary, getProjects, getReports, deleteReport, downloadReport } = vi.hoisted(
  () => ({
    getPortfolioSummary: vi.fn(),
    getProjects: vi.fn(),
    getReports: vi.fn(),
    deleteReport: vi.fn(),
    downloadReport: vi.fn(),
  }),
);

vi.mock('@/lib/api', () => ({
  api: {
    getPortfolioSummary: (...args: unknown[]) => getPortfolioSummary(...args),
    getProjects: (...args: unknown[]) => getProjects(...args),
    getReports: (...args: unknown[]) => getReports(...args),
    deleteReport: (...args: unknown[]) => deleteReport(...args),
    downloadReport: (...args: unknown[]) => downloadReport(...args),
  },
}));

vi.mock('@/components/layout/WorkspaceLayout', () => ({
  WorkspaceLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

function renderPage() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ReportsPage />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('ReportsPage', () => {
  beforeEach(() => {
    getPortfolioSummary.mockReset();
    getProjects.mockReset();
    getReports.mockReset();
    deleteReport.mockReset();
    downloadReport.mockReset();
    getPortfolioSummary.mockResolvedValue({
      total_projects: 2,
      average_score: 61.4,
      total_classes: 43,
      total_smells: 12,
    });
    getProjects.mockResolvedValue([
      { id: 'project-1', name: 'spring-rest-full', language: 'Java', last_analysis_at: '2026-11-04T10:00:00Z' },
    ]);
    getReports.mockResolvedValue([
      {
        id: 'report-1',
        project_id: 'project-1',
        project_name: 'spring-rest-full',
        report_type: 'audit',
        filename: 'audit_report.pdf',
        size_bytes: 204800,
        created_at: '2026-11-05T09:30:00Z',
      },
    ]);
    deleteReport.mockResolvedValue({ status: 'deleted' });
    downloadReport.mockResolvedValue(new Blob(['pdf'], { type: 'application/pdf' }));
    URL.createObjectURL = vi.fn(() => 'blob:report');
    URL.revokeObjectURL = vi.fn();
    useDashboardStore.setState({ locale: 'es' });
  });

  it('shows real portfolio metrics with Spanish labels', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Informes' })).toBeInTheDocument();
    expect(
      screen.getByText('Métricas de arquitectura del espacio de trabajo e informes generados'),
    ).toBeInTheDocument();
    expect(screen.getByText('Proyectos')).toBeInTheDocument();
    expect(screen.getByText('Puntuación media')).toBeInTheDocument();
    expect(await screen.findByText('61%')).toBeInTheDocument();
    expect(screen.getByText('Informes por proyecto')).toBeInTheDocument();
    expect(screen.getByText('1 proyecto')).toBeInTheDocument();
  });

  it('shows the same metrics in English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Reports' })).toBeInTheDocument();
    expect(screen.getByText('Average score')).toBeInTheDocument();
    expect(screen.getByText('Findings')).toBeInTheDocument();
    expect(await screen.findByText('1 project')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Open' })).toBeInTheDocument();
  });

  it('keeps an honest empty state when no project has been analyzed', async () => {
    getPortfolioSummary.mockResolvedValue({
      total_projects: 0,
      average_score: null,
      total_classes: 0,
      total_smells: 0,
    });
    getProjects.mockResolvedValue([]);
    getReports.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText('Todavía no hay proyectos analizados')).toBeInTheDocument();
    expect(screen.getByText('Sin proyectos')).toBeInTheDocument();
    expect(await screen.findByText('Todavía no se ha generado ningún PDF.')).toBeInTheDocument();
    expect(screen.queryByText('%')).not.toBeInTheDocument();
  });

  it('lists server report history with real metadata', async () => {
    renderPage();

    expect(await screen.findByText('Informes generados')).toBeInTheDocument();
    expect(await screen.findByText('Auditoría')).toBeInTheDocument();
    expect(screen.getByText('200 KB')).toBeInTheDocument();
    expect(screen.getByText('1 informe')).toBeInTheDocument();
    expect(
      screen.getByRole('button', { name: 'Descargar audit_report.pdf' }),
    ).toBeInTheDocument();
  });

  it('downloads a generated report through the API', async () => {
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Descargar audit_report.pdf' }));

    await waitFor(() =>
      expect(downloadReport).toHaveBeenCalledWith('project-1', 'audit'),
    );
    expect(await screen.findByText('Descarga iniciada.')).toBeInTheDocument();
  });

  it('deletes a report record and refreshes the history', async () => {
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Eliminar audit_report.pdf' }));

    await waitFor(() => expect(deleteReport).toHaveBeenCalledWith('report-1'));
    expect(await screen.findByText('Registro de informe eliminado.')).toBeInTheDocument();
  });

  it('localizes the generated reports section in English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderPage();

    expect(await screen.findByText('Generated reports')).toBeInTheDocument();
    expect(await screen.findByText('Audit')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Download audit_report.pdf' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Delete audit_report.pdf' })).toBeInTheDocument();
  });
});
