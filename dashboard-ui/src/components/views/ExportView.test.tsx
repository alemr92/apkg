import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ExportView } from './ExportView';

const apiMock = vi.hoisted(() => ({
  exportPDF: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

describe('ExportView', () => {
  beforeEach(() => {
    apiMock.exportPDF.mockReset().mockResolvedValue(new Blob(['pdf'], { type: 'application/pdf' }));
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

    fireEvent.click(screen.getByText('Auditoría PDF').closest('button')!);

    await waitFor(() => expect(apiMock.exportPDF).toHaveBeenCalledWith('p1', 'audit'));
  });
});
