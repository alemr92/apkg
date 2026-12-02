import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { ModalPortal } from './ModalPortal';

describe('ModalPortal focus management (DS-09, A11Y-03)', () => {
  it('locks body scroll, moves focus inside, traps Tab, closes on Escape, and restores focus', () => {
    const trigger = document.createElement('button');
    trigger.textContent = 'Open modal';
    document.body.appendChild(trigger);
    trigger.focus();

    const onClose = vi.fn();
    const { rerender } = render(
      <ModalPortal isOpen={true} onClose={onClose}>
        <div role="dialog" aria-modal="true" aria-label="Test dialog">
          <button type="button">First</button>
          <button type="button">Second</button>
        </div>
      </ModalPortal>
    );

    expect(document.body.style.overflow).toBe('hidden');
    const first = screen.getByRole('button', { name: 'First' });
    const second = screen.getByRole('button', { name: 'Second' });
    expect(first).toHaveFocus();

    second.focus();
    fireEvent.keyDown(document, { key: 'Tab' });
    expect(first).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Tab', shiftKey: true });
    expect(second).toHaveFocus();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);

    rerender(
      <ModalPortal isOpen={false} onClose={onClose}>
        <div />
      </ModalPortal>
    );
    expect(document.body.style.overflow).toBe('');
    expect(trigger).toHaveFocus();
    trigger.remove();
  });
});
