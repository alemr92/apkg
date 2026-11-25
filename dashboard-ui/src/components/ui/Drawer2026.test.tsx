import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Drawer2026 } from './Drawer2026';

function renderDrawer(onClose = vi.fn()) {
  return render(
    <Drawer2026 open onClose={onClose} title="Detalle de entidad" closeLabel="Cerrar detalle">
      <button type="button">Primero</button>
      <button type="button">Segundo</button>
    </Drawer2026>,
  );
}

describe('Drawer2026', () => {
  it('exposes modal dialog semantics and an accessible close button', () => {
    renderDrawer();

    const dialog = screen.getByRole('dialog', { name: 'Detalle de entidad' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByRole('button', { name: 'Cerrar detalle' })).toBeInTheDocument();
  });

  it('closes with Escape', () => {
    const onClose = vi.fn();
    renderDrawer(onClose);

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('closes from the header button', () => {
    const onClose = vi.fn();
    renderDrawer(onClose);

    fireEvent.click(screen.getByRole('button', { name: 'Cerrar detalle' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('moves focus into the panel and traps Tab at the edges', () => {
    renderDrawer();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveFocus();

    const close = screen.getByRole('button', { name: 'Cerrar detalle' });
    const last = screen.getByRole('button', { name: 'Segundo' });

    last.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(close).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(last).toHaveFocus();
  });

  it('restores focus to the previously active element on close', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Abrir';
    document.body.appendChild(trigger);
    trigger.focus();

    const { rerender } = render(
      <Drawer2026 open onClose={vi.fn()} title="Detalle">
        <button type="button">Acción</button>
      </Drawer2026>,
    );
    expect(screen.getByRole('dialog')).toHaveFocus();

    rerender(
      <Drawer2026 open={false} onClose={vi.fn()} title="Detalle">
        <button type="button">Acción</button>
      </Drawer2026>,
    );
    expect(trigger).toHaveFocus();
    trigger.remove();
  });
});
