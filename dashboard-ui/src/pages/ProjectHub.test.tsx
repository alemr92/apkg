import { render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ProjectHub } from './ProjectHub';

const { getProjects } = vi.hoisted(() => ({ getProjects: vi.fn() }));

vi.mock('@/lib/api', () => ({
  api: {
    getProjects: (...args: unknown[]) => getProjects(...args),
    deleteProject: vi.fn(),
    createProject: vi.fn(),
  },
}));

vi.mock('@/components/layout/WorkspaceLayout', () => ({
  WorkspaceLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

function renderHub() {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return render(
    <QueryClientProvider client={client}>
      <MemoryRouter>
        <ProjectHub />
      </MemoryRouter>
    </QueryClientProvider>,
  );
}

const projects = [
  {
    id: 'project-1',
    name: 'spring-rest-full',
    path: '/repos/spring-rest-full',
    language: 'Java',
    has_model: true,
    score: 43,
    smells_count: 9,
    classes_count: 37,
  },
  {
    id: 'project-2',
    name: 'spring-basic-audit',
    path: '/repos/spring-basic-audit',
    language: null,
    has_model: false,
  },
];

describe('ProjectHub', () => {
  beforeEach(() => {
    sessionStorage.clear();
    getProjects.mockReset();
    getProjects.mockResolvedValue(projects);
    useDashboardStore.setState({ locale: 'es' });
  });

  it('localizes the hero, status panel and project cards in Spanish', async () => {
    renderHub();

    expect(await screen.findByRole('heading', { name: /Comprende el sistema/ })).toBeInTheDocument();
    expect(screen.getAllByText('Estado del workspace')).toHaveLength(1);
    expect(screen.getAllByText('Proyectos').length).toBeGreaterThanOrEqual(2);
    expect(await screen.findByText('spring-rest-full')).toBeInTheDocument();
    expect(screen.getAllByText('Salud').length).toBeGreaterThanOrEqual(2);
    expect(document.body.textContent).toContain('Lenguaje no detectado');
    expect(screen.getByText('Cada proyecto conserva su último análisis. Abre uno para explorar arquitectura, calidad y documentación.')).toBeInTheDocument();
  });

  it('renders the same hub in English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderHub();

    expect(await screen.findByRole('heading', { name: /Understand the system/ })).toBeInTheDocument();
    expect(screen.getByText('Workspace status')).toBeInTheDocument();
    expect(await screen.findByText('spring-rest-full')).toBeInTheDocument();
    expect(document.body.textContent).toContain('Language not detected');
    expect(screen.getByText('Your projects')).toBeInTheDocument();
  });

  it('shows an honest empty state when there are no projects', async () => {
    getProjects.mockResolvedValue([]);
    renderHub();

    expect(await screen.findByText('Todavía no hay proyectos')).toBeInTheDocument();
    expect(
      screen.getByText('Registra una ruta local accesible por el servidor para ejecutar el primer análisis.'),
    ).toBeInTheDocument();
    expect(screen.getAllByText('Sin datos').length).toBeGreaterThanOrEqual(1);
  });
});
