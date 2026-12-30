// Ойынды телефонда сақтайды: бір рет интернетпен ашылса, кейін интернетсіз де ашылады.
// sw.js осы файлдан mksw.py арқылы жасалады
const V = '__V__', FILES = __FILES__, FONTS = __FONTS__;
self.addEventListener('install', e => e.waitUntil((async () => {
  const c = await caches.open(V); await c.addAll(FILES);
  try { const r = await fetch(FONTS), css = await r.clone().text(); await c.put(FONTS, r); await Promise.all([...css.matchAll(/url\((https:[^)]+)\)/g)].map(m => c.add(m[1]).catch(() => { }))); } catch (x) { }
  await self.skipWaiting();
})()));
self.addEventListener('activate', e => e.waitUntil((async () => { for (const k of await caches.keys()) if (k.startsWith('qoishy-') && k !== V) await caches.delete(k); await self.clients.claim(); })()));
// интернет бар болса, ең жаңасын алады; бір рет жауап болмаса, бір минут бойы сақталғанымен жүреді
let lost = 0;
self.addEventListener('fetch', e => {
  const q = e.request; if (q.method !== 'GET') return; const u = new URL(q.url), same = u.origin === location.origin, font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname); if (!same && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(V), hit = await c.match(q, { ignoreSearch: same });
    if (font) return hit || fetch(q).then(r => { c.put(q, r.clone()); return r; });
    if (!hit) return fetch(q);
    if (Date.now() - lost < 60000) return hit;
    const stop = new AbortController(), t = setTimeout(() => stop.abort(), 3500);
    try { const r = await fetch(q.url, { signal: stop.signal, cache: 'no-cache' }); clearTimeout(t); if (!r.ok) return hit; c.put(u.origin + u.pathname, r.clone()); return r; }
    catch (x) { clearTimeout(t); lost = Date.now(); return hit; }
  })());
});
