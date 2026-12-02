import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { AnalysisTimeline } from './AnalysisTimeline';

describe('AnalysisTimeline view (QA-15)', () => {
  it('renders empty state when no timeline or model score is present', () => {
    const { container } = render(<AnalysisTimeline />);
    expect(container.firstChild).not.toBeNull();
  });

  it('renders snapshot milestones when timeline entries are provided', () => {
    render(
      <AnalysisTimeline
        timeline={[
          { analyzed_at: '2026-12-01T10:00:00Z', score: 78 } as any,
          { analyzed_at: '2026-12-02T10:00:00Z', score: 86 } as any,
        ]}
      />
    );
    expect(screen.getByText('v1')).toBeInTheDocument();
    expect(screen.getByText('v2')).toBeInTheDocument();
    expect(screen.getByText('78')).toBeInTheDocument();
    expect(screen.getByText('86')).toBeInTheDocument();
  });
});
