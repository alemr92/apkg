import { fireEvent, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ReportsView } from './ReportsView';

const apiMock = vi.hoisted(() => ({
  exportPDF: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/project/p1']}>
      <Routes>
        <Route path="/project/:projectId" element={<ReportsView model={{ project_name: 'spring-rest-full' } as any} />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('ReportsView', () => {
  beforeEach(() => {
    localStorage.clear();
    apiMock.exportPDF.mockReset();
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the report history shell in Spanish', () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Informes' })).toBeInTheDocument();
    expect(screen.getByText('0 informes guardados')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Nuevo informe/ })).toBeInTheDocument();
    expect(screen.getByText('Sin informes generados')).toBeInTheDocument();
  });

  it('switches the history and modal to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    renderView();

    expect(screen.getByRole('heading', { name: 'Reports' })).toBeInTheDocument();
    expect(screen.getByText('0 saved reports')).toBeInTheDocument();
    expect(screen.getByText('No generated reports')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /New report/ }));

    expect(screen.getByRole('heading', { name: 'Generate report' })).toBeInTheDocument();
    expect(screen.getAllByText('Project summary').length).toBeGreaterThan(0);
    expect(screen.getByText('Onboarding')).toBeInTheDocument();
    expect(screen.getByText('Architecture')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Generate and download' })).toBeInTheDocument();
  });
});
