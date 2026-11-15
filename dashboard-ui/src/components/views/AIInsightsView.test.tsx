import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { AIInsightsView } from './AIInsightsView';

const apiMock = vi.hoisted(() => ({
  chatAssistant: vi.fn(),
  startAnalysis: vi.fn(),
  refactorProject: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

const model = {
  project_name: 'Demo',
  analysis_report: {
    recommendations: [
      {
        id: 'REC-001',
        title: 'Reduce coupling',
        description: '4 classes are highly coupled.',
        category: 'coupling',
        priority: 'medium',
        effort: 'high',
        impact: 'very_high',
        roi_score: 0.4,
        rationale: 'Coupled components must change together.',
        metrics_before: { highly_coupled_count: 4, average_cbo: 2.69 },
        metrics_after_expected: { highly_coupled_count: 0, average_cbo: 6 },
        action_steps: [
          {
            step_number: 1,
            description: 'Introduce interfaces to invert dependencies',
            expected_outcome: 'Dependencies point to abstractions',
          },
        ],
        affected_entities: ['OrderService'],
      },
    ],
  },
  architecture_analysis: {
    insights: {
      all: [
        {
          id: 'insight-1',
          type: 'security',
          title: 'Score: 42',
          description: 'Hardcoded credentials found.',
          priority: 'high',
          confidence: 0.9,
          recommendation: 'Move secrets to environment variables.',
          evidence: { findings: 2 },
        },
      ],
    },
  },
} as never;

function renderView() {
  return render(
    <MemoryRouter initialEntries={['/project/project-1/snapshot/latest/ai-insights']}>
      <Routes>
        <Route
          path="/project/:projectId/snapshot/:latest/*"
          element={<AIInsightsView model={model} />}
        />
      </Routes>
    </MemoryRouter>,
  );
}

describe('AIInsightsView', () => {
  beforeEach(() => {
    apiMock.chatAssistant.mockReset().mockResolvedValue({ answer: 'Respuesta del asistente' });
    apiMock.startAnalysis.mockReset().mockResolvedValue({ task_id: 'task-1' });
    apiMock.refactorProject.mockReset();
    sessionStorage.clear();
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders real effort, impact and evidence from the analysis report', () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Recomendaciones del análisis' })).toBeInTheDocument();
    expect(screen.getByText('2 recomendaciones · Demo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Seguridad' })).toBeInTheDocument();
    expect(screen.getByText('Puntuación: 42')).toBeInTheDocument();
    expect(screen.getByText('Prioridad: Media')).toBeInTheDocument();
    expect(screen.getByText('Impacto: Muy alto')).toBeInTheDocument();
    expect(screen.getByText('Alto')).toBeInTheDocument();
    expect(screen.getByText('ROI: 0,4')).toBeInTheDocument();
    expect(screen.getByText('Clases altamente acopladas')).toBeInTheDocument();
    expect(screen.getByText('Antes: 4')).toBeInTheDocument();
    expect(screen.getByText('Esperado: 0')).toBeInTheDocument();
    expect(screen.getByText('Requisitos para anotar código')).toBeInTheDocument();
  });

  it('does not invent effort or impact for insights without an estimate', () => {
    renderView();

    expect(screen.getByText('Prioridad: Alta')).toBeInTheDocument();
    expect(screen.queryByText('Impacto: Alto')).not.toBeInTheDocument();
  });

  it('expands the rationale, action steps and evidence', () => {
    renderView();

    fireEvent.click(screen.getAllByRole('button', { name: '¿Por qué?' })[0]);
    expect(screen.getByText('Coupled components must change together.')).toBeInTheDocument();
    expect(screen.getByText('Pasos recomendados')).toBeInTheDocument();
    expect(
      screen.getByText('Introduce interfaces to invert dependencies'),
    ).toBeInTheDocument();
    expect(
      screen.getByText('Resultado esperado: Dependencies point to abstractions'),
    ).toBeInTheDocument();
    expect(screen.getByText('Entidades afectadas: OrderService')).toBeInTheDocument();

    fireEvent.click(screen.getAllByRole('button', { name: '¿Por qué?' })[1]);
    expect(screen.getByText('Move secrets to environment variables.')).toBeInTheDocument();
    expect(screen.getByText('Evidencia del modelo')).toBeInTheDocument();
    expect(screen.getByText('Confianza: 90%')).toBeInTheDocument();
    expect(screen.getByText('Findings: 2')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Rendimiento' }));
    expect(screen.getByText('Sin recomendaciones')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Todas' }));
    expect(screen.getByText('Puntuación: 42')).toBeInTheDocument();
  });

  it('switches the whole view to English', () => {
    useDashboardStore.setState({ locale: 'en' });

    renderView();

    expect(screen.getByRole('heading', { name: 'Analysis recommendations' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Security' })).toBeInTheDocument();
    expect(screen.getByText('Impact: Very high')).toBeInTheDocument();
    expect(screen.getByText('Priority: Medium')).toBeInTheDocument();
    expect(screen.getByText('High')).toBeInTheDocument();
    expect(screen.getByText('Requirements to annotate source')).toBeInTheDocument();
    expect(screen.queryByText('Requisitos para anotar código')).not.toBeInTheDocument();
  });

  it('sends a chat message to the assistant', async () => {
    renderView();

    fireEvent.change(screen.getByLabelText('Preguntar al asistente sobre la arquitectura'), {
      target: { value: '¿Hay ciclos?' },
    });
    fireEvent.click(screen.getByLabelText('Enviar mensaje'));

    expect(await screen.findByText('¿Hay ciclos?')).toBeInTheDocument();
    await waitFor(() => expect(apiMock.chatAssistant).toHaveBeenCalledWith('project-1', '¿Hay ciclos?'));
    expect(await screen.findByText('Respuesta del asistente')).toBeInTheDocument();
  });
});
