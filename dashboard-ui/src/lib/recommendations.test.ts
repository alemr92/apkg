import { describe, expect, it } from 'vitest';
import { formatMetricKey, normalizeRecommendations } from './recommendations';

describe('normalizeRecommendations', () => {
  it('keeps the explicit effort, impact and evidence of the analysis report', () => {
    const model = {
      analysis_report: {
        recommendations: [
          {
            id: 'REC-002',
            title: 'Improve cohesion',
            description: '32 classes have low cohesion.',
            category: 'cohesion',
            priority: 'medium',
            effort: 'medium',
            impact: 'medium',
            roi_score: 0.36,
            rationale: 'Low cohesion spreads responsibilities.',
            metrics_before: { low_cohesion_count: 32 },
            metrics_after_expected: { low_cohesion_count: 0 },
            action_steps: [
              {
                step_number: 1,
                description: 'Split the class by responsibility',
                expected_outcome: 'One reason to change per class',
              },
            ],
            affected_entities: ['OrderService'],
          },
          {
            id: 'REC-001',
            title: 'Reduce coupling',
            description: '4 classes are highly coupled.',
            category: 'coupling',
            priority: 'medium',
            effort: 'high',
            impact: 'very_high',
            roi_score: 0.4,
            metrics_before: { highly_coupled_count: 4, average_cbo: 2.69 },
            metrics_after_expected: { highly_coupled_count: 0, average_cbo: 6 },
          },
        ],
      },
    };

    const result = normalizeRecommendations(model);

    expect(result).toHaveLength(2);
    expect(result[0]).toMatchObject({
      id: 'REC-001',
      source: 'analysis_report',
      effort: 'high',
      impact: 'very_high',
      roiScore: 0.4,
      category: 'coupling',
    });
    expect(result[0].metrics).toEqual([
      { key: 'highly_coupled_count', before: 4, after: 0 },
      { key: 'average_cbo', before: 2.69, after: 6 },
    ]);
    expect(result[1]).toMatchObject({
      id: 'REC-002',
      effort: 'medium',
      impact: 'medium',
      rationale: 'Low cohesion spreads responsibilities.',
    });
    expect(result[1].actionSteps).toEqual([
      {
        stepNumber: 1,
        description: 'Split the class by responsibility',
        expectedOutcome: 'One reason to change per class',
      },
    ]);
    expect(result[1].affectedEntities).toEqual(['OrderService']);
  });

  it('does not invent effort or impact for insights that lack them', () => {
    const model = {
      architecture_analysis: {
        insights: {
          all: [
            {
              type: 'risk',
              title: 'Strongly coupled components',
              description: '1 component has more than 10 dependencies.',
              priority: 'high',
              confidence: 0.85,
              affected_entities: ['OrderService'],
              evidence: { count: 1 },
            },
          ],
        },
      },
    };

    const [insight] = normalizeRecommendations(model);

    expect(insight.source).toBe('insight');
    expect(insight.effort).toBeNull();
    expect(insight.impact).toBeNull();
    expect(insight.priority).toBe('high');
    expect(insight.confidence).toBe(0.85);
    expect(insight.evidence).toEqual({ count: 1 });
    expect(insight.metrics).toEqual([]);
  });

  it('prefers the structured recommendation when an insight repeats its title', () => {
    const model = {
      analysis_report: {
        recommendations: [
          {
            id: 'REC-001',
            title: 'Reduce coupling',
            category: 'coupling',
            effort: 'high',
            impact: 'very_high',
          },
        ],
      },
      architecture_analysis: {
        insights: [{ title: 'Reduce coupling', priority: 'high' }],
      },
    };

    const result = normalizeRecommendations(model);

    expect(result).toHaveLength(1);
    expect(result[0].source).toBe('analysis_report');
  });

  it('derives recommendations from summary risks as a last resort', () => {
    const model = {
      summary: {
        risks: [
          {
            type: 'security',
            severity: 'critical',
            description: 'Hardcoded credentials',
            recommendation: 'Move secrets to the environment',
            component: 'AuthService',
          },
        ],
      },
    };

    const [risk] = normalizeRecommendations(model);

    expect(risk.source).toBe('insight');
    expect(risk.priority).toBe('critical');
    expect(risk.rationale).toBe('Move secrets to the environment');
    expect(risk.affectedEntities).toEqual(['AuthService']);
  });

  it('formats metric keys for display', () => {
    expect(formatMetricKey('average_cbo')).toBe('Average Cbo');
    expect(formatMetricKey('low_cohesion_count')).toBe('Low Cohesion Count');
    expect(formatMetricKey('')).toBe('');
  });
});
