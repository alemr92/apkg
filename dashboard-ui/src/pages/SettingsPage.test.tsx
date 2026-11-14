import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { SettingsPage } from './SettingsPage';

vi.mock('@/components/layout/WorkspaceLayout', () => ({
  WorkspaceLayout: ({ children }: { children: React.ReactNode }) => <div>{children}</div>,
}));

describe('SettingsPage', () => {
  beforeEach(() => {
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
