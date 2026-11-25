import { act, fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { useToastStore, toast } from '@/state/toastStore';
import { Toaster } from './Toaster';

describe('Toaster', () => {
  beforeEach(() => {
    useToastStore.getState().clear();
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders nothing when there are no notifications', () => {
    render(<Toaster />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('renders success and error toasts with live-region roles', () => {
    render(<Toaster />);

    act(() => {
      toast.success('Informe generado.');
      toast.error('No se pudo generar el informe.');
    });

    expect(screen.getByRole('status')).toHaveTextContent('Informe generado.');
    expect(screen.getByRole('alert')).toHaveTextContent('No se pudo generar el informe.');
  });

  it('dismisses a toast from its accessible close button', () => {
    render(<Toaster />);

    act(() => {
      toast.info('Descarga iniciada.');
    });

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar notificación' }));
    expect(screen.queryByText('Descarga iniciada.')).not.toBeInTheDocument();
  });

  it('localizes the dismiss label in English', () => {
    useDashboardStore.setState({ locale: 'en' });
    render(<Toaster />);

    act(() => {
      toast.success('Report generated.');
    });

    expect(screen.getByRole('button', { name: 'Dismiss notification' })).toBeInTheDocument();
  });
});
