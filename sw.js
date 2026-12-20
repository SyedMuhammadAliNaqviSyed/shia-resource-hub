/* Shia Resource Hub — offline shell with fresh-page navigation */
const CACHE = 'srh-shell-v3';
const SHELL = [
  './',
  './index.html',
  './resources.html',
  './css/style.css',
  './js/theme.js',
  './js/app.js',
  './js/search.js',
  './js/smart-query.js',
  './js/resource.js',
  './manifest.webmanifest',
  './icons/icon-192.svg',
  './icons/icon-512.svg',
  './icons/icon-maskable.svg',
  './404.html'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) => cache.addAll(SHELL)).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key.startsWith('srh-shell-') && key !== CACHE).map((key) => caches.delete(key)))
    ).then(() => self.clients.claim())
  );
});

async function cacheResponse(request, response) {
  if (response && response.ok) {
    const copy = response.clone();
    const cache = await caches.open(CACHE);
    await cache.put(request, copy);
  }
  return response;
}

self.addEventListener('fetch', (event) => {
  const request = event.request;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Data should be fresh whenever online, with the last successful copy available offline.
  if (url.pathname.includes('/data/') || url.pathname.endsWith('.json')) {
    event.respondWith(
      fetch(request)
        .then((response) => cacheResponse(request, response))
        .catch(() => caches.match(request))
    );
    return;
  }

  // HTML navigations are network-first so deployments become visible promptly.
  if (request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then((response) => cacheResponse(request, response))
        .catch(async () => (await caches.match(request)) || caches.match('./index.html'))
    );
    return;
  }

  // Static assets are cache-first for faster repeat visits and offline use.
  event.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (/\.(?:css|js|svg|png|webp|jpg|jpeg|woff2?)$/i.test(url.pathname)) {
          return cacheResponse(request, response);
        }
        return response;
      });
    })
  );
});
