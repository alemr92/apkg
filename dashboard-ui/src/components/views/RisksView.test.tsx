import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { RisksView } from './RisksView';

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

    render(<RisksView model={model} />);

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
});
