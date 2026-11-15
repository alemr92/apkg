import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { loadAlertThresholds } from '@/lib/alerts';
import { SettingsPage } from './SettingsPage';

vi.mock('@/components/layout/WorkspaceLayout', () => ({
  WorkspaceLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('SettingsPage', () => {
  beforeEach(() => {
    localStorage.clear();
    useDashboardStore.setState({ locale: 'es', theme: 'light' });
    document.documentElement.classList.remove('dark');
    document.documentElement.classList.add('light');
  });

  it('renders the workspace settings in Spanish', () => {
    render(<SettingsPage />);

    expect(screen.getByRole('heading', { name: 'Ajustes' })).toBeInTheDocument();
    expect(screen.getByText('Gestiona la configuración de tu espacio de trabajo.')).toBeInTheDocument();
    expect(screen.getByText('Espacio de trabajo')).toBeInTheDocument();
    expect(screen.getByText('Inicio de sesión')).toBeInTheDocument();
    expect(screen.getByText('No implementado')).toBeInTheDocument();
    expect(screen.getByText('Español')).toBeInTheDocument();
    expect(screen.getByText('APKG Architecture Platform v2.6.0')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Alertas de umbral' })).toBeInTheDocument();
    expect(screen.getByLabelText('Puntuación mínima')).toHaveValue(70);
    expect(screen.getByLabelText('Hallazgos críticos máximos')).toHaveValue(10);
    expect(screen.getByLabelText('Ciclos máximos')).toHaveValue(0);
  });

  it('renders the workspace settings in English', () => {
    useDashboardStore.setState({ locale: 'en' });

    render(<SettingsPage />);

    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByText('Manage your workspace configuration.')).toBeInTheDocument();
    expect(screen.getByText('Workspace')).toBeInTheDocument();
    expect(screen.getByText('Sign-in')).toBeInTheDocument();
    expect(screen.getByText('Not implemented')).toBeInTheDocument();
    expect(screen.getByText('English')).toBeInTheDocument();
    expect(screen.queryByText('Ajustes')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Threshold alerts' })).toBeInTheDocument();
    expect(screen.getByLabelText('Minimum score')).toHaveValue(70);
  });

  it('persists alert thresholds from the localized inputs', () => {
    render(<SettingsPage />);

    fireEvent.change(screen.getByLabelText('Puntuación mínima'), { target: { value: '85' } });
    fireEvent.change(screen.getByLabelText('Hallazgos críticos máximos'), {
      target: { value: '4' },
    });

    expect(loadAlertThresholds()).toEqual({
      scoreMin: 85,
      criticalMax: 4,
      cyclesMax: 0,
    });
    expect(screen.getByLabelText('Puntuación mínima')).toHaveValue(85);
  });

  it('toggles the theme from the localized action button', () => {
    render(<SettingsPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Alternar Tema' }));

    expect(useDashboardStore.getState().theme).toBe('dark');
    expect(document.documentElement.classList.contains('dark')).toBe(true);
  });

  it('switches the language from the localized action button', () => {
    render(<SettingsPage />);

    fireEvent.click(screen.getByRole('button', { name: 'Alternar Idioma' }));

    expect(useDashboardStore.getState().locale).toBe('en');
    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
  });
});
