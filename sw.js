// Ойынды телефонда сақтайды: бір рет интернетпен ашылса, кейін интернетсіз де ашылады.
// sw.js осы файлдан mksw.py арқылы жасалады
const V = 'qoishy-12237d0fa738', FILES = ["./", "index.html", "style.css", "manifest.webmanifest", "img/gun_bow.webp", "img/gun_rifle.webp", "img/gun_sniper.webp", "img/icon-192.png", "img/map_dala.webp", "img/map_jailau.webp", "img/map_kol.webp", "img/map_qum.webp", "img/map_shatqal.webp", "img/mode_duo.webp", "img/mode_guard.webp", "img/mode_road.webp", "img/mode_war.webp", "js/ai.js", "js/allies.js", "js/ambient.js", "js/assets.js", "js/atmos.js", "js/audio.js", "js/core.js", "js/levels.js", "js/m3d_anim.js", "js/m3d_ground.js", "js/m3d_world.js", "js/main.js", "js/menu.js", "js/models.js", "js/mus_chase.js", "js/mus_dala.js", "js/mus_jailau.js", "js/mus_kol.js", "js/mus_menu.js", "js/mus_qum.js", "js/mus_road1.js", "js/mus_road2.js", "js/mus_shatqal.js", "js/net.js", "js/online.js", "js/options.js", "js/render.js", "js/rules.js", "js/scan.js", "js/snd_fx.js", "js/snd_loop.js", "js/ui.js", "js/world.js", "lib/jsqr.js", "lib/peerjs.min.js", "lib/qrcode.js", "lib/three.core.min.js", "lib/three.module.min.js"], FONTS = "https://fonts.googleapis.com/css2?family=Alegreya+Sans:wght@500;700;800;900&family=Alegreya:wght@800;900&display=swap";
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
