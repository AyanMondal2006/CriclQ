// Retire the legacy CricPulse worker when this build replaces it on the same origin.
self.addEventListener('install', () => self.skipWaiting())
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    await caches.delete('cricpulse-offline-v1')
    await self.registration.unregister()
  })())
})

