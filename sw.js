// Funciona sin conexión: guarda la aplicación al instalarse y la sirve desde la caché.
// Los datos del usuario NO pasan por aquí: viven en IndexedDB y una actualización no los toca.
const VERSION = '35dcd952b4'
const CACHE = `fitness-village-${VERSION}`
const FILES = ["./index.html","./app.9f06732a63.js","./app.7be01aba0a.css","./apple-touch-icon.png","./icon-192.png","./icon-512.png","./icon-maskable-512.png","./ilustraciones.json","./manifest.webmanifest"]

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('fitness-village-') && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => { if (event.data === 'skip-waiting') self.skipWaiting() })

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET' || new URL(request.url).origin !== location.origin) return
  event.respondWith(
    caches.open(CACHE).then(async (cache) => {
      const hit = request.mode === 'navigate' ? await cache.match('./index.html') : await cache.match(request)
      return hit ?? fetch(request)
    }),
  )
})
