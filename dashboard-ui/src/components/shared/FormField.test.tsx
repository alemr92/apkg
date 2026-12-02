import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FormField } from './FormField';

describe('FormField (DS-06)', () => {
  it('wires label, hint, and error via aria-describedby and aria-invalid', () => {
    render(
      <FormField
        id="repo-path"
        label="Repository path"
        hint="Absolute local folder"
        error="Path does not exist"
        required
      >
        <input type="text" />
      </FormField>
    );

    const input = screen.getByLabelText(/Repository path/i);
    expect(input).toHaveAttribute('id', 'repo-path');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-required', 'true');
    expect(input).toHaveAttribute('aria-describedby', 'repo-path-hint repo-path-error');

    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Path does not exist');
  });

  it('omits aria-invalid when there is no error', () => {
    render(
      <FormField id="project-name" label="Project name" hint="Display name">
        <input type="text" />
      </FormField>
    );

    const input = screen.getByLabelText('Project name');
    expect(input).not.toHaveAttribute('aria-invalid');
    expect(input).toHaveAttribute('aria-describedby', 'project-name-hint');
  });
});
