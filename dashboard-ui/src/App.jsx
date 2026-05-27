import React, { useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { mockModel } from './data/mockModel';
import { apkgModel } from './generated/apkg-model';
import { apkgSummary } from './generated/apkg-summary';
import { apkgComparison } from './generated/apkg-comparison';
import { loadAnalysisModel, normalizeAnalysisModel } from './lib/analysis';
import { normalizeSummary } from './lib/summary';
import { useDashboardStore } from './state/dashboardStore';
import { Layout } from './components/Layout';
import { DashboardHome } from './components/DashboardHome';
import { DashboardSections } from './components/DashboardSections';
import { ChartsSection } from './components/ChartsSection';
import { ArchitectureSection } from './components/ArchitectureSection';
import { ComparisonSection } from './components/ComparisonSection';
import { RisksPanel } from './components/RisksPanel';
import { ArchitectureScorePanel } from './components/ArchitectureScorePanel';
import { MethodDetailModal } from './components/MethodDetailModal';
import { EntityDetailModal } from './components/EntityDetailModal';

const queryClient = new QueryClient();

function DashboardShell() {
  const theme = useDashboardStore((state) => state.theme);
  const activeSection = useDashboardStore((state) => state.activeSection);
  const selectedMethod = useDashboardStore((state) => state.selectedMethod);
  const setSelectedMethod = useDashboardStore((state) => state.setSelectedMethod);
  const selectedComponent = useDashboardStore((state) => state.selectedComponent);
  const setSelectedComponent = useDashboardStore((state) => state.setSelectedComponent);
  const [model, setModel] = useState(normalizeAnalysisModel(mockModel));
  const summary = useMemo(() => normalizeSummary(apkgSummary), []);
  const comparison = useMemo(() => apkgComparison, []);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    loadAnalysisModel({ inlineModel: apkgModel, fallbackModel: mockModel, signal: controller.signal })
      .then((nextModel) => setModel(normalizeAnalysisModel(nextModel)))
      .catch((loadError) => setError(loadError instanceof Error ? loadError.message : String(loadError)))
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    if (typeof document === 'undefined') {
      return;
    }
    const target = document.getElementById(activeSection);
    if (!target) {
      return;
    }
    window.requestAnimationFrame(() => {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }, [activeSection]);

  const sectionIds = useMemo(() => ['home', 'risks', 'score', 'architecture', 'comparison', 'controllers', 'services', 'repositories', 'dtos'], []);

  return (
    <Layout model={model} summary={summary} loading={loading} error={error} sectionIds={sectionIds} theme={theme}>
      <DashboardHome model={model} summary={summary} />
      <RisksPanel model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      <ArchitectureScorePanel model={model} summary={summary} />
      <ChartsSection model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      <ArchitectureSection model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      {comparison && <ComparisonSection comparison={comparison} />}
      <DashboardSections model={model} summary={summary} onOpenEntity={setSelectedComponent} />
      {selectedMethod ? <MethodDetailModal method={selectedMethod} onClose={() => setSelectedMethod(null)} /> : null}
      {selectedComponent ? <EntityDetailModal key={selectedComponent.name} entity={selectedComponent} model={model} summary={summary} onClose={() => setSelectedComponent(null)} /> : null}
    </Layout>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <DashboardShell />
    </QueryClientProvider>
  );
}
