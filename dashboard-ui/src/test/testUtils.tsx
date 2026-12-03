import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { render, type RenderOptions } from '@testing-library/react';
import { MotionConfig } from 'framer-motion';
import { MemoryRouter } from 'react-router-dom';
export interface AnalysisModel {
  metadata?: Record<string, unknown>;
  architecture_analysis?: Record<string, unknown>;
  smell_analysis?: Record<string, unknown>;
  entities?: Record<string, unknown>;
  relations?: Record<string, unknown>;
  [key: string]: unknown;
}

export function renderWithProviders(
  ui: React.ReactElement,
  {
    route = '/',
    ...options
  }: RenderOptions & { route?: string } = {},
) {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  function Wrapper({ children }: { children: React.ReactNode }) {
    return (
      <QueryClientProvider client={queryClient}>
        <MotionConfig reducedMotion="user">
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </MotionConfig>
      </QueryClientProvider>
    );
  }

  return {
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...options }),
  };
}

export function buildTestModel(overrides: Partial<AnalysisModel> = {}): AnalysisModel {
  return {
    metadata: {
      project_name: 'TestApp',
      project_path: '/tmp/test-app',
      analyzed_at: '2026-12-03T08:00:00Z',
      languages: ['java'],
      total_files: 3,
      ...(overrides.metadata ?? {}),
    },
    entities: {
      controllers: [],
      services: [],
      repositories: [],
      dtos: [],
      classes: [],
      ...(overrides.entities ?? {}),
    },
    architecture_analysis: {
      score: {
        overall: 85,
        grade: 'B',
        dimensions: {
          complexity: 84,
          coupling: 86,
          maintainability: 85,
          cohesion: 85,
        },
      },
      cycles: [],
      hotspots: [],
      ...(overrides.architecture_analysis ?? {}),
    },
    smell_analysis: {
      smells: [],
      ...(overrides.smell_analysis ?? {}),
    },
    ...overrides,
  } as AnalysisModel;
}
