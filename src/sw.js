import { clientsClaim } from 'workbox-core';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst, NetworkFirst, NetworkOnly, StaleWhileRevalidate } from 'workbox-strategies';
import { ExpirationPlugin } from 'workbox-expiration';
import { CacheableResponsePlugin } from 'workbox-cacheable-response';

const HTML_SHELL_CACHE = 'html-shell-v1';
const NAV_TIMEOUT_MS = 3000;

self.skipWaiting();
clientsClaim();

self.addEventListener('message', (event) => {
  if (event.data?.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

// Pre-seed the offline HTML shell during install without locking online visits to CacheFirst
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(HTML_SHELL_CACHE)
      .then((cache) => cache.add(new Request('/index.html', { cache: 'reload' })))
      .catch(() => {})
  );
});

// Clean up any legacy Workbox precache & old runtime caches when a new SW activates
cleanupOutdatedCaches();
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.delete('portfolio-media-v1').catch(() => {})
  );
});

// Never cache version checks or API requests
registerRoute(
  ({ sameOrigin, url }) =>
    sameOrigin && (url.pathname === '/version.json' || url.pathname.startsWith('/api/')),
  new NetworkOnly()
);

// Network-First for all HTML page navigations so online browser tabs & installed PWAs
// always get the latest deploy immediately on open, while falling back cleanly when offline.
registerRoute(
  ({ request, sameOrigin, url }) =>
    sameOrigin &&
    request.mode === 'navigate' &&
    !url.pathname.endsWith('.pdf') &&
    !url.pathname.startsWith('/api/'),
  async () => {
    const cache = await caches.open(HTML_SHELL_CACHE);
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), NAV_TIMEOUT_MS);

    try {
      const networkResponse = await fetch(
        new Request('/index.html', {
          cache: 'no-cache',
          credentials: 'same-origin',
        }),
        { signal: controller.signal }
      );
      clearTimeout(timeoutId);

      if (networkResponse && networkResponse.ok) {
        cache.put('/index.html', networkResponse.clone()).catch(() => {});
        return networkResponse;
      }
      throw new Error(`HTTP ${networkResponse?.status}`);
    } catch {
      clearTimeout(timeoutId);
      const cached = await cache.match('/index.html');
      if (cached) return cached;
      return fetch('/index.html');
    }
  }
);

// Precache lean static app shell (icons, manifest, entry bundles, hero profile cutouts)
precacheAndRoute(self.__WB_MANIFEST);

// Un-hashed documents (e.g. Resume PDF): always prefer network so updates appear right away
registerRoute(
  ({ sameOrigin, url }) => sameOrigin && url.pathname.endsWith('.pdf'),
  new NetworkFirst({
    cacheName: 'portfolio-docs-v1',
    networkTimeoutSeconds: 4,
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);

// Content-hashed Vite assets (/assets/*.js, *.css, *.webp): safe for CacheFirst because any
// change produces a brand-new filename hash referenced by the NetworkFirst index.html
registerRoute(
  ({ sameOrigin, url }) =>
    sameOrigin &&
    url.pathname.startsWith('/assets/') &&
    /\.(js|css|webp)$/i.test(url.pathname),
  new CacheFirst({
    cacheName: 'portfolio-assets-v1',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 120,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
);

registerRoute(
  /^https:\/\/fonts\.googleapis\.com\/.*/i,
  new StaleWhileRevalidate({
    cacheName: 'google-fonts-stylesheets',
    plugins: [new CacheableResponsePlugin({ statuses: [0, 200] })],
  })
);

registerRoute(
  /^https:\/\/fonts\.gstatic\.com\/.*/i,
  new CacheFirst({
    cacheName: 'google-fonts-webfonts',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 20,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
);

registerRoute(
  /^https:\/\/cdn\.(jsdelivr\.net|simpleicons\.org)\/.*/i,
  new StaleWhileRevalidate({
    cacheName: 'tech-logos-v1',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 40,
        maxAgeSeconds: 60 * 60 * 24 * 30,
      }),
      new CacheableResponsePlugin({ statuses: [0, 200] }),
    ],
  })
);
