/* APKG service worker (FE-11): read-only offline shell.
 *
 * Strategy (deliberately boring and safe):
 * - Navigations & static assets (js/css/fonts/images): cache-first with
 *   network fallback, refreshed in the background (stale-while-revalidate)
 *   so repeat visits are instant and offline degrades gracefully.
 * - `/api/*` and `/ws*`: network-only. Analysis state is server-owned;
 *   caching GETs would serve stale models. Offline, requests fail and
 *   the UI's existing error/static-mode paths take over.
 * - The single-file artifact build inlines everything into one HTML, so
 *   this worker is only meaningfully registered for the regular (split)
 *   production build — registration is gated on import.meta.env.PROD.
 */
// v3 (2026-12-15): invalidate shells cached under the pre-BrowserRouter
// deep-path registration, which could resurrect the old bundle.
const CACHE_NAME = 'apkg-shell-v3';
const PRECACHE_URLS = ['./', './index.html'];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE_NAME)
      .then((cache) => cache.addAll(PRECACHE_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => key !== CACHE_NAME).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

function isApiRequest(url) {
  return url.pathname.startsWith('/api/') || url.pathname.startsWith('/api') || url.pathname.startsWith('/ws');
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  // Server state is never cached (models, jobs, auth): network-only.
  if (isApiRequest(url) || url.origin !== self.location.origin) {
    return;
  }

  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        })
        .catch(() => cached || Response.error());

      // Navigations prefer fresh HTML when online; assets serve cache first.
      if (request.mode === 'navigate') {
        return network.then((response) => response || cached);
      }
      return cached || network;
    })
  );
});
