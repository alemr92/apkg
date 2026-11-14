import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { SettingsView } from './SettingsView';

const apiMock = vi.hoisted(() => ({
  getIntegrations: vi.fn(),
  deleteIntegration: vi.fn(),
  saveIntegration: vi.fn(),
}));

vi.mock('@/lib/api', () => ({ api: apiMock }));

describe('SettingsView', () => {
  beforeEach(() => {
    apiMock.getIntegrations.mockReset().mockReturnValue(new Promise(() => {}));
    apiMock.deleteIntegration.mockReset();
    apiMock.saveIntegration.mockReset();
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders the settings sections from the central dictionary', async () => {
    render(<SettingsView />);

    expect(screen.getByRole('heading', { name: 'Ajustes' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Secciones de ajustes' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Apariencia' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByText('Tema')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Perfil' }));

    expect(screen.getByText('Perfil de usuario')).toBeInTheDocument();
    expect(
      screen.getByText(/APKG no tiene cuentas locales, capa de autenticación/),
    ).toBeInTheDocument();
    await waitFor(() => expect(apiMock.getIntegrations).toHaveBeenCalled());
  });

  it('switches every string when the locale changes', () => {
    useDashboardStore.setState({ locale: 'en' });

    render(<SettingsView />);

    expect(screen.getByRole('heading', { name: 'Settings' })).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Settings sections' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Appearance' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'API keys' })).toBeInTheDocument();
    expect(screen.getByText('Theme')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Billing' }));

    expect(screen.getByText('Plan and billing')).toBeInTheDocument();
    expect(screen.getByText(/local, MIT-licensed tool/)).toBeInTheDocument();
    expect(screen.getByText('Unavailable')).toBeInTheDocument();
    expect(screen.queryByText('No disponible')).not.toBeInTheDocument();
  });

  it('keeps the integration modal copy localized', async () => {
    render(<SettingsView />);

    fireEvent.click(screen.getByRole('button', { name: 'Integraciones' }));
    await waitFor(() => expect(apiMock.getIntegrations).toHaveBeenCalled());

    fireEvent.click(screen.getAllByRole('button', { name: 'Conectar' })[0]);

    expect(screen.getByRole('dialog')).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /^Conectar / })).toBeInTheDocument();
    expect(screen.getByLabelText('Cerrar diálogo')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Cancelar' })).toBeInTheDocument();
  });
});
