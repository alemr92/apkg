import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StatusPill } from './index';

describe('StatusPill semantics (DS-12)', () => {
  it('renders an aria-hidden semantic icon alongside text for each tone', () => {
    const { container } = render(
      <div>
        <StatusPill tone="emerald">Passing</StatusPill>
        <StatusPill tone="gold">Warning</StatusPill>
        <StatusPill tone="coral">Failing</StatusPill>
      </div>
    );

    expect(screen.getByText('Passing')).toHaveAttribute('data-tone', 'emerald');
    expect(screen.getByText('Warning')).toHaveAttribute('data-tone', 'gold');
    expect(screen.getByText('Failing')).toHaveAttribute('data-tone', 'coral');

    const icons = container.querySelectorAll('svg[aria-hidden="true"]');
    expect(icons.length).toBe(3);
  });
});
