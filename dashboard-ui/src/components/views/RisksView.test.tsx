import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { RisksView } from './RisksView';

vi.mock('@/lib/api', () => ({
  api: {
    getIntegrations: vi.fn(async () => ({ integrations: [] })),
  },
}));

function renderRisks(model: unknown) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(
    <QueryClientProvider client={client}>
      <RisksView model={model as never} />
    </QueryClientProvider>,
  );
}

describe('RisksView chart drill-down cross-filtering (UX-15)', () => {
  it('filters the risk list when clicking a severity legend button and toggles back', () => {
    const model = {
      smell_analysis: {
        smells: [
          { type: 'god_class', severity: 'critical', entity: 'OrderController', description: 'Too large' },
          { type: 'long_method', severity: 'low', entity: 'HelperUtil', description: 'Minor' },
        ],
      },
    } as any;

    renderRisks(model);

    expect(screen.getByText('OrderController')).toBeInTheDocument();
    expect(screen.getByText('HelperUtil')).toBeInTheDocument();

    const criticalBtn = screen.getByRole('button', { name: /^Crítico 1$|^Critical 1$/i });
    fireEvent.click(criticalBtn);

    expect(criticalBtn).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('OrderController')).toBeInTheDocument();
    expect(screen.queryByText('HelperUtil')).not.toBeInTheDocument();

    // Reversible click resets filter
    fireEvent.click(criticalBtn);
    expect(criticalBtn).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('HelperUtil')).toBeInTheDocument();
  });

  it('renders duplication and dead-code signals from the analysis model', () => {
    const model = {
      smell_analysis: { smells: [] },
      duplication_analysis: {
        duplication_pct: 4.25,
        blocks: [
          { file_a: 'src/A.java', start_line_a: 4, file_b: 'src/B.java', start_line_b: 9, line_count: 6 },
        ],
      },
      dead_code_analysis: {
        count: 1,
        findings: [
          { symbol: 'LegacyHelper', file: 'src/LegacyHelper.java', line: 7, confidence: 'medium' },
        ],
      },
    } as any;

    renderRisks(model);

    const signals = screen.getByTestId('quality-signals');
    // Default locale in tests is en; accept either rendered copy (i18n).
    expect(signals.textContent).toMatch(/Duplicación de código|Code duplication/);
    expect(signals).toHaveTextContent('4.25%');
    expect(signals).toHaveTextContent('src/A.java:4');
    expect(signals.textContent).toMatch(/Código muerto|Dead code/);
    expect(signals).toHaveTextContent('LegacyHelper');
  });
});
