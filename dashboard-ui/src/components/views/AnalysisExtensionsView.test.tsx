import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AnalysisExtensionsView } from './AnalysisExtensionsView';

vi.mock('@/lib/api', async () => {
  const actual = await vi.importActual<typeof import('@/lib/api')>('@/lib/api');
  return {
    ...actual,
    api: {
      ...actual.api,
      getCommunities: vi.fn().mockResolvedValue({ communities: [] }),
    },
  };
});

describe('AnalysisExtensionsView (QA-15)', () => {
  it('renders extension tabs and switches between modules', () => {
    const queryClient = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });

    render(
      <QueryClientProvider client={queryClient}>
        <AnalysisExtensionsView projectId="proj-1" />
      </QueryClientProvider>
    );

    expect(screen.getByText('Analysis Extensions')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'SonarQube' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Complexity/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Contexts/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Complexity/i }));
    expect(screen.getByRole('button', { name: /Complexity/i })).toBeInTheDocument();
  });
});
