import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { ChartCard } from './ChartCard';

describe('ChartCard wrapper (DS-08)', () => {
  it('renders loading, empty, and interactive legend states with accessible region', () => {
    const { rerender } = render(
      <ChartCard title="Score History" loading>
        <div>Chart</div>
      </ChartCard>
    );
    expect(screen.getByRole('region', { name: 'Score History' })).toBeInTheDocument();
    expect(screen.getByTestId('loading-state')).toBeInTheDocument();

    rerender(
      <ChartCard title="Score History" empty emptyTitle="No snapshots yet">
        <div>Chart</div>
      </ChartCard>
    );
    expect(screen.getByText('No snapshots yet')).toBeInTheDocument();

    const onLegendClick = vi.fn();
    rerender(
      <ChartCard
        title="Score History"
        summary="2 points recorded"
        legend={[
          { key: 'critical', label: 'Critical', color: 'var(--coral)', value: 3, active: true, onClick: onLegendClick },
        ]}
      >
        <div>Chart Body</div>
      </ChartCard>
    );
    expect(screen.getByText('2 points recorded')).toBeInTheDocument();
    const btn = screen.getByRole('button', { name: /Critical/i });
    expect(btn).toHaveAttribute('aria-pressed', 'true');
    fireEvent.click(btn);
    expect(onLegendClick).toHaveBeenCalledTimes(1);
  });
});
