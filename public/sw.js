// ============================================================
// Service Worker — CANDEIA SMP PWA
// Regra de Segurança e Integridade:
// - Faz cache SOMENTE de imagens estáticas e manifest.
// - NUNCA faz cache de HTML, bundles JS (/assets/), respostas
//   de API, tokens de auth, rotas /admin ou vídeos.
// ============================================================

const CACHE_NAME = 'candeia-static-v2';
const STATIC_ASSETS = [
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

  // Nunca interceptar Supabase, Auth, API, Admin, HTML ou bundles /assets/
  if (
    request.mode === 'navigate' ||
    url.hostname.includes('supabase.co') ||
    url.pathname.includes('/assets/') ||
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

  // Cache-first apenas para imagens estáticas e ícones públicos
  if (
    url.origin === self.location.origin &&
    (url.pathname.includes('/icons/') ||
      url.pathname.includes('/brand/') ||
      url.pathname.includes('/racas/') ||
      url.pathname.includes('/gate/'))
  ) {
    event.respondWith(
      caches.match(request).then((cached) => {
        if (cached) return cached;
        return fetch(request).then((response) => {
          const contentType = response?.headers?.get('content-type') || '';
          if (response && response.status === 200 && !contentType.includes('text/html')) {
            const copy = response.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          }
          return response;
        });
      })
    );
  }
});
