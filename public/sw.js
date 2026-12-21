const CACHE_NAME = 'cricpulse-offline-v1';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json'
];

// Install Event
self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      console.log('📦 PWA Service Worker caching core files...');
      return cache.addAll(ASSETS_TO_CACHE);
    })
  );
  self.skipWaiting();
});

// Activate Event
self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            console.log('📦 Service Worker purging obsolete cache:', key);
            return caches.delete(key);
          }
        })
      );
    })
  );
  self.clients.claim();
});

// Fetch Intercept Event (Network-First Fallback-to-Cache)
self.addEventListener('fetch', (e) => {
  const reqUrl = new URL(e.request.url);

  // Focus offline caches on assets and player profile endpoints
  if (ASSETS_TO_CACHE.includes(reqUrl.pathname) || reqUrl.pathname.startsWith('/api/players')) {
    e.respondWith(
      fetch(e.request)
        .then((response) => {
          // Clone request response to cache
          const responseClone = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(e.request, responseClone);
          });
          return response;
        })
        .catch(() => {
          // If offline, fetch from cache
          return caches.match(e.request);
        })
    );
  } else {
    // Standard fetch fallback
    e.respondWith(
      caches.match(e.request).then((cachedResponse) => {
        return cachedResponse || fetch(e.request);
      })
    );
  }
});
