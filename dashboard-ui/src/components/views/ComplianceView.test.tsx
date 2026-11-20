import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ComplianceView } from './ComplianceView';

const model = {
  universal: { classes: [{}, {}] },
  endpoints: [{}],
  architecture_analysis: {
    score: { dimensions: { maintainability: 82, cohesion: 58 } },
    graph: { num_nodes: 4, num_edges: 3, num_cycles: 0 },
  },
  smell_analysis: { smells: [{ severity: 'critical' }, { severity: 'low' }] },
} as any;

function renderView() {
  return render(
    <MemoryRouter>
      <ComplianceView model={model} />
    </MemoryRouter>,
  );
}

describe('ComplianceView', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders readiness, dimensions and indicators in Spanish', () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Salud y preparación técnica' })).toBeInTheDocument();
    expect(screen.getByText('Preparación global: 70/100')).toBeInTheDocument();
    expect(screen.getByText('Base sólida')).toBeInTheDocument();
    expect(screen.getByText('Alcance de esta vista')).toBeInTheDocument();
    expect(screen.getByText('Mantenibilidad')).toBeInTheDocument();
    expect(screen.getAllByText('Cohesión').length).toBeGreaterThanOrEqual(1);
    expect(screen.getByText('Brechas prioritarias')).toBeInTheDocument();
    expect(screen.getByText('Clases analizadas')).toBeInTheDocument();
    expect(screen.getByText('Exportar resumen del proyecto')).toBeInTheDocument();
  });

  it('switches the copy to English', () => {
    useDashboardStore.setState({ locale: 'en' });
    renderView();

    expect(screen.getByRole('heading', { name: 'Health and technical readiness' })).toBeInTheDocument();
    expect(screen.getByText('Global readiness: 70/100')).toBeInTheDocument();
    expect(screen.getByText('Solid base')).toBeInTheDocument();
    expect(screen.getByText('Scope of this view')).toBeInTheDocument();
    expect(screen.getByText('Maintainability')).toBeInTheDocument();
    expect(screen.getByText('Priority gaps')).toBeInTheDocument();
    expect(screen.getByText('Classes analyzed')).toBeInTheDocument();
    expect(screen.getByText('Export project summary')).toBeInTheDocument();
  });
});
