import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { OnboardingGuide } from './OnboardingGuide';

describe('OnboardingGuide (UX-01)', () => {
  it('guides first-run user from adding project to analyzing and opening snapshot', () => {
    const onAdd = vi.fn();
    render(
      <OnboardingGuide
        hasProject={false}
        hasSnapshot={false}
        onAddProject={onAdd}
      />
    );

    const guide = screen.getByTestId('onboarding-guide');
    expect(guide).toBeInTheDocument();

    const buttons = screen.getAllByRole('button');
    expect(buttons[0]).toBeEnabled();
    expect(buttons[1]).toBeDisabled();
    expect(buttons[2]).toBeDisabled();

    fireEvent.click(buttons[0]);
    expect(onAdd).toHaveBeenCalledTimes(1);
  });

  it('enables step 3 once project and snapshot exist', () => {
    const onOpen = vi.fn();
    render(
      <OnboardingGuide
        hasProject={true}
        hasSnapshot={true}
        onAddProject={vi.fn()}
        onRunAnalysis={vi.fn()}
        onOpenSnapshot={onOpen}
      />
    );

    const buttons = screen.getAllByRole('button');
    expect(buttons[2]).toBeEnabled();
    fireEvent.click(buttons[2]);
    expect(onOpen).toHaveBeenCalledTimes(1);
  });
});
