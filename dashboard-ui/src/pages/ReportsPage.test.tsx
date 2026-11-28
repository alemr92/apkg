import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { useToastStore } from '@/state/toastStore';
import { Toaster } from '@/components/ui/Toaster';
import { ReportsPage } from './ReportsPage';

const { getPortfolioSummary, getProjects, getReports, deleteReport, downloadReport, getReportSchedules, createReportSchedule, updateReportSchedule, deleteReportSchedule, runReportSchedule } = vi.hoisted(
  () => ({
    getPortfolioSummary: vi.fn(),
    getProjects: vi.fn(),
    getReports: vi.fn(),
    deleteReport: vi.fn(),
    downloadReport: vi.fn(),
    getReportSchedules: vi.fn(),
    createReportSchedule: vi.fn(),
    updateReportSchedule: vi.fn(),
    deleteReportSchedule: vi.fn(),
    runReportSchedule: vi.fn(),
  }),
);

vi.mock('@/lib/api', () => ({
  api: {
    getPortfolioSummary: (...args: unknown[]) => getPortfolioSummary(...args),
    getProjects: (...args: unknown[]) => getProjects(...args),
    getReports: (...args: unknown[]) => getReports(...args),
    deleteReport: (...args: unknown[]) => deleteReport(...args),
    downloadReport: (...args: unknown[]) => downloadReport(...args),
    getReportSchedules: (...args: unknown[]) => getReportSchedules(...args),
    createReportSchedule: (...args: unknown[]) => createReportSchedule(...args),
    updateReportSchedule: (...args: unknown[]) => updateReportSchedule(...args),
    deleteReportSchedule: (...args: unknown[]) => deleteReportSchedule(...args),
    runReportSchedule: (...args: unknown[]) => runReportSchedule(...args),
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
        <Toaster />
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
    getReportSchedules.mockReset();
    createReportSchedule.mockReset();
    updateReportSchedule.mockReset();
    deleteReportSchedule.mockReset();
    runReportSchedule.mockReset();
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
    getReportSchedules.mockResolvedValue([
      {
        id: 'schedule-1',
        project_id: 'project-1',
        project_name: 'spring-rest-full',
        report_type: 'onboarding',
        interval_hours: 24,
        enabled: 1,
        last_run_at: null,
        last_status: null,
        last_error: null,
        next_run_at: '2026-11-26T09:30:00Z',
        created_at: '2026-11-25T09:30:00Z',
      },
    ]);
    createReportSchedule.mockResolvedValue({ id: 'schedule-2' });
    updateReportSchedule.mockResolvedValue({ id: 'schedule-1', enabled: 0 });
    deleteReportSchedule.mockResolvedValue({ status: 'deleted' });
    runReportSchedule.mockResolvedValue({ schedule_id: 'schedule-1', status: 'ok' });
    URL.createObjectURL = vi.fn(() => 'blob:report');
    URL.revokeObjectURL = vi.fn();
    useToastStore.getState().clear();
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

  it('lists scheduled reports with real metadata', async () => {
    renderPage();

    expect(await screen.findByText('Informes programados')).toBeInTheDocument();
    expect(await screen.findByText('Cada día')).toBeInTheDocument();
    expect(screen.getByText('1 programación')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ejecutar ahora spring-rest-full' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pausar spring-rest-full' })).toBeInTheDocument();
  });

  it('explains the schedule interval and blocks invalid values', async () => {
    renderPage();

    const interval = await screen.findByRole('spinbutton', { name: 'Cada (horas)' });
    expect(
      screen.getByText('Cada cuántas horas se repite. 24 = diario; 168 = semanal.'),
    ).toBeInTheDocument();

    fireEvent.change(interval, { target: { value: '0' } });
    expect(interval).toHaveAttribute('aria-invalid', 'true');
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Introduce un número entero entre 1 y 8760 horas.',
    );
    expect(screen.getByRole('button', { name: 'Programar' })).toBeDisabled();

    fireEvent.change(interval, { target: { value: '48' } });
    expect(interval).toHaveAttribute('aria-invalid', 'false');
    expect(
      screen.queryByText('Introduce un número entero entre 1 y 8760 horas.'),
    ).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Programar' })).toBeEnabled();
  });

  it('creates a scheduled report from the form', async () => {
    renderPage();

    await screen.findByRole('option', { name: 'spring-rest-full' });
    fireEvent.click(screen.getByRole('button', { name: 'Programar' }));

    await waitFor(() =>
      expect(createReportSchedule).toHaveBeenCalledWith({
        project_id: 'project-1',
        report_type: 'onboarding',
        interval_hours: 24,
      }),
    );
    expect(await screen.findByText('Informe programado.')).toBeInTheDocument();
  });

  it('runs a schedule now and refreshes the history', async () => {
    renderPage();

    fireEvent.click(
      await screen.findByRole('button', { name: 'Ejecutar ahora spring-rest-full' }),
    );

    await waitFor(() => expect(runReportSchedule).toHaveBeenCalledWith('schedule-1'));
    expect(await screen.findByText('Informe generado.')).toBeInTheDocument();
  });

  it('pauses and deletes schedules', async () => {
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Pausar spring-rest-full' }));
    await waitFor(() =>
      expect(updateReportSchedule).toHaveBeenCalledWith('schedule-1', { enabled: false }),
    );

    fireEvent.click(await screen.findByRole('button', { name: 'Eliminar spring-rest-full' }));
    await waitFor(() => expect(deleteReportSchedule).toHaveBeenCalledWith('schedule-1'));
  });

  it('localizes the scheduled reports section in English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderPage();

    expect(await screen.findByText('Scheduled reports')).toBeInTheDocument();
    expect(await screen.findByText('Every day')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Run now spring-rest-full' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Pause spring-rest-full' })).toBeInTheDocument();
  });
});
