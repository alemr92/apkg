import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ComplianceBars } from './ComplianceBars';
import { AssetsDonut } from './AssetsDonut';
import { TrendsChart } from './TrendsChart';
import { HealthGauge } from './HealthGauge';

describe('Chart accessible names and textual summaries (A11Y-04)', () => {
  it('ComplianceBars exposes a named region and dimension summary', () => {
    render(
      <ComplianceBars
        model={{
          architecture_analysis: {
            score: {
              dimensions: {
                complexity: 80,
                coupling: 70,
                maintainability: 90,
                cohesion: 60,
                layering: 85,
              },
            },
          },
        } as any}
      />
    );
    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-label');
    expect(region.textContent).toContain('80');
  });

  it('AssetsDonut exposes a named region and entity counts', () => {
    render(
      <AssetsDonut
        model={{
          entities: {
            controllers: [{}, {}, {}],
            services: [{}, {}, {}, {}, {}],
            repositories: [{}, {}],
            dtos: [{}, {}, {}, {}],
          },
        } as any}
      />
    );
    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-label');
    expect(region.textContent).toContain('14');
  });

  it('TrendsChart exposes a named region and point summary', () => {
    render(
      <TrendsChart
        timeline={[
          { analyzed_at: '2026-12-01T10:00:00Z', complexity_score: 75, coupling_score: 80, smells_count: 4 },
          { analyzed_at: '2026-12-02T10:00:00Z', complexity_score: 78, coupling_score: 83, smells_count: 2 },
        ] as any}
      />
    );
    const region = screen.getByRole('region');
    expect(region).toHaveAttribute('aria-label');
    expect(region.textContent).toContain('75/80/4');
  });

  it('HealthGauge exposes role="img" and descriptive aria-label', () => {
    render(<HealthGauge model={{ architecture_analysis: { score: { overall: 84, grade: 'B' } } } as any} />);
    const img = screen.getByRole('img');
    expect(img).toHaveAttribute('aria-label');
  });
});
