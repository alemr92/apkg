/**
 * FE-11: opt-in service worker registration.
 *
 * Registered only in production builds served from a real origin (never
 * in dev, never inside the single-file artifact where everything is
 * already inlined). The worker caches the app shell read-only; API
 * traffic stays network-only (see public/sw.js).
 */
export function registerServiceWorker(): void {
  if (!import.meta.env.PROD) return;
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) return;

  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(new URL('sw.js', window.location.href).toString())
      .catch(() => {
        // Offline support is progressive enhancement; never break boot.
      });
  });
}

/** True when the browser reports no network connectivity (drives the
 *  offline banner in App). `navigator.onLine` is a hint, not a guarantee,
 *  so UI must treat "offline" as "server unreachable", never as data loss. */
export function isBrowserOffline(): boolean {
  return typeof navigator !== 'undefined' && navigator.onLine === false;
}
