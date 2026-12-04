import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DataTable2026 } from './DataTable2026';

interface Row {
  id: string;
  name: string;
  score: number;
}

const ROWS: Row[] = [
  { id: '1', name: 'Beta', score: 70 },
  { id: '2', name: 'Alpha', score: 92 },
];

describe('DataTable2026 (DS-07, A11Y-04)', () => {
  it('supports sorting with aria-sort, keyboard row activation, density, column toggle, and row actions', () => {
    const onRowClick = vi.fn();
    const onAction = vi.fn();

    render(
      <DataTable2026
        caption="Projects table"
        showToolbar
        columns={[
          { key: 'name', label: 'Name', sortable: true },
          { key: 'score', label: 'Score', sortable: true },
        ]}
        data={ROWS}
        onRowClick={onRowClick}
        actions={(row) => (
          <button type="button" onClick={() => onAction(row.id)}>
            Inspect {row.name}
          </button>
        )}
      />
    );

    expect(screen.getByText('Projects table')).toBeInTheDocument();

    const nameHeader = screen.getByRole('columnheader', { name: /Name/i });
    expect(nameHeader).toHaveAttribute('aria-sort', 'none');

    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(nameHeader).toHaveAttribute('aria-sort', 'ascending');

    fireEvent.click(screen.getByRole('button', { name: 'Name' }));
    expect(nameHeader).toHaveAttribute('aria-sort', 'descending');

    const firstRow = screen.getByText('Beta').closest('tr')!;
    fireEvent.keyDown(firstRow, { key: 'Enter' });
    expect(onRowClick).toHaveBeenCalledWith(ROWS[0]);

    // Density toggle
    const densityBtn = screen.getByRole('button', { name: /^(Cómoda|Comfortable)$/ });
    fireEvent.click(densityBtn);
    expect(screen.getByRole('button', { name: /^(Compacta|Compact)$/ })).toHaveAttribute('aria-pressed', 'true');

    // Column toggle
    fireEvent.click(screen.getByRole('button', { name: /^(Columnas|Columns)$/ }));
    const scoreCheckbox = screen.getByRole('checkbox', { name: 'Score' });
    fireEvent.click(scoreCheckbox);
    expect(screen.queryByRole('columnheader', { name: /Score/i })).not.toBeInTheDocument();

    // Row action does not trigger row click
    fireEvent.click(screen.getByRole('button', { name: 'Inspect Beta' }));
    expect(onAction).toHaveBeenCalledWith('1');
    expect(onRowClick).toHaveBeenCalledTimes(1);
  });

  it('renders EmptyState when data is empty', () => {
    render(
      <DataTable2026
        columns={[{ key: 'name', label: 'Name' }]}
        data={[]}
        emptyTitle="No rows"
        emptyDescription="Nothing to display"
      />
    );
    expect(screen.getByTestId('empty-state')).toBeInTheDocument();
    expect(screen.getByText('No rows')).toBeInTheDocument();
  });

  it('virtualizes rows when dataset exceeds 200 items (FE-08)', () => {
    const manyRows: Row[] = Array.from({ length: 300 }, (_, i) => ({
      id: `row-${i}`,
      name: `Item ${i}`,
      score: i % 100,
    }));
    const { container } = render(
      <DataTable2026
        columns={[
          { key: 'name', label: 'Name' },
          { key: 'score', label: 'Score' },
        ]}
        data={manyRows}
      />
    );
    const renderedBodyRows = container.querySelectorAll('tbody tr');
    expect(renderedBodyRows.length).toBeLessThan(40);
  });
});
