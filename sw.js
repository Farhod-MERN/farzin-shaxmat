// Ace Chess — service worker: saytni telefonga o'rnatish va internetsiz ishlatish uchun.
// Yangi versiya chiqarganda VERSION raqamini oshiring.
const VERSION = 'acechess-v12';
// Katta fayllar (Stockfish, masalalar, figuralar) alohida keshda turadi — sayt yangilanganda qayta yuklanmaydi
const HEAVY_CACHE = 'acechess-heavy-1';
const EXT_CACHE = 'acechess-ext-1';
const CORE = [
  '/', '/app.js', '/app.css', '/i18n.js', '/train.js', '/online.js', '/learn.js', '/grow.js', '/tg.js', '/firebase-config.js', '/manifest.webmanifest',
  '/favicon.ico', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png',
  '/icons/logo-mark.png', '/icons/favicon-64.png',
];
// Katta va kam o'zgaradigan fayllar: avval keshdan beriladi
const HEAVY = /^\/pieces\/|\/(stockfish-19-lite-single\.(js|wasm)|puzzles\.json|icons\/.+|favicon\.ico)$/;

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSION).then(c => c.addAll(CORE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => ![VERSION, HEAVY_CACHE, EXT_CACHE].includes(k)).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// Sahifa bo'sh vaqtda so'raydi: katta fayllarni oldindan keshlab qo'yish (internetsiz ishlash uchun)
self.addEventListener('message', e => {
  const d = e.data || {};
  if (d.type !== 'warm' || !Array.isArray(d.urls)) return;
  e.waitUntil(caches.open(HEAVY_CACHE).then(async c => {
    for (const u of d.urls.slice(0, 10)) {
      try {
        const url = new URL(u, self.location.origin);
        if (url.origin !== self.location.origin || !HEAVY.test(url.pathname)) continue;
        if (await caches.match(url.pathname)) continue;
        const res = await fetch(url.pathname);
        if (res.ok) await c.put(url.pathname, res);
      } catch (x) {}
    }
  }));
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Shriftlar va Firebase kutubxonasi: keshdan, bo'lmasa tarmoqdan
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com' ||
      (url.hostname === 'www.gstatic.com' && url.pathname.startsWith('/firebasejs/'))) {
    e.respondWith(caches.open(EXT_CACHE).then(async c => {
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
    e.respondWith(caches.match(req, { ignoreSearch: url.pathname.startsWith('/icons/') || url.pathname === '/favicon.ico' }).then(hit => hit || fetch(req).then(res => {
      if (res.ok && !url.search) { const copy = res.clone(); caches.open(HEAVY_CACHE).then(c => c.put(req, copy)); }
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

// Bildirishnomalar (Firebase Cloud Messaging orqali keladi)
self.addEventListener('push', e => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (x) { p = { notification: { body: e.data && e.data.text() } }; }
  const n = p.notification || {}, d = p.data || {};
  const title = n.title || d.title || 'Ace Chess';
  const link = (p.fcmOptions && p.fcmOptions.link) || d.link || (n.click_action) || '/#onlayn';
  e.waitUntil(self.registration.showNotification(title, { body: n.body || d.body || '', icon: '/icons/icon-192.png', badge: '/icons/favicon-64.png', data: { link }, tag: link }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const link = (e.notification.data && e.notification.data.link) || '/';
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(list => {
    for (const c of list) if ('focus' in c) { c.navigate(link).catch(() => {}); return c.focus(); }
    return self.clients.openWindow(link);
  }));
});
