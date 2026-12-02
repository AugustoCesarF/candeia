// ============================================================
// Service Worker — CANDEIA SMP PWA
// Regra de Segurança:
// - Faz cache SOMENTE de assets estáticos e imagens públicas.
// - NUNCA armazena em cache respostas de API, tokens de auth,
//   rotas /admin, dados privados ou sessões de usuário.
// ============================================================

const CACHE_NAME = 'candeia-static-v1';
const STATIC_ASSETS = [
  './',
  './index.html',
  './manifest.webmanifest',
  './favicon.svg',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './brand/candeia-key-art.png',
  './brand/candeia-logo-roxo.png',
  './gate/portao-fechado.jpg',
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(STATIC_ASSETS)).catch(() => {})
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

// Clear dynamic runtime state when notified of logout
self.addEventListener('message', (event) => {
  if (event.data && event.data.type === 'CANDEIA_LOGOUT') {
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((k) => k !== CACHE_NAME)
          .map((k) => caches.delete(k))
      )
    );
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // NUNCA fazer cache de Supabase Auth, REST, Storage, Realtime, Functions ou rotas /admin
  if (
    url.hostname.includes('supabase.co') ||
    url.pathname.includes('/auth/') ||
    url.pathname.includes('/rest/') ||
    url.pathname.includes('/functions/') ||
    url.pathname.includes('/realtime/') ||
    url.pathname.includes('/admin') ||
    url.hash.includes('/admin')
  ) {
    return;
  }

  // Não fazer cache de vídeos/áudios pesados em Range requests
  if (request.headers.get('range') || url.pathname.endsWith('.mp4') || url.pathname.endsWith('.mp3')) {
    return;
  }

  // Network-first for HTML navigation so locked/unlocked state and latest shell always stay fresh
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).catch(() => caches.match('./index.html'))
    );
    return;
  }

  // Cache-first only for static same-origin assets
  if (url.origin === self.location.origin) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          if (
            response &&
            response.status === 200 &&
            (url.pathname.includes('/assets/') ||
              url.pathname.includes('/icons/') ||
              url.pathname.includes('/brand/') ||
              url.pathname.includes('/racas/') ||
              url.pathname.includes('/gate/'))
          ) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
