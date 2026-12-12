import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ExportView } from './ExportView';

const apiMock = vi.hoisted(() => ({
  exportPDF: vi.fn(),
  exportFindingsCSV: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

describe('ExportView', () => {
  beforeEach(() => {
    apiMock.exportPDF.mockReset().mockResolvedValue(new Blob(['pdf'], { type: 'application/pdf' }));
    apiMock.exportFindingsCSV.mockReset();
    useDashboardStore.setState({ locale: 'es' });
    URL.createObjectURL = vi.fn(() => 'blob:mock');
    URL.revokeObjectURL = vi.fn();
  });

  it('renders every export format in Spanish', () => {
    render(<ExportView projectName="spring-rest-full" projectId="p1" />);

    expect(screen.getByRole('heading', { name: 'Exportar Análisis' })).toBeInTheDocument();
    expect(screen.getByText('Auditoría PDF')).toBeInTheDocument();
    expect(screen.getByText('Guía de Inicio PDF')).toBeInTheDocument();
    expect(screen.getByText('Arquitectura PDF')).toBeInTheDocument();
    expect(screen.getByText('Sobre los informes PDF')).toBeInTheDocument();
  });

  it('switches the formats and hint to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    render(<ExportView projectName="spring-rest-full" projectId="p1" />);

    expect(screen.getByRole('heading', { name: 'Export Analysis' })).toBeInTheDocument();
    expect(screen.getByText('PDF Audit Summary')).toBeInTheDocument();
    expect(screen.getByText('PDF Onboarding Guide')).toBeInTheDocument();
    expect(screen.getByText('PDF Architecture')).toBeInTheDocument();
    expect(screen.getByText('About the PDF reports')).toBeInTheDocument();
  });

  it('requests the audit PDF through the API', async () => {
    render(<ExportView projectName="spring-rest-full" projectId="p1" />);

    // The card's primary action is the named download button (EXP-03).
    fireEvent.click(screen.getByRole('button', { name: 'Auditoría PDF' }));

    await waitFor(() => expect(apiMock.exportPDF).toHaveBeenCalledWith('p1', 'audit'));
  });

  it('previews a PDF in an iframe without downloading (EXP-03)', async () => {
    render(<ExportView projectName="spring-rest-full" projectId="p1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Vista previa: Auditoría PDF' }));

    expect(await screen.findByTestId('export-preview')).toBeInTheDocument();
    expect(screen.getByText('spring-rest-full-summary.pdf')).toBeInTheDocument();
    const frame = screen.getByTitle('Auditoría PDF');
    expect(frame.tagName).toBe('IFRAME');
    expect(frame).toHaveAttribute('src', 'blob:mock');
    // Preview must not count as a download.
    expect(apiMock.exportPDF).toHaveBeenCalledTimes(1);
  });

  it('previews a multi-page CSV with working pagination (EXP-03)', async () => {
    const lines = Array.from({ length: 150 }, (_, i) => `row-${i}`);
    apiMock.exportFindingsCSV.mockResolvedValue(
      new Blob([lines.join('\n')], { type: 'text/csv' }),
    );
    render(<ExportView projectName="spring-rest-full" projectId="p1" />);

    fireEvent.click(screen.getByRole('button', { name: 'Vista previa: CSV' }));

    const panel = await screen.findByTestId('export-preview');
    // blob.text() resolves async; wait until the first page renders.
    await waitFor(() => expect(panel.textContent).toContain('row-0'));
    expect(panel.textContent).not.toContain('row-100');
    expect(screen.getByText('Página 1 de 3')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Página siguiente' }));
    expect(panel.textContent).toContain('row-60');
    expect(screen.getByText('Página 2 de 3')).toBeInTheDocument();
  });
});
