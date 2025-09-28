
const CACHE_NAME = 'lims-shell-v5';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './util.css',
  './app.js',
  './idb.js',
  './utils.js',
  './entries.js',
  './inventory.js',
  './dashboard.js',
  './users.js',
  './settings.js',
  './report.js',
  './image-worker.js',
  './icon-192.png',
  './icon-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then(cache => cache.addAll(CORE_ASSETS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then(keys => Promise.all(
      keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))
    ))
  );
  self.clients.claim();
});

self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);

  // Runtime cache for CDN modules (XLSX, QR)
  const isCDN = /cdn.jsdelivr.net/.test(url.host);
  if (isCDN) {
    e.respondWith(
      caches.open('runtime-cdn').then(async cache => {
        const cached = await cache.match(e.request);
        if (cached) return cached;
        try {
          const resp = await fetch(e.request);
          cache.put(e.request, resp.clone());
          return resp;
        } catch (err) {
          return new Response('', {status: 503, statusText: 'Offline CDN resource not available'});
        }
      })
    );
    return;
  }

  // App shell first
  e.respondWith(
    caches.match(e.request).then(resp => {
      return resp || fetch(e.request).then(networkResp => {
        // Cache GETs
        if (e.request.method === 'GET' && networkResp && networkResp.status === 200) {
          const clone = networkResp.clone();
          caches.open('runtime').then(c => c.put(e.request, clone));
        }
        return networkResp;
      }).catch(() => caches.match('./index.html'));
    })
  );
});
