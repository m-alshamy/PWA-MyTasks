const CACHE = 'mahami-v3'; // غيّر الرقم عند كل تحديث للملفات
const FILES = ['./', 'index.html', 'manifest.json', 
  'css/styles.css', 'icons/icon-192.png', 'icons/icon-512.png', 'icons/maskable-512.png',
  'js/app.js', 'js/store.js', 'js/notifications.js',
  'js/ui/list.js', 'js/ui/swipe.js', 'js/ui/sheet.js', 'js/ui/theme.js', 'js/ui/toast.js',
  'js/effects/ripple.js', 'js/effects/haptics.js',
];
const FONT = 'https://fonts.googleapis.com/css2?family=Tajawal:wght@400;500;700;800&display=swap';

self.addEventListener('install', e => e.waitUntil((async () => {
  const cache = await caches.open(CACHE);
  await cache.addAll(FILES);
  try { // حفظ الخط ليعمل دون اتصال من أول مرة
    const res = await fetch(FONT);
    const css = await res.clone().text();
    await cache.put(FONT, res);
    await cache.addAll([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => m[1]));
  } catch {}
  await self.skipWaiting();
})()));

self.addEventListener('activate', e => e.waitUntil((async () => {
  const keys = await caches.keys();
  await Promise.all(keys.filter(k => k.startsWith('mahami-') && k !== CACHE).map(k => caches.delete(k)));
  await self.clients.claim();
})()));

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    if (req.mode === 'navigate') { // الشبكة أولاً ثم النسخة المحفوظة
      try {
        const res = await fetch(req);
        if (res.ok) return res;
      } catch {}
      return (await cache.match('index.html')) || Response.error();
    }
    const hit = await cache.match(req, { ignoreVary: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.ok) cache.put(req, res.clone());
    return res;
  })());
});

// تذكير يومي تقريبي بالمهام الجارية (للتطبيق المثبّت، والمتصفح يحدد التوقيت)
self.addEventListener('periodicsync', e => {
  if (e.tag !== 'pending-tasks') return;
  e.waitUntil((async () => {
    const res = await (await caches.open('state-mahami')).match('pending');
    const n = res ? Number(await res.text()) : 0;
    if (n) await self.registration.showNotification('مهامي', {
      body: `لديك مهام لم تكتمل: ${n}`, icon: 'icons/icon-192.png', tag: 'pending', lang: 'ar', dir: 'rtl'
    });
  })());
});

self.addEventListener('notificationclick', e => {
  e.notification.close();
  e.waitUntil((async () => {
    const [open] = await clients.matchAll({ type: 'window' });
    return open ? open.focus() : clients.openWindow('./');
  })());
});
