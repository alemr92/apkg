import '@testing-library/jest-dom/vitest';

// jsdom does not implement ResizeObserver. Several UI primitives (Radix
// Dialog scroll locking, Recharts responsive containers) expect it, so a
// no-op stub keeps component tests deterministic without per-file setup.
if (typeof globalThis.ResizeObserver === 'undefined') {
  class ResizeObserverStub {
    observe() {}
    unobserve() {}
    disconnect() {}
  }

  globalThis.ResizeObserver = ResizeObserverStub as unknown as typeof ResizeObserver;
}

// cmdk scrolls the active option into view. jsdom does not implement the API,
// so provide a no-op that keeps keyboard-navigation tests working.
if (typeof Element !== 'undefined' && !Element.prototype.scrollIntoView) {
  Element.prototype.scrollIntoView = function scrollIntoView() {};
}
