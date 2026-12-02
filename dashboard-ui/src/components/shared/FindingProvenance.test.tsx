import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { FindingProvenance } from './FindingProvenance';

describe('FindingProvenance (TR-08)', () => {
  it('displays analyzer, version, rule, file, and line span', () => {
    render(
      <FindingProvenance
        analyzer="solid_detector"
        version="2.6.0"
        rule="apkg:srp"
        file="src/UserService.java"
        startLine={12}
        endLine={48}
        defaultOpen
      />
    );

    expect(screen.getByText('solid_detector')).toBeInTheDocument();
    expect(screen.getByText('2.6.0')).toBeInTheDocument();
    expect(screen.getByText('apkg:srp')).toBeInTheDocument();
    expect(screen.getByText('src/UserService.java')).toBeInTheDocument();
    expect(screen.getByText('12–48')).toBeInTheDocument();
  });

  it('shows honest Unknown state when provenance fields are missing', () => {
    render(<FindingProvenance defaultOpen />);
    expect(screen.getAllByText(/Unknown|Desconocido/i).length).toBe(5);
  });
});
