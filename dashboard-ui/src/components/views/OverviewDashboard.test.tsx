import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { OverviewDashboard } from './OverviewDashboard';

vi.mock('@/hooks', () => ({
  useTimeline: () => ({ timeline: [], isLoading: false, error: null }),
}));

vi.mock('../widgets/KPICardsSection.tsx', () => ({
  KPICardsSection: () => <div data-testid="kpi-section" />,
}));
vi.mock('../charts/TopologyCard.tsx', () => ({
  TopologyCard: () => <div data-testid="topology-card" />,
}));
vi.mock('../widgets/RiskAlertFeed.tsx', () => ({
  RiskAlertFeed: () => <div data-testid="risk-feed" />,
}));
vi.mock('../charts/AssetsDonut.tsx', () => ({
  AssetsDonut: () => <div data-testid="assets-donut" />,
}));
vi.mock('../charts/TrendsChart.tsx', () => ({
  TrendsChart: () => <div data-testid="trends-chart" />,
}));
vi.mock('../charts/ComplianceBars.tsx', () => ({
  ComplianceBars: () => <div data-testid="compliance-bars" />,
}));
vi.mock('../charts/HealthGauge.tsx', () => ({
  HealthGauge: () => <div data-testid="health-gauge" />,
}));
vi.mock('../widgets/QuickInsights.tsx', () => ({
  QuickInsights: () => <div data-testid="quick-insights" />,
}));
vi.mock('../charts/AnalysisTimeline.tsx', () => ({
  AnalysisTimeline: () => <div data-testid="analysis-timeline" />,
}));
vi.mock('../panels/ExportReportPanel.tsx', () => ({
  ExportReportPanel: () => <div data-testid="export-panel" />,
}));

const model = {
  metadata: {
    project_name: 'spring-rest-full',
    generated_at: '2026-01-15T10:00:00Z',
    detection: { language: { name: 'Java' } },
  },
  git: { current_branch: 'main' },
  universal: { classes: [{}, {}] },
  endpoints: [{}],
  entities: { services: [{}, {}, {}] },
  architecture_analysis: { score: { overall: 82 } },
} as any;

const summary = { projectName: 'spring-rest-full' } as any;

function renderView() {
  return render(
    <MemoryRouter>
      <OverviewDashboard model={model} summary={summary} />
    </MemoryRouter>,
  );
}

describe('OverviewDashboard', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the localized hero, metadata and score in Spanish', () => {
    renderView();

    expect(screen.getByRole('heading', { name: 'spring-rest-full' })).toBeInTheDocument();
    expect(screen.getByText('Panorama del proyecto')).toBeInTheDocument();
    expect(screen.getByText('Puntuación global')).toBeInTheDocument();
    expect(screen.getByText('82')).toBeInTheDocument();
    expect(screen.getByText('Lenguaje')).toBeInTheDocument();
    expect(screen.getByText('Java')).toBeInTheDocument();
    expect(screen.getByText('Rama')).toBeInTheDocument();
    expect(screen.getByText('Analizado')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ver informes/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Revisar riesgos/i })).toBeInTheDocument();
    expect(screen.getByText('Mapa del sistema')).toBeInTheDocument();
  });

  it('switches the hero and section copy when the locale changes', () => {
    useDashboardStore.setState({ locale: 'en' });
    renderView();

    expect(screen.getByText('Project panorama')).toBeInTheDocument();
    expect(screen.getByText('Overall score')).toBeInTheDocument();
    expect(screen.getByText('Language')).toBeInTheDocument();
    expect(screen.getByText('Branch')).toBeInTheDocument();
    expect(screen.getByText('Analyzed')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /View reports/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Review risks/i })).toBeInTheDocument();
    expect(screen.getByText('System map')).toBeInTheDocument();
  });

  it('shows the semgrep notice only when the analyzer is unavailable', () => {
    const { rerender } = renderView();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();

    rerender(
      <MemoryRouter>
        <OverviewDashboard
          model={{ ...model, semgrep_status: { available: false } }}
          summary={summary}
        />
      </MemoryRouter>,
    );

    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/Semgrep no disponible/i)).toBeInTheDocument();
  });

  it('renders every dashboard block exactly once', () => {
    renderView();

    for (const id of [
      'kpi-section',
      'topology-card',
      'risk-feed',
      'assets-donut',
      'trends-chart',
      'compliance-bars',
      'health-gauge',
      'quick-insights',
      'analysis-timeline',
      'export-panel',
    ]) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
  });
});
