import { fireEvent, render, screen } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { ProjectsPage } from './ProjectsPage';

const { getProjects, analyzeProjectsBulk, importProjectFromUrl, getWorkspaces } = vi.hoisted(() => ({
  getProjects: vi.fn(),
  analyzeProjectsBulk: vi.fn(),
  importProjectFromUrl: vi.fn(),
  getWorkspaces: vi.fn(),
}));

vi.mock('@/lib/api', () => ({
  api: {
    getProjects: (...args: unknown[]) => getProjects(...args),
    analyzeProjectsBulk: (...args: unknown[]) => analyzeProjectsBulk(...args),
    importProjectFromUrl: (...args: unknown[]) => importProjectFromUrl(...args),
    getWorkspaces: (...args: unknown[]) => getWorkspaces(...args),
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
        <ProjectsPage />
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

describe('ProjectsPage', () => {
  beforeEach(() => {
    sessionStorage.clear();
    getProjects.mockReset();
    analyzeProjectsBulk.mockReset();
    importProjectFromUrl.mockReset();
    getWorkspaces.mockReset();
    getProjects.mockResolvedValue(projects);
    analyzeProjectsBulk.mockResolvedValue({ results: [] });
    importProjectFromUrl.mockResolvedValue(projects[0]);
    getWorkspaces.mockResolvedValue([]);
    useDashboardStore.setState({ activeWorkspaceId: null });
    useDashboardStore.setState({ locale: 'es' });
  });

  it('localizes the header, counts and cards in Spanish', async () => {
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Proyectos' })).toBeInTheDocument();
    expect(await screen.findByText('2 proyectos importados')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Buscar proyectos...')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Importar' })).toBeInTheDocument();
    expect(await screen.findByText('spring-rest-full')).toBeInTheDocument();
    expect(screen.getAllByText('Salud')).toHaveLength(2);
    expect(screen.getAllByText('Riesgos')).toHaveLength(2);
    // UX27-02: the card shows classes_count labeled honestly as "Clases"
    // (the previous selector card mislabeled it "Servicios").
    expect(screen.getAllByText('Clases')).toHaveLength(2);
    // The missing-language fallback lives in a split footer text
    // ("Desconocido · Sin análisis"), so assert on the composed text.
    expect(document.body.textContent).toContain('Desconocido');
  });

  it('renders the same page in English', async () => {
    useDashboardStore.setState({ locale: 'en' });
    renderPage();

    expect(await screen.findByRole('heading', { name: 'Projects' })).toBeInTheDocument();
    expect(await screen.findByText('2 projects imported')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Search projects...')).toBeInTheDocument();
    expect(screen.getAllByText('Health')).toHaveLength(2);
    expect(screen.getAllByText('Open', { selector: 'span' })).toHaveLength(2);
  });

  it('bulk-analyzes the selected projects through the real endpoint client', async () => {
    renderPage();

    const checkbox = await screen.findByRole('checkbox', { name: 'Seleccionar: spring-rest-full' });
    fireEvent.click(checkbox);
    expect(screen.getByText('1 seleccionados')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Analizar seleccionados' }));
    expect(analyzeProjectsBulk).toHaveBeenCalledWith(['project-1']);
  });

  it('imports a project from a URL through the dialog', async () => {
    renderPage();

    fireEvent.click(await screen.findByRole('button', { name: 'Importar desde URL' }));
    fireEvent.change(screen.getByLabelText('URL del repositorio (HTTPS)'), {
      target: { value: 'https://github.com/acme/demo.git' },
    });
    fireEvent.click(screen.getAllByRole('button', { name: 'Importar desde URL' }).at(-1)!);

    expect(importProjectFromUrl).toHaveBeenCalledWith({
      url: 'https://github.com/acme/demo.git',
      name: undefined,
    });
  });

  it('shows the active workspace from the registry and remembers its locale', async () => {
    getWorkspaces.mockResolvedValue([
      { id: 'ws-1', name: 'Estudio', path: '/home/ws-1', created_at: '2026-01-01', active: true },
    ]);
    renderPage();

    expect(await screen.findByText('Espacio activo: Estudio')).toBeInTheDocument();
    expect(useDashboardStore.getState().activeWorkspaceId).toBe('ws-1');
  });

  it('hides the workspace label when the registry is unavailable', async () => {
    getWorkspaces.mockRejectedValue(new Error('offline'));
    renderPage();

    expect(await screen.findByText('spring-rest-full')).toBeInTheDocument();
    expect(screen.queryByText(/Espacio activo/)).not.toBeInTheDocument();
  });

  it('shows an honest empty state when there are no projects', async () => {
    getProjects.mockResolvedValue([]);
    renderPage();

    expect(await screen.findByText('Todavía no hay proyectos')).toBeInTheDocument();
    expect(
      screen.getByText('Analiza un repositorio para ver su arquitectura aquí.'),
    ).toBeInTheDocument();
    expect(screen.getByText('Sin proyectos importados')).toBeInTheDocument();
  });
});
