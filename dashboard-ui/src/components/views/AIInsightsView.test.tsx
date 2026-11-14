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
  architecture_analysis: {
    insights: {
      all: [
        {
          id: 'insight-1',
          type: 'security',
          title: 'Score: 42',
          description: 'Hardcoded credentials found.',
          priority: 'high',
          recommendation: 'Move secrets to environment variables.',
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
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders recommendations from the central dictionary', () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'Recomendaciones del análisis' })).toBeInTheDocument();
    expect(screen.getByText('1 recomendaciones · Demo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Seguridad' })).toBeInTheDocument();
    expect(screen.getByText('Puntuación: 42')).toBeInTheDocument();
    expect(screen.getByText('Impacto: Alto')).toBeInTheDocument();
    expect(screen.getByText('Medio')).toBeInTheDocument();
    expect(screen.getByText('Requisitos para anotar código')).toBeInTheDocument();
  });

  it('expands the reasoning and filters by category', () => {
    renderView();

    fireEvent.click(screen.getByRole('button', { name: '¿Por qué?' }));
    expect(screen.getByText('Move secrets to environment variables.')).toBeInTheDocument();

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
    expect(screen.getByText('Impact: High')).toBeInTheDocument();
    expect(screen.getByText('Medium')).toBeInTheDocument();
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
