import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useDashboardStore } from '@/state/dashboardStore';
import { DiagramExportControls } from './DiagramExportControls';

describe('DiagramExportControls', () => {
  beforeEach(() => {
    useDashboardStore.setState({ locale: 'es' });
  });

  it('renders both formats in Spanish with accessible labels', () => {
    render(<DiagramExportControls onExportSvg={vi.fn()} onExportPng={vi.fn()} />);

    expect(screen.getByRole('group', { name: 'Exportar diagrama' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Descargar diagrama en SVG' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Descargar diagrama en PNG' })).toBeEnabled();
  });

  it('disables an unavailable format with the honest reason', () => {
    render(
      <DiagramExportControls
        onExportPng={vi.fn()}
        svgUnavailableReason="SVG no disponible para este grafo."
      />,
    );

    const svgButton = screen.getByRole('button', { name: 'SVG no disponible para este grafo.' });
    expect(svgButton).toBeDisabled();
    expect(svgButton).toHaveAttribute('title', 'SVG no disponible para este grafo.');
    expect(screen.getByRole('button', { name: 'Descargar diagrama en PNG' })).toBeEnabled();
  });

  it('shows a localized failure state when an export throws', async () => {
    useDashboardStore.setState({ locale: 'en' });
    const onExportPng = vi.fn().mockRejectedValue(new Error('graph-not-ready'));

    render(<DiagramExportControls onExportPng={onExportPng} />);
    fireEvent.click(screen.getByRole('button', { name: 'Download diagram as PNG' }));

    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('The diagram could not be exported.');
    });
    expect(onExportPng).toHaveBeenCalledTimes(1);
  });

  it('clears the failure state after a successful retry', async () => {
    const onExportPng = vi
      .fn()
      .mockRejectedValueOnce(new Error('graph-not-ready'))
      .mockResolvedValueOnce(undefined);

    render(<DiagramExportControls onExportPng={onExportPng} />);
    const button = screen.getByRole('button', { name: 'Descargar diagrama en PNG' });

    fireEvent.click(button);
    await waitFor(() => {
      expect(screen.getByRole('alert')).toHaveTextContent('No se pudo exportar el diagrama.');
    });

    fireEvent.click(button);
    await waitFor(() => {
      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
    expect(onExportPng).toHaveBeenCalledTimes(2);
  });

  it('does not run a disabled handler', () => {
    const onExportPng = vi.fn();
    render(<DiagramExportControls onExportPng={onExportPng} />);

    const svgButton = screen.getByRole('button', { name: 'SVG no disponible para este diagrama.' });
    fireEvent.click(svgButton);

    expect(svgButton).toBeDisabled();
    expect(onExportPng).not.toHaveBeenCalled();
  });
});
