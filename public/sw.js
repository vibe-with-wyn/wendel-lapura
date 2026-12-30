const BUILD_ID = '__WENDEL_BUILD_ID__';
const SHELL_CACHE = `wendel-shell-${BUILD_ID}`;
const ASSETS_CACHE = `wendel-assets-${BUILD_ID}`;
const ALLOWED_CACHES = new Set([SHELL_CACHE, ASSETS_CACHE]);

const SHELL_ASSETS = [
  '/',
  '/manifest.webmanifest?v=5',
  '/favicon.png?v=5',
  '/favicon-32x32.png?v=5',
  '/favicon.ico?v=5',
  '/apple-touch-icon.png?v=5',
  '/pwa-192.png?v=5',
  '/pwa-512.png?v=5',
];

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  if (keys.length <= maxEntries) return;
  const excess = keys.slice(0, keys.length - maxEntries);
  await Promise.all(excess.map((req) => cache.delete(req)));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE).then((cache) =>
      Promise.all(
        SHELL_ASSETS.map((assetPath) =>
          // Bypass HTTP cache on install so a new SW never caches stale root HTML
          fetch(new Request(assetPath, { cache: 'reload' }))
            .then((res) => {
              if (res.ok) return cache.put(assetPath, res);
            })
            .catch(() => { })
        )
      )
    )
  );
});

self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'SKIP_WAITING') {
    self.skipWaiting();
  }
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(keys.filter((key) => !ALLOWED_CACHES.has(key)).map((key) => caches.delete(key)))
      )
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never cache version probe or API endpoints
  if (url.pathname === '/version.json' || url.pathname.startsWith('/api/')) return;

  // Let video range requests stream directly from network
  if (url.pathname.endsWith('.mp4')) return;

  // HTML navigations (excluding PDFs): NetworkFirst with cache revalidation so deploys show up immediately
  if (request.mode === 'navigate' && !url.pathname.endsWith('.pdf')) {
    event.respondWith(
      fetch(new Request(request, { cache: 'no-cache' }))
        .then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches.open(SHELL_CACHE).then((cache) => cache.put('/', copy));
          }
          return res;
        })
        .catch(async () => {
          const cached = await caches.match('/');
          if (cached) return cached;
          return new Response('Portfolio is offline and the app shell is not cached yet.', {
            status: 503,
            headers: { 'Content-Type': 'text/plain; charset=utf-8' },
          });
        })
    );
    return;
  }

  // Hashed Vite assets (/assets/*): CacheFirst (new deploys always change filename hashes)
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((res) => {
          if (res.ok) {
            const copy = res.clone();
            caches
              .open(ASSETS_CACHE)
              .then((cache) => cache.put(request, copy))
              .then(() => trimCache(ASSETS_CACHE, 120));
          }
          return res;
        });
      })
    );
    return;
  }

  // Un-hashed shell files (resume PDF, manifest, icons, story photos): NetworkFirst with cache fallback
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(SHELL_CACHE).then((cache) => cache.put(request, copy));
        }
        return res;
      })
      .catch(async () => {
        const cached = await caches.match(request);
        if (cached) return cached;
        return new Response('', { status: 503 });
      })
  );
});
