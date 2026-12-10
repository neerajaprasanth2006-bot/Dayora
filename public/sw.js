/* Dayora service worker — practical offline support for the installed app.
 * The app's data already lives in localStorage, so caching the shell and the
 * built assets is enough to reopen Dayora without a connection.
 */
const VERSION = 'dayora-v1'
const SHELL_CACHE = `${VERSION}-shell`
const ASSET_CACHE = `${VERSION}-assets`

const SHELL_URLS = [
  '/',
  '/manifest.webmanifest',
  '/favicon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
  '/icons/icon-maskable-512.png',
  '/icons/apple-touch-icon.png',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(SHELL_CACHE)
      .then((cache) =>
        Promise.all(
          SHELL_URLS.map((url) =>
            cache.add(new Request(url, { cache: 'reload' })).catch(() => undefined),
          ),
        ),
      )
      .then(() => self.skipWaiting()),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((key) => key !== SHELL_CACHE && key !== ASSET_CACHE)
            .map((key) => caches.delete(key)),
        ),
      )
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') self.skipWaiting()
})

function put(cacheName, request, response) {
  if (!response || !response.ok || response.type === 'opaque') return
  const copy = response.clone()
  caches.open(cacheName).then((cache) => cache.put(request, copy))
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return

  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname === '/sw.js') return

  // Page loads: try the network, then fall back to the cached app shell so a
  // deep link like /app/diary still opens offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          put(SHELL_CACHE, request, response)
          return response
        })
        .catch(async () => {
          const cached = await caches.match(request)
          if (cached) return cached
          return (await caches.match('/')) || Response.error()
        }),
    )
    return
  }

  // Hashed build assets never change, so cache-first is safe and fast.
  if (url.pathname.startsWith('/assets/')) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((response) => {
            put(ASSET_CACHE, request, response)
            return response
          }),
      ),
    )
    return
  }

  // Everything else: serve from cache, refresh quietly in the background.
  event.respondWith(
    caches.match(request).then((cached) => {
      const network = fetch(request)
        .then((response) => {
          put(ASSET_CACHE, request, response)
          return response
        })
        .catch(() => cached)
      return cached || network
    }),
  )
})
