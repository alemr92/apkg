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

// Node 25+ defines a global `localStorage` getter that evaluates to `undefined`
// when `--localstorage-file` is not passed, which shadows jsdom's Storage.
// Provide a deterministic in-memory Storage stub when `localStorage` is missing.
if (typeof globalThis.localStorage === 'undefined') {
  const store = new Map<string, string>();
  const memoryStorage: Storage = {
    get length() {
      return store.size;
    },
    clear() {
      store.clear();
    },
    getItem(key: string) {
      return store.has(key) ? store.get(key)! : null;
    },
    key(index: number) {
      return Array.from(store.keys())[index] ?? null;
    },
    removeItem(key: string) {
      store.delete(key);
    },
    setItem(key: string, value: string) {
      store.set(key, String(value));
    },
  };
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    enumerable: true,
    writable: true,
    value: memoryStorage,
  });
}
