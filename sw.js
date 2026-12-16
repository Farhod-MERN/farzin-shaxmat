// Ace Chess — service worker: saytni telefonga o'rnatish va internetsiz ishlatish uchun.
// Yangi versiya chiqarganda VERSION raqamini oshiring.
const VERSION = 'acechess-v4';
const CORE = [
  '/', '/online.js', '/learn.js', '/firebase-config.js', '/manifest.webmanifest',
  '/favicon.ico', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png',
  '/icons/logo-mark.png', '/icons/favicon-64.png',
  '/stockfish-19-lite-single.js', '/stockfish-19-lite-single.wasm', '/puzzles.json',
];
// Katta va kam o'zgaradigan fayllar: avval keshdan beriladi
const HEAVY = /\/(stockfish-19-lite-single\.(js|wasm)|puzzles\.json|icons\/.+|favicon\.ico)$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== VERSION).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Shriftlar va Firebase kutubxonasi: keshdan, bo'lmasa tarmoqdan
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' ||
      (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'))) {
    e.respondWith(caches.open(VERSION + '-ext').then(async c => {
      const hit = await c.match(req);
      if (hit) return hit;
      const res = await fetch(req);
      if (res.ok || res.type === 'opaque') c.put(req, res.clone());
      return res;
    }));
    return;
  }
  if (url.origin !== location.origin) return;

  // Katta fayllar: avval keshdan
  if (HEAVY.test(url.pathname)) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req).then(res => {
      if (res.ok) caches.open(VERSION).then(c => c.put(req, res.clone()));
      return res;
    })));
    return;
  }

  // Qolganlari (sahifa, kod): avval tarmoqdan — yangilanishlar darhol keladi; internet bo'lmasa keshdan
  e.respondWith(fetch(req).then(res => {
    if (res.ok) { const copy = res.clone(); caches.open(VERSION).then(c => c.put(req, copy)); }
    return res;
  }).catch(async () => (await caches.match(req)) || (req.mode === 'navigate' ? caches.match('/') : Response.error())));
});
