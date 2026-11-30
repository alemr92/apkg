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

  it('announces the tone in text, not only through color', () => {
    render(<Toaster />);

    act(() => {
      toast.error('No se pudo generar el informe.');
    });

    expect(screen.getByRole('alert')).toHaveTextContent('Error: No se pudo generar el informe.');
  });

  it('turns a loading toast into its success state without stacking', async () => {
    let resolve!: (value: string) => void;
    const pending = new Promise<string>((done) => {
      resolve = done;
    });
    render(<Toaster />);

    act(() => {
      void toast.promise(pending, {
        loading: 'Generando el informe…',
        success: 'Informe listo.',
        error: 'No se pudo generar.',
      });
    });

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('En curso: Generando el informe…');

    await act(async () => {
      resolve('ok');
      await pending;
    });

    expect(screen.getAllByRole('status')).toHaveLength(1);
    expect(screen.getByRole('status')).toHaveTextContent('Éxito: Informe listo.');
  });

  it('turns a loading toast into its error state and keeps the rejection', async () => {
    const failure = new Error('network');
    const pending = Promise.reject(failure);
    render(<Toaster />);

    await act(async () => {
      await expect(
        toast.promise(pending, {
          loading: 'Generando el informe…',
          success: 'Informe listo.',
          error: (error) => `Falló: ${(error as Error).message}`,
        }),
      ).rejects.toBe(failure);
    });

    expect(screen.getAllByRole('alert')).toHaveLength(1);
    expect(screen.getByRole('alert')).toHaveTextContent('Error: Falló: network');
  });
});
