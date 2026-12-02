import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { StaticModeBanner } from './StaticModeBanner';

describe('StaticModeBanner (TR-07)', () => {
  it('renders persistent banner when static mode is active', () => {
    render(<StaticModeBanner active={true} />);
    const banner = screen.getByTestId('static-mode-banner');
    expect(banner).toBeInTheDocument();
    expect(banner).toHaveAttribute('role', 'status');
  });

  it('renders nothing when live API mode is active', () => {
    render(<StaticModeBanner active={false} />);
    expect(screen.queryByTestId('static-mode-banner')).not.toBeInTheDocument();
  });
});
