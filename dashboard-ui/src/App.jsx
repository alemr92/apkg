import React, { useEffect, useMemo, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { mockModel } from './data/mockModel';
import { apkgModel } from './generated/apkg-model';
import { loadAnalysisModel, normalizeAnalysisModel } from './lib/analysis';
import { useDashboardStore } from './state/dashboardStore';
import { Layout } from './components/Layout';
import { DashboardHome } from './components/DashboardHome';
import { DashboardSections } from './components/DashboardSections';
import { ChartsSection } from './components/ChartsSection';
import { MethodDetailModal } from './components/MethodDetailModal';

const queryClient = new QueryClient();

function DashboardShell() {
  const theme = useDashboardStore((state) => state.theme);
  const activeSection = useDashboardStore((state) => state.activeSection);
  const selectedMethod = useDashboardStore((state) => state.selectedMethod);
  const setSelectedMethod = useDashboardStore((state) => state.setSelectedMethod);
  const [model, setModel] = useState(normalizeAnalysisModel(mockModel));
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

  const sectionIds = useMemo(() => ['home', 'controllers', 'services', 'repositories', 'dtos'], []);

  return (
    <Layout model={model} loading={loading} error={error} sectionIds={sectionIds} theme={theme}>
      <DashboardHome model={model} />
      <ChartsSection model={model} />
      <DashboardSections model={model} />
      {selectedMethod ? <MethodDetailModal method={selectedMethod} onClose={() => setSelectedMethod(null)} /> : null}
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
