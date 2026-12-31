// Әлем: жер бедері, өсімдік, ғимараттар, аспан, ауа райы
import { THREE, clamp, lerp, smooth, damp, hex, mixC, rng, noise2, noise3, fbm, hash2, toon, shared, GLNOISE, Builder, canvasTex, glowTex, TAU } from './core.js';
import { geo, flora, put, ground as GTEX, gmean } from './assets.js';

const CR = (p, i, t) => { const a = p[Math.max(0, i - 1)], b = p[i], c = p[Math.min(p.length - 1, i + 1)], d = p[Math.min(p.length - 1, i + 2)], f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); return [f(0), f(1)]; };
function polyline(pts, H, step) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const L = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]) * H, n = Math.ceil(L / step); for (let j = 0; j < n; j++) { const q = CR(pts, i, j / n); o.push([q[0] * H, q[1] * H]); } } o.push(pts.at(-1).map(v => v * H)); return o; }

const PAL = {
  winter: { base: 0xc9d8ee, base2: 0xaec2e2, dry: 0x9a7d4c, rock: 0x5c5f74, road: 0x9aa7bf, fol: 0x2f4a48, trunk: 0x4a3426, grass: [0xb58a48, 0xd0a75f] },
  forest: { base: 0x4e7a3c, base2: 0x6f9445, dry: 0x8d9a4c, rock: 0x6c6d73, road: 0x7a6346, fol: 0x24563f, trunk: 0x513827, grass: [0x4f8a3e, 0x9db956] },
  canyon: { base: 0xb08a4a, base2: 0xc7a058, dry: 0xd0aa62, rock: 0xa8522f, road: 0xb98d5c, fol: 0xc9772a, trunk: 0x553a2a, grass: [0xc39444, 0xe3bd6a] },
  kol: { base: 0x8a8a3c, base2: 0xb09a46, dry: 0xc08f42, rock: 0x74706e, road: 0x86694a, fol: 0x2c5a40, trunk: 0x5a3a28, grass: [0xb08a34, 0xdcb552] },
  qum: { base: 0xc9a062, base2: 0xdcb878, dry: 0xc49a5a, rock: 0x9a6a44, road: 0xb08c5c, fol: 0x8d8f4a, trunk: 0x6a5440, grass: [0x9a9448, 0xcdb868] }
};
export class World {
  constructor(L, scene, q) {
    this.L = L; this.scene = scene; this.q = q; this.N = 768; this.cell = L.cell; this.H = this.N * this.cell / 2; this.group = new THREE.Group(); scene.add(this.group); this.R = rng(L.seed); this.pal = PAL[L.skin || L.biome];
    this.cols = new Map(); this.segs = []; this.items = []; this.lights = []; this.smokes = []; this.spin = []; this.upd = []; this.fires = []; this.caves = [];
  }
  *build() {
    yield 'Жер бедері'; this.heights(); yield 'Топырақ пен қар'; this.terrain(); yield 'Ауыл мен қора'; this.buildings(); yield 'Орман мен жартас'; this.flora(); yield 'Шөп пен жел'; this.grass(); this.water(); yield 'Аспан'; this.sky(); this.weather(); this.paperMap();
  }
  heights() {
    const { L, N, cell, H } = this, n = N + 1, h = this.h = new Float32Array(n * n), S = L.seed * 13.7, F = 1 / 576;
    const lake = L.lake && [L.lake[0] * H, L.lake[1] * H, L.lake[2] * H];
    for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) {
      const x = k * cell - H, z = j * cell - H, u = x * F, v = z * F, wx = u + .12 * noise2(u * 2.1 + S, v * 2.1), wz = v + .12 * noise2(u * 2.1, v * 2.1 + S);
      let y = fbm(wx * 1.6 + S, wz * 1.6, 4) * L.amp * 1.6 + 6;
      const r = 1 - Math.abs(noise2(wx * L.ridgeF + S * .7, wz * L.ridgeF - 3)) * 1.55, rm = smooth(.42, .95, r) * smooth(-.35, .25, noise2(u * 1.3 - S, v * 1.3) + .1);
      let rg = rm * L.ridge * (.75 + .5 * noise2(u * 7 + S, v * 7));
      if (L.terrace) { const t = rg / 9, f = Math.floor(t), q = t - f; rg = 9 * (f + smooth(.55, .95, q) * .85 + q * .15) + noise2(x * .05, z * .05) * 1.2; }
      y += rg + fbm(u * 14, v * 14 + S, 3) * 1.7 * (1 + rm);
      if (L.dune) { /* шағыл құм: желге қараған беті жатық, ығы тік */ const q = (x * .8 + z * .6) / 74 + noise2(u * 4 + S, v * 4) * 1.1, f = q - Math.floor(q), a = f < .74 ? smooth(0, .74, f) : 1 - smooth(.74, 1, f); y += a * L.dune * (.45 + .55 * smooth(-.3, .4, noise2(u * 3 - S, v * 3))); }
      if (L.rise) y += L.rise * clamp(((x / H - L.start[0]) * (L.home[0] - L.start[0]) + (z / H - L.start[1]) * (L.home[1] - L.start[1])) / ((L.home[0] - L.start[0]) ** 2 + (L.home[1] - L.start[1]) ** 2), -.2, 1.15); /* жайлауға баяу өрлеу */
      const e = Math.max(Math.abs(x), Math.abs(z)) / H, e2 = Math.hypot(x, z) / H * .84; const ed = smooth(.84, 1.04, Math.max(e, e2) + .05 * noise2(u * 5, v * 5 + 9)); y += ed * (62 + 30 * noise2(u * 6 + 3, v * 6));
      h[i] = y;
    }
    if (L.soft) this.soften(L.soft);
    // жолдар мен өзен
    const rd = this.roadD = new Float32Array(n * n).fill(99), wd = this.waterD = new Float32Array(n * n).fill(99);
    const at = (x, z) => this.hAt(x, z);
    const carve = (pts, R, w, out, prof) => {
      const ys = pts.map(p => at(p[0], p[1])), sm = prof(ys), best = new Map();
      pts.forEach((p, q) => { const ci = Math.round((p[0] + H) / cell), cj = Math.round((p[1] + H) / cell), m = Math.ceil(R / cell); for (let j = Math.max(0, cj - m); j <= Math.min(N, cj + m); j++) for (let k = Math.max(0, ci - m); k <= Math.min(N, ci + m); k++) { const d = Math.hypot(k * cell - H - p[0], j * cell - H - p[1]); if (d < R) { const i = j * n + k, b = best.get(i); const wt = Math.exp(-d * d / 40); if (!b) best.set(i, [d, sm[q] * wt, wt]); else { if (d < b[0]) b[0] = d; b[1] += sm[q] * wt; b[2] += wt; } } } });
      for (const [i, [d, s, wt]] of best) { if (d < out[i]) out[i] = d; h[i] = lerp(s / Math.max(wt, 1e-12), h[i], smooth(w, R, d)); }
    };
    const avg = (ys, w) => ys.map((_, i) => { let s = 0, c = 0; for (let k = -w; k <= w; k++) { const q = ys[clamp(i + k, 0, ys.length - 1)]; s += q; c++; } return s / c; });
    this.roadPts = L.roads.map(r => polyline(r, H, 4));
    if (L.river) { const p = this.riverPts = polyline(L.river, H, 4); let lv; carve(p, 34, 6, wd, ys => { const lo = p.map(([x, z], i) => { let m = ys[i]; for (let a = 0; a < 8; a++) m = Math.min(m, at(clamp(x + Math.cos(a * .785) * 20, -H, H), clamp(z + Math.sin(a * .785) * 20, -H, H))); return m; }), ll = lake ? Math.min(at(lake[0], lake[1]), 14) + 1 : -1e9; lv = avg(lo.map((_, i) => { let m = 1e9; for (let k = Math.max(0, i - 10); k <= Math.min(lo.length - 1, i + 10); k++) m = Math.min(m, lo[k]); return m; }), 9).map((v, i) => lake && Math.hypot(p[i][0] - lake[0], p[i][1] - lake[1]) < lake[2] + 50 ? Math.max(v, ll) : v); /* су айрылымы: өзен жағалаудан биік тұрмайды */ this.riverY = lv.map(v => v - 4); return lv.map(v => v - 5.6); }); }
    if (lake) { const ly = this.hAt(lake[0], lake[1]); this.lakeY = Math.min(ly, 14) - 3; for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) { const x = k * cell - H, z = j * cell - H, a = Math.atan2(z - lake[1], x - lake[0]), d = Math.hypot(x - lake[0], z - lake[1]) * (1 + .18 * Math.sin(a * 3) + .08 * Math.sin(a * 5 + 1)); if (d < lake[2] + 45) { const i = j * n + k; h[i] = lerp(this.lakeY - 3 * smooth(lake[2], lake[2] * .5, d), h[i], smooth(lake[2] - 4, lake[2] + 45, d)); if (d < lake[2] + 6) wd[i] = Math.min(wd[i], Math.max(0, d - lake[2] + 8)); } } }
    for (const p of this.roadPts) carve(p, 24, 5, rd, ys => (ys => { const a = avg(avg(ys, 9), 6); for (let q = 0; q < 2; q++) { for (let i = 1; i < a.length; i++) a[i] = Math.min(a[i], a[i - 1] + 1.35); for (let i = a.length - 2; i >= 0; i--) a[i] = Math.min(a[i], a[i + 1] + 1.35); } return avg(a, 2); /* жол еңісі 35 пайыздан аспайды */ })(ys).map((v, i) => this.riverY && this.wd(p[i][0], p[i][1]) < 18 ? Math.max(v, this.nearRiverY(p[i][0], p[i][1]) + (L.ice ? .3 : 1.1)) : v));
    // ғимарат алаңдары
    const flat = (x, z, r) => { const y = at(x, z), m = Math.ceil(r * 2 / cell), ci = Math.round((x + H) / cell), cj = Math.round((z + H) / cell); for (let j = Math.max(0, cj - m); j <= Math.min(N, cj + m); j++) for (let k = Math.max(0, ci - m); k <= Math.min(N, ci + m); k++) { const d = Math.hypot(k * cell - H - x, j * cell - H - z); if (d < r * 2) { const i = j * n + k; h[i] = lerp(y, h[i], smooth(r, r * 2, d)); } } };
    this.home = new THREE.Vector3(L.home[0] * H, 0, L.home[1] * H); this.start = new THREE.Vector3(L.start[0] * H, 0, L.start[1] * H);
    this.pois = L.pois.map(([t, x, z]) => ({ t, x: x * H, z: z * H, r: { mill: 9, hut: 10, yurt: 9, mazar: 8, wreck: 7, hay: 8, well: 5, cairn: 3, fire: 4, cave: 9 }[t], found: false }));
    for (const p of this.pois) flat(p.x, p.z, p.r); flat(this.home.x, this.home.z, 38); flat(this.start.x, this.start.z, 16);
    // алаңдардан кейін жол қайта тегістеледі: еңісі 30 пайыздан аспайды, үй алаңына дәл келіп қосылады
    for (const p of this.roadPts) carve(p, 20, 5, rd, ys => {
      const s = 1.2, m = ys.length, Y = at(this.home.x, this.home.z), a = avg(ys, 3).map((v, i) => { const D = Math.max(0, Math.hypot(p[i][0] - this.home.x, p[i][1] - this.home.z) - 36) * .3; return clamp(v, Y - D, Y + D); });
      const env = (b, k) => { const o = b.slice(); for (let i = 1; i < m; i++) o[i] = k > 0 ? Math.max(o[i], o[i - 1] - s) : Math.min(o[i], o[i - 1] + s); for (let i = m - 2; i >= 0; i--) o[i] = k > 0 ? Math.max(o[i], o[i + 1] - s) : Math.min(o[i], o[i + 1] + s); return o; }, lo = env(a, -1), hi = env(a, 1);
      return env(lo.map((v, i) => { v = (v + hi[i]) / 2; return this.riverY && this.wd(p[i][0], p[i][1]) < 18 ? Math.max(v, this.nearRiverY(p[i][0], p[i][1]) + (L.ice ? .3 : 1.1)) : v; }), 1);
    });
    { const I = []; for (let j = 1; j < N; j++) for (let k = 1; k < N; k++) { const i = j * n + k; if (rd[i] < 7 && wd[i] > 18) I.push(i); } const t = new Float32Array(I.length); for (let q = 0; q < 14; q++) { I.forEach((i, c) => t[c] = (h[i] * 2 + h[i - 1] + h[i + 1] + h[i - n] + h[i + n]) / 6); I.forEach((i, c) => h[i] = t[c]); } }
    this.unpit(); this.home.y = at(this.home.x, this.home.z); this.start.y = at(this.start.x, this.start.z);
  }
  // шұңқыр: құлап түскен мал өрмелеп шыға алмайтын ойпаң. Одан үйге жол жоқ төбелер ғана көтеріліп, беткейі жатық болады (жардың өзі өзгермейді)
  unpit() {
    const { N, cell, h, H } = this, n = N + 1, S = .46, F = .36, lo = Math.ceil(H * .1 / cell), hi = N - lo, main = new Uint8Array(n * n), g = new Float32Array(n * n).fill(Infinity);
    const NB = [1, -1, n, -n, n + 1, -n - 1, n - 1, 1 - n], D = [1, 1, 1, 1, 1.414, 1.414, 1.414, 1.414].map(v => v * cell), inn = i => { const k = i % n, j = (i - k) / n; return k >= lo && k <= hi && j >= lo && j <= hi; };
    const q = [Math.round((this.home.z + H) / cell) * n + Math.round((this.home.x + H) / cell)]; main[q[0]] = 1;
    while (q.length) { const u = q.pop(); for (let d = 0; d < 8; d++) { const v = u + NB[d]; if (!main[v] && h[u] - h[v] <= S * D[d] && h[v] - h[u] <= .62 * D[d] && inn(v)) { main[v] = 1; q.push(v); } } }
    // main: үйге жаяу жетуге болатын төбелер (өрге 46%, ылдиға 62%-тен тік емес). Қалғаны шұңқыр: шығатын жатық жол жасалады
    let cur = []; for (let i = 0; i < n * n; i++) if (main[i] && (!main[i + 1] || !main[i - 1] || !main[i + n] || !main[i - n])) { g[i] = h[i]; cur.push(i); }
    while (cur.length) { const next = []; for (const u of cur) for (let d = 0; d < 8; d++) { const v = u + NB[d]; if (main[v] || !inn(v)) continue; const c = Math.max(h[v], g[u] - F * D[d]); if (c < g[v] - .02) { g[v] = c; next.push(v); } } cur = next; }
    let m = 0; for (let i = 0; i < n * n; i++) if (!main[i] && g[i] < Infinity && g[i] > h[i] + .02) { h[i] = g[i]; m++; } this.filled = m;
  }
  // тік жерлерді жатықтау: сирек қалдырылған жарқабақтардан басқа беткей M еңістен аспайды
  soften(M) {
    const { N, cell, h, L } = this, n = N + 1, blur = R => { const t = new Float32Array(n * n), o = new Float32Array(n * n); for (let j = 0; j < n; j++) { let s = 0; const r = j * n; for (let k = -R; k <= R; k++) s += h[r + clamp(k, 0, N)]; for (let k = 0; k < n; k++) { t[r + k] = s / (2 * R + 1); s += h[r + Math.min(N, k + R + 1)] - h[r + Math.max(0, k - R)]; } } for (let k = 0; k < n; k++) { let s = 0; for (let j = -R; j <= R; j++) s += t[clamp(j, 0, N) * n + k]; for (let j = 0; j < n; j++) { o[j * n + k] = s / (2 * R + 1); s += t[Math.min(N, j + R + 1) * n + k] - t[Math.max(0, j - R) * n + k]; } } return o; };
    for (const R of [16, 10, 6]) { const b = blur(R), g = new Float32Array(n * n); for (let j = 1; j < N; j++) for (let k = 1; k < N; k++) { const i = j * n + k; g[i] = Math.hypot(h[i + 1] - h[i - 1], h[i + n] - h[i - n]) / (2 * cell); } /* салмақтың өзі де жұмсарады */ const h0 = h.slice(); h.set(g); const gw = blur(R >> 1); h.set(h0); for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) { const x = k * cell, z = j * cell, cl = smooth(.34, .5, noise2(x * .011 + L.seed, z * .011 - 7)), e = Math.max(Math.abs(k / N * 2 - 1), Math.abs(j / N * 2 - 1)); h[i] = lerp(h[i], b[i], smooth(M * .55, M * 1.25, gw[i]) * (1 - cl) * (1 - smooth(.86, .95, e))); } }
  }
  // d метр алға қарағандағы еңіс: + өрге, − ылдиға
  rise(x, z, ux, uz, d = 1.3) { return (this.hAt(x + ux * d, z + uz * d) - this.hAt(x, z)) / d; }
  nearRiverY(x, z) { let b = 1e9, y = 0; this.riverPts.forEach((p, i) => { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; y = this.riverY[i]; } }); return y; }
  grid(a, x, z) { const { N, cell, H } = this, fx = clamp((x + H) / cell, 0, N - .001), fz = clamp((z + H) / cell, 0, N - .001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, n = N + 1, k = j * n + i; return u + v < 1 ? a[k] + (a[k + 1] - a[k]) * u + (a[k + n] - a[k]) * v : a[k + n + 1] + (a[k + n] - a[k + n + 1]) * (1 - u) + (a[k + 1] - a[k + n + 1]) * (1 - v); }
  hAt(x, z) { return this.grid(this.h, x, z); }
  rd(x, z) { return this.grid(this.roadD, x, z); }
  wd(x, z) { return this.grid(this.waterD, x, z); }
  grad(x, z, o = { x: 0, z: 0 }) { const e = this.cell; o.x = (this.hAt(x + e, z) - this.hAt(x - e, z)) / (2 * e); o.z = (this.hAt(x, z + e) - this.hAt(x, z - e)) / (2 * e); return o; }
  terrain() {
    const { N, cell, H, L } = this, n = N + 1, h = this.h, W = this.splat = new Float32Array(n * n * 4), Nn = this.nrm = new Float32Array(n * n * 3);
    for (let j = 0, i = 0; j < n; j++) for (let k = 0; k < n; k++, i++) {
      const l = h[j * n + Math.max(0, k - 1)], r = h[j * n + Math.min(N, k + 1)], u = h[Math.max(0, j - 1) * n + k], d = h[Math.min(N, j + 1) * n + k]; const gx = (l - r) / (2 * cell), gz = (u - d) / (2 * cell), q = 1 / Math.hypot(gx, 1, gz); Nn[i * 3] = gx * q; Nn[i * 3 + 1] = q; Nn[i * 3 + 2] = gz * q;
      const x = k * cell, z = j * cell, nz = noise2(x * .035, z * .035) * .5 + noise2(x * .12, z * .12) * .3, sl = Math.hypot(gx, gz);
      let rock = smooth(L.biome === 'canyon' ? .5 : .72, L.biome === 'canyon' ? .85 : 1.05, sl + nz * .3), road = (1 - smooth(1.6, 4.2, this.roadD[i] + nz * 2.4)) * (1 - rock * .7), dry = smooth(.12, .5, noise2(x * .017 + 40, z * .017) + nz * .5) * (1 - rock); if (this.waterD[i] < 9 && !L.ice) dry = Math.max(dry, .5);
      const hy = (x - H - this.home.x), hz = (z - H - this.home.z), hd = Math.hypot(hy, hz); road = Math.max(road, .75 * (1 - smooth(12, 30, hd + nz * 12)));
      W[i * 4] = Math.max(0, 1 - rock - dry); W[i * 4 + 1] = dry * (1 - road); W[i * 4 + 2] = rock; W[i * 4 + 3] = road;
    }
    // қолмен салынғандай текстура (бояу дағы)
    const tex = canvasTex(512, 512, (g, w) => { const im = g.createImageData(w, w), P = (x, y, f) => { const a = x / w * TAU, b = y / w * TAU; return noise3(Math.cos(a) * f + 9, Math.sin(a) * f + Math.cos(b) * f, Math.sin(b) * f); }; for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4; const a = P(x, y, 5), b = P(x, y, 15), c = P(x + 40 * a, y, 32); im.data[i] = 128 + a * 60 + b * 50 + c * 18; const s = P(x, y * 1, 9) + .4 * b; im.data[i + 1] = 255 * smooth(-.1, .22, s) * .7 + 40 + c * 30; im.data[i + 2] = 128 + c * 90 + b * 30; im.data[i + 3] = 255; } g.putImageData(im, 0, 0); }, { repeat: true, srgb: false }); tex.generateMipmaps = true; tex.anisotropy = 4;
    const p = this.pal, V = c => { const q = hex(c); return new THREE.Vector3(...q); };
    const m = this.tmat = new THREE.MeshStandardMaterial({ roughness: .95 }); const U = { tD: { value: tex }, tG: { value: GTEX }, cB: { value: V(p.base) }, cB2: { value: V(p.base2) }, cD: { value: V(p.dry) }, cR: { value: V(p.rock) }, cP: { value: V(p.road) }, uTime: shared.uTime, uMoonDir: shared.uMoonDir, uMoonI: shared.uMoonI, uRim: shared.uRim };
    const snow = L.biome === 'winter', lb = snow ? 4 : L.skin === 'qum' ? 1 : 0, ld = snow ? 4 : 1, mn = i => gmean[i].toFixed(3);
    m.onBeforeCompile = s => {
      Object.assign(s.uniforms, U);
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 splat; varying vec4 vS; varying vec3 vW; varying vec3 vWN;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvS=splat; vW=position; vWN=normal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec4 vS; varying vec3 vW; varying vec3 vWN; uniform sampler2D tD; uniform sampler2DArray tG; vec2 gN; vec3 gR; float dF; uniform vec3 cB,cB2,cD,cR,cP,uMoonDir,uRim; uniform float uTime,uMoonI; float gB; ${GLNOISE}`)
        .replace('#include <color_fragment>', `
        vec3 t1=texture2D(tD,vW.xz*.11).rgb, t2=texture2D(tD,vW.xz*.021).rgb, t3=texture2D(tD,vec2(vW.x+vW.z,vW.y*1.6)*.045).rgb;
        vec4 w=vS+vec4(t1.r-.5,t1.b-.45,t3.g-.5,t1.g-.55)*.55*step(.02,vS); w=max(w,0.); w=pow(w,vec4(3.)); w/=max(dot(w,vec4(1.)),1e-6);
        vec2 q1=vW.xz*.36, q2=vec2(vW.x*.8+vW.z*.6,vW.z*.8-vW.x*.6)*.137; dF=smoothstep(60.,8.,vFogDepth);
        vec3 g0=texture(tG,vec3(q1,${lb}.)).rgb, g0b=texture(tG,vec3(q2,${lb}.)).rgb, g1=texture(tG,vec3(q1.yx*.83,${ld}.)).rgb, g2=vec3(.5,.5,${mn(2)}), g3=texture(tG,vec3(q1*1.25,3.)).rgb;
        gR=vec3(0.); if(w.z>.02){ vec3 aw=pow(abs(normalize(vWN)),vec3(4.)); aw/=aw.x+aw.y+aw.z; vec3 ra=texture(tG,vec3(vW.zy*.19,2.)).rgb, rb=texture(tG,vec3(vW.xy*.19,2.)).rgb, rc=texture(tG,vec3(vW.xz*.19,2.)).rgb; g2.b=dot(aw,vec3(ra.b,rc.b,rb.b)); gR=vec3(0.,ra.y-.5,ra.x-.5)*aw.x+vec3(rb.x-.5,rb.y-.5,0.)*aw.z+vec3(rc.x-.5,0.,.5-rc.y)*aw.y; gR*=w.z*2.4; }
        vec3 cb=mix(cB,cB2,clamp(t2.r*1.6-.3,0.,1.))*(.86+.28*t1.r)*mix(1.,g0.b/${mn(lb)},.85)*mix(1.,g0b.b/${mn(lb)},.45);
        vec3 cd=${snow ? 'mix(cB2,cD,smoothstep(.42,.78,t1.b*.6+t2.b*.5)*.55)' : 'mix(cD,cB,t1.b*.5)'}*(.85+.3*t1.b)*mix(1.,g1.b/${mn(ld)},.8);
        float strat=${L.terrace ? 'smoothstep(.3,.7,n2(vec2(vW.y*1.1+t2.r*2.,3.)))' : 't2.g'};
        vec3 cr=mix(cR*.7,cR*1.2,t3.g*.6+.4*strat)*mix(1.,g2.b/${mn(2)},.75); ${snow ? 'cr=mix(cr,cB,smoothstep(.55,.85,vWN.y+t3.g*.25));' : ''}
        vec3 cp=mix(cP*.8,cP*1.12,t1.r)*mix(1.,g3.b/${mn(3)},.9);
        vec3 al=cb*w.x+cd*w.y+cr*w.z+cp*w.w; gB=w.x+w.y*.6; gN=((g0.xy-.5)*w.x*${snow ? '1.2' : '.7'}+(g0b.xy-.5)*w.x*.5+(g1.yx-.5)*w.y+(g3.xy-.5)*w.w*1.1)*2.;
        diffuseColor.rgb=al;`)
        .replace('#include <normal_fragment_maps>', `{ vec3 wn=normalize(vWN+(vec3(gN.x,0.,-gN.y)+gR)*(.25+.55*dF)); normal=normalize((viewMatrix*vec4(wn,0.)).xyz); }`)
        .replace('#include <opaque_fragment>', `${snow ? `{ vec3 V=normalize(cameraPosition-vW); float dd=vFogDepth; vec2 g=vW.xz*22.; float r=h21(floor(g)); vec2 c=fract(g)-.5; float tw=pow(max(0.,sin(r*90.+uTime*.8+dot(V,vec3(31.,17.,23.)))),24.); outgoingLight+=vec3(.75,.85,1.)*tw*step(.93,r)*smoothstep(.32,.0,length(c))*smoothstep(22.,3.,dd)*gB*1.4*uMoonI;
          vec3 hv=normalize(V+uMoonDir); outgoingLight+=vec3(.55,.68,1.)*pow(max(dot(normalize(vWN),hv),0.),26.)*.16*uMoonI*gB; }` : ''}
          { float rf=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),4.); outgoingLight+=uRim*rf*.25*(.2+diffuseColor.rgb); }\n#include <opaque_fragment>`);
    };
    this.chunks = []; const C = 48, cn = N / C; this.CS = C;
    for (let j = 0; j < cn; j++) for (let i = 0; i < cn; i++) { const x = (i + .5) * C * cell - H, z = (j + .5) * C * cell - H; const mesh = new THREE.Mesh(undefined, m); mesh.receiveShadow = true; mesh.matrixAutoUpdate = false; this.group.add(mesh); this.chunks.push({ i, j, x, z, mesh, geo: {}, lod: -1 }); }
    for (const c of this.chunks) { c.mesh.geometry = this.chunkGeo(c, 8); c.lod = 8; }
  }
  chunkGeo(c, st) {
    if (c.geo[st]) return c.geo[st]; const { N, cell, H, CS } = this, n = N + 1, m = CS / st, P = [], Nn = [], S = [], I = [], v = m + 1;
    const put = (k, j, dy) => { const i = j * n + k; P.push(k * cell - H, this.h[i] - dy, j * cell - H); Nn.push(this.nrm[i * 3], this.nrm[i * 3 + 1], this.nrm[i * 3 + 2]); S.push(this.splat[i * 4], this.splat[i * 4 + 1], this.splat[i * 4 + 2], this.splat[i * 4 + 3]); };
    for (let j = 0; j <= m; j++) for (let i = 0; i <= m; i++) put(c.i * CS + i * st, c.j * CS + j * st, 0);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const a = j * v + i; I.push(a, a + v, a + 1, a + 1, a + v, a + v + 1); }
    const sk = (f, flip) => { const b = P.length / 3; for (let i = 0; i <= m; i++) { const [x, z] = f(i); put(c.i * CS + x * st, c.j * CS + z * st, 0); put(c.i * CS + x * st, c.j * CS + z * st, 2.5 + st * 2.4); } for (let i = 0; i < m; i++) { const a = b + i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3, a, a + 1, a + 2, a + 1, a + 3, a + 2); } }; /* етек екі жағынан да көрінеді: тігістен аспан көрінбейді */
    sk(i => [i, 0], true); sk(i => [i, m], false); sk(i => [0, i], false); sk(i => [m, i], true);
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(Nn, 3)); g.setAttribute('splat', new THREE.Float32BufferAttribute(S, 4)); g.setIndex(I); g.computeBoundingSphere(); return c.geo[st] = g;
  }
  lod(x, z, all) { let made = 0; for (const c of this.chunks) { const d = Math.max(Math.abs(c.x - x), Math.abs(c.z - z)), w = d < 100 * this.q.lod ? 1 : d < 230 ? 3 : 8; if (w !== c.lod) { if (!c.geo[w] && made > 0 && !all) continue; if (!c.geo[w]) made++; c.mesh.geometry = this.chunkGeo(c, w); c.lod = w; } } }

  /* --- соқтығыс --- */
  addCol(x, z, r, h = 9, o) { const k = (Math.floor(x / 8) + 500) * 1000 + Math.floor(z / 8) + 500; let a = this.cols.get(k); if (!a) this.cols.set(k, a = []); const c = { x, z, r, h, ...o }; a.push(c); return c; }
  addSeg(x1, z1, x2, z2, o = {}) { const s = { x1, z1, x2, z2, r: .15, ...o }; this.segs.push(s); return s; }
  near(x, z, r, f) { const a = Math.floor((x - r - 3) / 8), b = Math.floor((x + r + 3) / 8), c = Math.floor((z - r - 3) / 8), d = Math.floor((z + r + 3) / 8); for (let i = a; i <= b; i++) for (let j = c; j <= d; j++) { const l = this.cols.get((i + 500) * 1000 + j + 500); if (l) for (const q of l) f(q); } }
  collide(p, r, o = {}) {
    let hit = false; this.near(p.x, p.z, r, c => { const dx = p.x - c.x, dz = p.z - c.z, d = Math.hypot(dx, dz), m = r + c.r; if (d < m && d > 1e-4) { p.x += dx / d * (m - d); p.z += dz / d * (m - d); hit = true; } });
    for (const s of this.segs) { if (s.open) continue; if (Math.abs(p.x - (s.x1 + s.x2) / 2) > 30 || Math.abs(p.z - (s.z1 + s.z2) / 2) > 30) continue; const vx = s.x2 - s.x1, vz = s.z2 - s.z1, t = clamp(((p.x - s.x1) * vx + (p.z - s.z1) * vz) / (vx * vx + vz * vz)), dx = p.x - s.x1 - vx * t, dz = p.z - s.z1 - vz * t, d = Math.hypot(dx, dz), m = r + s.r; if (d < m) { const k = d > 1e-4 ? (m - d) / d : 0; p.x += dx * k; p.z += dz * k; hit = true; } }
    const lim = this.H * .93; p.x = clamp(p.x, -lim, lim); p.z = clamp(p.z, -lim, lim); return hit;
  }

  /* --- ғимараттар --- */
  mesh(b, mat, x, y, z) { const m = new THREE.Mesh(b.geo(), mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; this.group.add(m); return m; }
  buildings() {
    const win = this.L.biome === 'winter', W = this.mat = toon({ rough: .86, noise: 7, amp: .09, rim: .7, snow: win ? '.62,.86' : false, side: 2 }), E = this.em = new THREE.MeshBasicMaterial({ vertexColors: true, side: 2 }), H = this.home, S = hex(0xd5e0f2);
    this.woodM = W;
    const wd1 = hex(0x6d4a32), wd2 = hex(0x8a6243), warm = [3.4, 1.75, .55];
    const rot = Math.atan2(this.roadPts[0].at(-14)[0] - H.x, this.roadPts[0].at(-14)[1] - H.z), hf = this.homeF = { rot, c: Math.cos(rot), s: Math.sin(rot) }; // +z — жол жақ
    const g = this.toHome = (x, z) => [H.x + x * hf.c + z * hf.s, H.z - x * hf.s + z * hf.c];
    // --- заманауи ауыл үйі ---
    const b = new Builder(), e = new Builder(), w = new Builder(); for (const q of [b, e, w]) q.push(0, 0, 0, rot);
    const wall = hex(0xd9cbb2), wall2 = hex(0xb3543a), roof = hex(win ? 0x7a2f2b : this.L.biome === 'forest' ? 0x2f5b73 : 0x7a3a2a), plast = hex(0xeef1f2), hx = -15, hz = -13; b.push(hx, 0, hz); e.push(hx, 0, hz);
    put(b, 'house'); put(e, 'houseE'); this.smoke(hx + 3.6, 8.3, hz - 1.1); this.lamp(hx + 1.45, 2.85, hz + 5.1, 26, 16);
    b.pop(); e.pop();
    // жеңіл көлік (ескі «жолтанбас»)
    const car = (B, x, z, ry, n = 'car') => put(B, n, x, .02, z, ry);
    car(b, -5, -5, .4); this.colBox(-5, -5, 2, 4, .4);
    // --- ҚОРА ---
    const pw = 16, pl = 13, px = 11, pz = -9; this.pen = { x: px, z: pz, w: pw, l: pl, gate: 4.2 };
    const rail = (x1, z1, x2, z2) => { const d = Math.hypot(x2 - x1, z2 - z1), n = Math.round(d / 2.3), a = Math.atan2(x2 - x1, z2 - z1); for (let i = 0; i <= n; i++) { const t = i / n, k = .85 + this.R() * .3; put(w, 'post', lerp(x1, x2, t), 0, lerp(z1, z2, t), this.R() * 6, [1, .95 + this.R() * .12, 1], [k, k, k]); } for (let i = 0; i < n; i++) { const t = (i + .5) / n, k = .85 + this.R() * .3; put(w, 'rail', lerp(x1, x2, t), (this.R() - .5) * .05, lerp(z1, z2, t), a + (this.R() > .5 ? Math.PI : 0), [1, 1, d / n], [k, k, k]); } const A = g(x1, z1), B = g(x2, z2); this.addSeg(A[0], A[1], B[0], B[1]); };
    const X0 = px - pw / 2, X1 = px + pw / 2, Z0 = pz - pl / 2, Z1 = pz + pl / 2, G0 = px - 2.1, G1 = px + 2.1; rail(X0, Z0, X1, Z0); rail(X0, Z0, X0, Z1); rail(X1, Z0, X1, Z1); rail(X0, Z1, G0, Z1); rail(G1, Z1, X1, Z1);
    rail(G0, Z1, G0 - 4, Z1 + 6); rail(G1, Z1, G1 + 4, Z1 + 6); // бағыттаушы қанат
    { const A = g(G0, Z1), B = g(G1, Z1); this.gateSeg = this.addSeg(A[0], A[1], B[0], B[1], { open: true, r: .2 }); const c = g(px, Z1); this.gate = new THREE.Vector3(c[0], H.y, c[1]); const cc = g(px, pz - 1.5); this.penC = new THREE.Vector3(cc[0], H.y, cc[1]); const V = (x, z) => { const q = g(x, z); return new THREE.Vector3(q[0], H.y, q[1]); }; this.fun = V(px, Z1 + 8.5); this.funL = V(px - 8, Z1 + 9); this.funR = V(px + 8, Z1 + 9); }
    { this.gateM = new THREE.Mesh(geo('gate'), W); this.gateM.castShadow = true; const c = g(G0, Z1); this.gateM.position.set(c[0], H.y, c[1]); this.gateM.rotation.y = rot - 1.9; this.group.add(this.gateM); }
    for (const s of [-1, 1]) { w.box(px + s * 2.25, 1.7, Z1, .28, 3.5, .28, wd1, { b: .05 }); } w.box(px, 3.35, Z1, 5.4, .26, .3, wd2, { b: .06 }); if (win) w.blob(px, 3.5, Z1, 2.7, .1, .18, S, { d: 2 });
    { b.box(px - 1.9, 2.7, Z1 + .3, .05, .3, .05, hex(0x222222)); e.blob(px - 1.9, 2.5, Z1 + .3, .12, .15, .12, [6, 3, .9], { d: 2, a: 0 }); this.lamp(px - 1.9, 2.5, Z1 + .8, 24, 15); }
    // бастырма (сарай)
    put(w, 'shed', px, 0, Z0 + 2);
    // пішен, арба, шам бағаны, сым
    const hay = (B, x, z, s) => put(B, 'hay', x, 0, z, x * 7, s); for (const [x, z, y, r] of [[20.6, -1.4, 0, .2], [20.4, -2.9, 0, .1], [20.5, -2.1, 1.08, .3], [27.5, -3.2, 0, 1.2]]) put(w, 'bale', x, y, z, r); { const c = g(20.5, -2.1); this.addCol(c[0], c[1], 1.3); } hay(w, 23, -4, 1.1); hay(w, 25.5, -8.5, .9); for (const [x, z, r] of [[23, -4, 2.1], [25.5, -8.5, 1.7]]) { const c = g(x, z); this.addCol(c[0], c[1], r); }
    this.cart(w, 1, 5, 2.2, S, win); { const c = g(1, 5); this.addCol(c[0], c[1], 1.5); }
    const well = (B, x, z) => put(B, 'well', x, 0, z); well(w, -2.5, -16); { const c = g(-2.5, -16); this.addCol(c[0], c[1], 1.2); }
    // аула қоршауы (штакет) + көше шамы
    const pick = (x1, z1, x2, z2) => { const d = Math.hypot(x2 - x1, z2 - z1), n = Math.round(d / .36), a = Math.atan2(x2 - x1, z2 - z1), c1 = hex(0x4f7f96); for (let i = 0; i <= n; i++) { const t = i / n; put(b, 'pick', lerp(x1, x2, t), .06, lerp(z1, z2, t), a + Math.PI / 2, [2.6, 1 + (i % 2) * .07, 1.1], i % 7 === 3 ? [.8, .8, .8] : [.62, .86, 1]); } for (const y of [.35, .9]) b.box((x1 + x2) / 2, y, (z1 + z2) / 2, .06, .09, d, c1, { ry: a, b: .02 }); const A = g(x1, z1), B = g(x2, z2); this.addSeg(A[0], A[1], B[0], B[1]); }; pick(-25, 1, -13, 1); pick(-9, 1, -7.6, 1); pick(-25, 1, -25, -21); pick(-25, -21, -5, -21);
    b.cyl([-7.4, 0, 2.2], [-7.4, 6.2, 2.2], .1, .07, hex(0x83878f), 10); b.box(-7.4, 6.2, 2.7, .12, .1, 1.2, hex(0x83878f)); e.box(-7.4, 6.12, 3.2, .26, .08, .5, [7, 4.6, 2.2], { flat: 1 }); this.lamp(-7.4, 5.9, 3.2, 40, 26, true);
    this.colBox(hx, hz, 13.4, 9.4, 0); this.colBox(hx + 2.3, hz + 5.8, 3.4, 2.4, 0, .5); this.colBox(px, Z0 + .2, 16, .6, 0);
    this.mesh(b, W, H.x, H.y, H.z); this.mesh(w, this.woodM, H.x, H.y, H.z); const em = this.mesh(e, E, H.x, H.y, H.z); em.castShadow = false;
    // көрші ауыл үйлері
    for (const [x, z, r, c] of [[-34, 14, .7, 0xcdb58c], [36, 10, -.6, 0xaebccb], [-44, -16, 1.5, 0xc99a78], [40, -20, -1.4, 0xd8d3c4]]) { const q = g(x, z), y = this.hAt(q[0], q[1]) - .3, B = new Builder(), Em = new Builder(); B.push(0, 0, 0, rot + r); Em.push(0, 0, 0, rot + r); { const k = hex(c), n = B.P.length; put(B, 'nhouse'); for (let i = n; i < B.C.length; i += 3) if (Math.abs(B.C[i] - B.C[i + 1]) < .012 && Math.abs(B.C[i] - B.C[i + 2]) < .1 && B.C[i] > .2) for (let m = 0; m < 3; m++) B.C[i + m] *= k[m] * 1.35; } put(Em, 'nhouseE'); const lit = this.R() > .35; this.mesh(B, W, q[0], y, q[1]); if (lit) this.mesh(Em, E, q[0], y, q[1]).castShadow = false; else this.mesh(Em, W, q[0], y, q[1]).material = this.darkM ||= new THREE.MeshBasicMaterial({ color: 0x0c1220 }); this.addCol(q[0], q[1], 5.4); }
    // электр бағандары — үйге апаратын белгі (соңғы ~250 м)
    { const r = this.roadPts[0], P = new Builder(), pts = []; for (let i = r.length - 6; i > r.length - 62 && i > 0; i -= 9) { const p = r[i], q = r[i - 1], a = Math.atan2(q[0] - p[0], q[1] - p[1]), x = p[0] + Math.cos(a) * 7, z = p[1] - Math.sin(a) * 7, y = this.hAt(x, z); P.push(x, y, z, a); put(P, 'pole'); P.pop(); this.addCol(x, z, .25); pts.push([x, y, z, a]); } for (let i = 1; i < pts.length; i++) for (const s of [-.8, .8]) { const f = p => new THREE.Vector3(p[0] + Math.cos(p[3]) * s, p[1] + 7.35, p[2] - Math.sin(p[3]) * s), A = f(pts[i - 1]), B = f(pts[i]); let l = A; for (let k = 1; k <= 6; k++) { const t = k / 6, c = A.clone().lerp(B, t); c.y -= Math.sin(t * Math.PI) * 1.1; P.cyl(l.toArray(), c.toArray(), .018, .018, hex(0x15161c), 4, false); l = c; } } this.mesh(P, W, 0, 0, 0); }
    for (const p of this.pois) this.poi(p, wd1, wd2, S, win, hay, well, car);
  }
  colBox(x, z, w, l, ry, dr = 0) { // үй маңындағы төртбұрыш (жергілікті)
    const c = Math.cos(ry), s = Math.sin(ry), P = [[-w / 2, -l / 2], [w / 2, -l / 2], [w / 2, l / 2], [-w / 2, l / 2]].map(([a, b]) => this.toHome(x + a * c + b * s, z - a * s + b * c)); for (let i = 0; i < 4; i++) { const a = P[i], b = P[(i + 1) % 4]; this.addSeg(a[0], a[1], b[0], b[1], { r: .25, wall: !dr }); }
  }
  cart(B, x, z, ry) { put(B, 'cart', x, 0, z, ry); }
  loot(x, z, kind, n = 1) { this.items.push({ x, z, y: this.hAt(x, z), kind, n, got: false }); }
  poi(p, a, c, S, win, hay, well, car) {
    const B = new Builder(), W2 = new Builder(), Em = new Builder(), y = this.hAt(p.x, p.z), ry = this.R() * TAU, dirR = this.nearRoadDir(p.x, p.z), near = (x, z) => { const cs = Math.cos(dirR), s = Math.sin(dirR); return [p.x + x * cs + z * s, p.z - x * s + z * cs]; };
    for (const q of [B, W2, Em]) q.push(0, 0, 0, dirR); p.y = y;
    if (p.t === 'cairn') { put(B, 'cairn'); this.addCol(p.x, p.z, .8); if (this.R() > .45) this.loot(...near(1.3, .4), ['ammo', 'shell', 'meat'][this.R() * 3 | 0], 4); }
    if (p.t === 'mill') { const h = 9; put(B, 'mill'); const m = new THREE.Mesh(geo('millF'), this.mat); m.castShadow = true; const q = near(0, .95); m.position.set(q[0], y + h + .85, q[1]); m.rotation.y = dirR; this.group.add(m); this.spin.push(m); this.addCol(p.x, p.z, 2.1); this.loot(...near(2.8, 1.5), 'ammo', 5); this.loot(...near(-2.8, 1.5), 'med', 1); }
    if (p.t === 'hut') { const D = 5.2; put(B, 'hut'); put(Em, 'hutE'); const l = near(3.2, D / 2 + 1.6); Em.blob(3.2, 2.2, D / 2 + 1.6, .11, .14, .11, [6, 3, .9], { d: 2, a: 0 }); this.lampW(l[0], y + 2.2, l[1], 18, 12); const q = near(-2, -.8); this.smokes.push([q[0], y + 5.6, q[1]]); for (const [x, z] of [[-3, 0], [-1, 0], [1, 0], [3, 0], [-2, 1.6], [2, 1.6], [0, 1.6], [-2, -1.6], [2, -1.6], [0, -1.6]]) { const v = near(x, z); this.addCol(v[0], v[1], 1.35); } this.loot(...near(4.6, 3.8), 'shell', 6); this.loot(...near(-4.8, 3.4), 'med', 1); this.loot(...near(5.2, 1.4), 'fuel', 1); this.loot(...near(-5, .6), 'flare', 1); }
    if (p.t === 'yurt') { put(B, 'yurt'); put(Em, 'yurtE'); { const q = near(4.6, 3); this.addCol(q[0], q[1], .75); } const l = near(4.6, 3); this.fires.push({ x: l[0], y: y + .2, z: l[1], lit: 1e9, poi: p }); this.addCol(p.x, p.z, 3.3); this.loot(...near(5.5, 4.4), 'med', 1); this.loot(...near(-3.9, 2.4), 'ammo', 6); this.loot(...near(3.4, 4.6), 'meat', 2); }
    if (p.t === 'fire') { put(B, 'camp2'); this.addCol(p.x, p.z, .5); this.fires.push({ x: p.x, y: y + .15, z: p.z, lit: 0, poi: p }); this.loot(...near(-1.8, .5), ['ammo', 'shell', 'fuel'][this.R() * 3 | 0], 2); }
    if (p.t === 'mazar') { put(B, 'mazar'); this.addCol(p.x, p.z, 3.2); this.loot(...near(0, 4.6), 'flare', 1); this.loot(...near(2.6, 4.2), 'shell', 4); }
    if (p.t === 'hay') { hay(W2, 0, 0, 1.2); hay(W2, 3.4, 1.8, .95); this.cart(W2, -4, 1, .7, S, win); this.addCol(p.x, p.z, 2.2); let q = near(3.4, 1.8); this.addCol(q[0], q[1], 1.8); q = near(-4, 1); this.addCol(q[0], q[1], 1.5); this.loot(...near(.6, 3.6), 'meat', 2); this.loot(...near(-2, 3), 'ammo', 3); }
    if (p.t === 'well') { well(W2, 0, 0); this.addCol(p.x, p.z, 1.2); this.loot(...near(1.9, .8), 'med', 1); }
    if (p.t === 'wreck') { car(B, 0, 0, .5, 'wreck'); this.addCol(p.x, p.z, 1.8); this.loot(...near(2.2, 1.6), 'fuel', 1); this.loot(...near(-2, 2), 'shell', 4); }
    if (p.t === 'cave') { /* жартас үңгір: боранда пана, ішінде ошақ */ { const r = mixC(hex(this.pal.rock), hex(0x7d7466), .45), l = (r[0] + r[1] + r[2]) / 3; put(B, 'cave', 0, 0, 0, 0, 1, win ? null : r.map(v => lerp(1, v / l, .8))); } put(B, 'camp2', 0, 0, .6); for (let i = 0; i < 15; i++) { const a = .86 + i / 14 * (TAU - 1.72), q = near(Math.sin(a) * 7.1, Math.cos(a) * 6.2 - .5); this.addCol(q[0], q[1], 1.55, 6); } const f = near(0, .6), c = { x: p.x, z: p.z, cx: f[0], cz: f[1], poi: p }; this.addCol(f[0], f[1], .5); this.caves.push(c); this.fires.push({ x: f[0], y: y + .15, z: f[1], lit: 0, poi: p, cave: c }); this.loot(...near(-2.6, -1.4), 'wood', 4); this.loot(...near(2.9, -1.2), ['ammo', 'med', 'meat'][this.R() * 3 | 0], 2); }
    for (const [q, m] of [[B, this.mat], [W2, this.woodM], [Em, this.em]]) if (q.P.length) { const r = this.mesh(q, m, p.x, y, p.z); if (m === this.em) r.castShadow = false; }
  }
  nearRoadDir(x, z) { let b = 1e9, a = 0; for (const r of this.roadPts) for (const p of r) { const d = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (d < b) { b = d; a = Math.atan2(p[0] - x, p[1] - z); } } return a; }
  lamp(x, y, z, i, r, s) { const g = this.toHome(x, z); this.lampW(g[0], this.home.y + y, g[1], i, r, s); }
  lampW(x, y, z, i, r, street) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, color: 0xff9a3c, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, opacity: .55, fog: false })); s.scale.setScalar(street ? 7 : 4.5); s.position.set(x, y, z); this.group.add(s); this.lights.push({ p: new THREE.Vector3(x, y, z), i, r, s }); }
  smoke(x, y, z) { const g = this.toHome(x, z); this.smokes.push([g[0], this.home.y + y, g[1]]); }

  /* --- өсімдік --- */
  flora() {
    const { L, R, H } = this, P = this.pal, win = L.biome === 'winter', F = this.floraL = { spruce: [], leaf: [], leafA: [], leafB: [], rock0: [], rock1: [], bush: [], reed: [], log: [] }, skin = L.skin || L.biome;
    const step = 6.2; for (let z = -H * .97; z < H * .97; z += step) for (let x = -H * .97; x < H * .97; x += step) {
      const X = x + (R() - .5) * step, Z = z + (R() - .5) * step, r1 = R(), r2 = R(), r3 = R(), hd = Math.hypot(X - this.home.x, Z - this.home.z); if (hd < 36 || Math.hypot(X - this.start.x, Z - this.start.z) < 16) continue; const rd = this.rd(X, Z), wd = this.wd(X, Z); const lkD = L.ice ? 99 : wd; if (rd >= 5 && lkD > 7.2 && lkD < 15 && r1 < .75) { for (let i = 0; i < 3; i++) { const u = X + (hash2(X + i, Z) - .5) * 5, v = Z + (hash2(X, Z + i) - .5) * 5, q = this.wd(u, v); if (q > 6.6 && q < 13) F.reed.push([u, this.hAt(u, v) - .08, v, .8 + r2 * .7, r3 * 30 + i, r2]); } } if (rd < 5 || wd < 8) continue; let bad = false; for (const p of this.pois) if (Math.hypot(X - p.x, Z - p.z) < p.r + 1) bad = true; if (bad) continue;
      const y = this.hAt(X, Z), g = this.grad(X, Z), sl = Math.hypot(g.x, g.z), den = noise2(X * .009 + 5, Z * .009 - 8) + .35 * noise2(X * .03, Z * .03);
      const forest = L.biome === 'forest' ? smooth(-.28, .3, den) * .62 : L.biome === 'winter' ? smooth(.25, .6, den) * .3 + .012 : smooth(.2, .55, den) * .14 + .015;
      if (r1 < forest && sl < 1.05) { const s = .75 + r2 * .75, k = r3 < L.spruce ? 'spruce' : 'leaf'; const it = [X, y - .15, Z, s, r3 * 40, r2]; F[k].push(it); if (k === 'leaf') F[r2 * 97 % 1 > .5 ? 'leafA' : 'leafB'].push(it); this.addCol(X, Z, .32 * s, 9, { tree: s * (k === 'spruce' ? 2.1 : 1) }); }
      else if (r1 > 1 - .016 * L.rocks * (1 + sl * 5)) { const s = .5 + r2 * r2 * 2.6; F[r3 > .5 ? 'rock0' : 'rock1'].push([X, y - s * .2, Z, s, r3 * 30, r2]); if (s > .7) this.addCol(X, Z, s * .85, s); }
      else if (r1 > .925 && r1 < .93 && sl < .3 && L.trees > .15 && skin !== 'qum') { F.log.push([X, y, Z, .8 + r2 * .5, r3 * 30, r2]); this.addCol(X, Z, .7, .5); } else if (r1 > .93 && sl < .7) F.bush.push([X, y - .05, Z, .7 + r2 * .8, r3 * 30, r2]);
    }
    const fol = hex(P.fol), tr = hex(P.trunk), snow = win ? hex(0xd5e0f2) : null, h3 = (...a) => a.map(hex), rk = mixC(hex(P.rock), hex(0x7d7466), skin === 'canyon' || skin === 'qum' ? .45 : 0), dk = hex(0x5a3a20);
    // отын: жол маңындағы ағаш түбінде жатады
    { const pick = [], C = [...F.leaf, ...F.spruce, ...F.bush]; for (let i = 0; i < C.length && pick.length < 46; i++) { const o = C[(i * 7919 + 13) % C.length], d = this.rd(o[0], o[2]); if (d < 5 || d > 26 || pick.some(q => Math.hypot(q[0] - o[0], q[2] - o[2]) < 38)) continue; pick.push(o); const a = o[4]; this.loot(o[0] + Math.cos(a) * 1.5, o[2] + Math.sin(a) * 1.5, 'wood', 2 + (i % 2)); } }
    const PL = { winter: [tr, ...h3(0x6b5d55, 0x6b5d55, 0x6b5d55)], forest: [hex(0x8a7460), ...h3(0x4a7d3a, 0x5f9440, 0x7cab4a)], canyon: [tr, ...h3(0xd98a2b, 0xc4602a, 0xe3ad3f)], kol: [hex(0xd9d3c8), ...h3(0xd9962a, 0xe8b93f, 0xc9742a)], qum: [hex(0x8a7058), ...h3(0x7f8a4e, 0x97995a, 0x6d7a45)] }[skin], pf = [tr, ...PL.slice(1), rk, dk], ps = [tr, fol, fol, fol, rk, dk], pb = [tr, ...({ winter: h3(0x5a4334, 0x5a4334, 0x5a4334), forest: h3(0x4d6e37, 0x66853f, 0x3f5e33), canyon: h3(0xb0702f, 0x9b5a32, 0xc4913f), kol: h3(0xb5682c, 0xc98f35, 0x7f8a3c), qum: h3(0x8f8f55, 0xa89a5c, 0x7a7d48) }[skin])], pr = [tr, ...h3(0x7d8a4a, 0xa89a55, 0x8d9a4c), rk, dk], A = (n, p) => flora(n, p, snow);
    const mT = toon({ rough: .95, noise: 4, amp: .16, rim: .9, wind: 'tree', side: 2 }), mR = toon({ rough: .92, noise: 2.6, amp: .28, rim: .8 }), mB = toon({ rough: .95, noise: 6, rim: .6, side: 2 }), mG = toon({ rough: .95, noise: 6, rim: .6, side: 2, wind: 'tree' });
    const T = (k, hi, lo, mat, nN, nF, dN, dF) => { const mk = (g, n, sh) => { if (!g) return null; const m = new THREE.InstancedMesh(g, mat, n); m.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3).fill(1), 3); m.count = 0; m.frustumCulled = false; m.castShadow = sh; m.receiveShadow = sh; this.group.add(m); return m; }; return { k, hi: mk(hi, nN, true), lo: mk(lo, nF, false), nN, nF, dN, dF }; }, q = this.q.veg;
    const lq = this.q.lod, lt = win ? ['bare', 'bare'] : skin === 'qum' ? ['sax', 'sax'] : ['leafA', 'leafB'], G = (n, p) => A(n, p);
    this.inst = [T('spruce', G('spruce', ps), G('spruceL', ps), mT, Math.round(76 * q), Math.round(2600 * q), 36 * lq, 420), T('leafA', G(lt[0], pf), G(lt[0] + 'L', pf), mT, Math.round(40 * q), Math.round(480 * q), 46 * lq, 380), T('leafB', G(lt[1], pf), G(lt[1] + 'L', pf), mT, Math.round(40 * q), Math.round(480 * q), 46 * lq, 380), T('rock0', G('rockA', pf), G('rockAL', pf), mR, 80, 300, 60, 300), T('rock1', G('rockB', pf), G('rockBL', pf), mR, 80, 300, 60, 300), T('bush', win ? G('bushW', pb) : G('bush', pb), null, mB, Math.round(110 * q), 0, 60, 60), T('log', G('log', pf), null, mR, 24, 0, 80, 80)];
    if (F.reed.length) this.inst.push(T('reed', G('reed', pr), null, mG, Math.round(150 * q), 0, 52, 52));
    this.lastV = new THREE.Vector3(1e9, 0, 0);
  }
  // шайқас алаңындағы ағаштарды сиретеді; f жоқ болса, орманды қалпына келтіреді
  clear(f) {
    const F = this.floraL; if (!this.wood) { if (!f) return; this.wood = { F: { ...F }, C: new Map(this.cols) }; } else { Object.assign(F, this.wood.F); this.cols = new Map(this.wood.C); }
    if (f) { for (const k of ['spruce', 'leaf', 'leafA', 'leafB']) F[k] = F[k].filter(o => !f(o[0], o[2])); for (const [k, l] of this.cols) if (l.some(c => c.tree && f(c.x, c.z))) this.cols.set(k, l.filter(c => !(c.tree && f(c.x, c.z)))); } else this.wood = null;
    this.vm = null; this.lastV.set(1e9, 0, 0);
  }
  hash(i) { return hash2(i, 77); }
  // орны бір рет есептеледі; камера артындағы ағаш салынбайды
  veg(x, z, yaw) {
    const V = this.lastV, cut = yaw !== undefined; if (Math.hypot(x - V.x, z - V.z) < 7 && (!cut && this.vy === undefined || cut && this.vy !== undefined && Math.abs(Math.atan2(Math.sin(yaw - this.vy), Math.cos(yaw - this.vy))) < .17)) return; V.set(x, 0, z); this.vy = yaw; const fx = Math.sin(yaw || 0), fz = Math.cos(yaw || 0), C = Math.cos(1.2);
    for (const t of this.inst) { let a = 0, b = 0; const l = this.floraL[t.k], P = this.vegM(t.k, l), F = t.dF * t.dF, N = t.dN * t.dN, h = t.hi, w = t.lo, hm = h.instanceMatrix.array, wm = w?.instanceMatrix.array, hc = h.instanceColor.array, wc = w?.instanceColor.array; for (let i = 0; i < l.length; i++) { const o = l[i], dx = o[0] - x, dz = o[2] - z, d = dx * dx + dz * dz; if (d > F || cut && d > 900 && (dx * fx + dz * fz) < C * Math.sqrt(d)) continue; const hi = d < N; if (hi ? a >= t.nN : !w || b >= t.nF) continue; const j = hi ? a++ : b++, m = hi ? hm : wm, c = hi ? hc : wc, s = i * 16; for (let q = 0; q < 16; q++) m[j * 16 + q] = P.m[s + q]; c[j * 3] = P.c[i * 3]; c[j * 3 + 1] = P.c[i * 3 + 1]; c[j * 3 + 2] = P.c[i * 3 + 2]; }
      for (const [im, n] of [[h, a], [w, b]]) if (im) { im.count = n; for (const [A, k] of [[im.instanceMatrix, 16], [im.instanceColor, 3]]) { A.clearUpdateRanges(); A.addUpdateRange(0, n * k); A.needsUpdate = true; } } }
  }
  vegM(k, l) { const S = this.vm ||= {}; if (S[k]) return S[k]; const m = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s = new THREE.Vector3(), p = new THREE.Vector3(), M = new Float32Array(l.length * 16), C = new Float32Array(l.length * 3), tree = k === 'spruce' || k === 'leafA' || k === 'leafB' || k === 'reed' || k === 'log'; l.forEach((o, i) => { e.set(tree ? (o[5] - .5) * .1 : (o[5] - .5) * .7, o[4], tree ? 0 : (o[5] - .3) * .5); q.setFromEuler(e); const k = o[3]; s.set(k * (tree ? .85 + o[5] * .3 : 1), k * (tree ? 1 : .8 + o[5] * .4), k * (tree ? .85 + o[5] * .3 : 1)); m.compose(p.set(o[0], o[1], o[2]), q, s); m.toArray(M, i * 16); const v = .8 + ((o[4] * 7) % 1) * .4; C[i * 3] = C[i * 3 + 1] = v; C[i * 3 + 2] = v * (1.06 - .1 * o[5]); }); return S[k] = { m: M, c: C }; }
  grass() {
    const P = [], N = [], C = [], I = [], K = this.q.grass > .9 ? 3 : 2, R = rng(9), ca = hex(this.pal.grass[0]), cb = hex(this.pal.grass[1]); for (let i = 0; i < 7; i++) { const a = R() * TAU, r = R() * .2, h = .45 + R() * .5, l = .12 + R() * .28, w = .022 + R() * .014, bx = Math.cos(a) * r, bz = Math.sin(a) * r, dx = Math.cos(a + R() - .5), dz = Math.sin(a + R() - .5), b = P.length / 3; for (let k = 0; k <= K; k++) { const t = k / K, ww = w * (1 - t * .92), x = bx + dx * l * t * t, z = bz + dz * l * t * t; for (const s of [-1, 1]) { P.push(x - dz * ww * s, h * t, z + dx * ww * s); N.push(dx * .3, .95, dz * .3); C.push(...mixC(ca.map(v => v * .45), cb, t)); } } for (let k = 0; k < K; k++) { const q = b + k * 2; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I);
    this.gc = 5; this.gn = this.q.grass > .7 ? 17 : 13; this.gp = Math.round(21 * this.q.grass * this.L.grass); const n = this.gn * this.gn * this.gp; this.gm = new THREE.InstancedMesh(g, toon({ rough: .9, noise: 3, amp: .2, rim: .5, wind: 'grass', side: 2 }), n); this.gm.frustumCulled = false; this.gm.receiveShadow = true; this.gcell = new Array(this.gn * this.gn).fill(null); this.group.add(this.gm); this.gm.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
  }
  grassAt(x, z) {
    const { gc, gn, gp, gm } = this, cx = Math.floor(x / gc), cz = Math.floor(z / gc), h = gn >> 1, m = this._gm || (this._gm = new THREE.Matrix4()), win = this.L.biome === 'winter'; let ch = false;
    for (let j = -h; j <= h; j++) for (let i = -h; i <= h; i++) { const X = cx + i, Z = cz + j, s = ((Z % gn + gn) % gn) * gn + (X % gn + gn) % gn, key = X * 4096 + Z; if (this.gcell[s] === key) continue; this.gcell[s] = key; ch = true;
      for (let k = 0; k < gp; k++) { const px = (X + hash2(X * 31 + k, Z)) * gc, pz = (Z + hash2(X, Z * 17 + k + 400)) * gc, r = hash2(X + k * 7, Z - k * 3), dn = noise2(px * .06, pz * .06) + .5 * noise2(px * .2, pz * .2); let sc = win ? smooth(.05, .4, dn) : this.L.biome === 'canyon' ? smooth(-.25, .3, dn) : smooth(-.7, .1, dn); sc *= .55 + r * .95; if (this.rd(px, pz) < 2.6 || this.wd(px, pz) < 7.5) sc = 0; const g = this.grad(px, pz); if (Math.abs(g.x) + Math.abs(g.z) > .95) sc = 0; if (Math.hypot(px - this.home.x, pz - this.home.z) < 30) sc *= .3; if (sc < .16) sc = 0; const a = r * 40, c = Math.cos(a) * sc, q = Math.sin(a) * sc; m.set(c, 0, q, px, 0, sc * (.8 + r * .5), 0, sc ? this.hAt(px, pz) - .03 : -999, -q, 0, c, pz, 0, 0, 0, 1); gm.setMatrixAt(s * gp + k, m); } }
    if (ch) gm.instanceMatrix.needsUpdate = true;
  }
  water() {
    const { L } = this; if (!L.river && !L.lake) return; const P = [], I = [], U = []; if (L.river) { let d = 0; this.riverPts.forEach((p, i, A) => { const q = A[Math.min(i + 1, A.length - 1)], o = A[Math.max(i - 1, 0)], a = Math.atan2(q[0] - o[0], q[1] - o[1]), w = 18; for (const s of [-1, 1]) { P.push(p[0] + Math.cos(a) * w * s, this.riverY[i], p[1] - Math.sin(a) * w * s); U.push(s, d); } if (i) { const b = i * 2; I.push(b - 2, b, b - 1, b - 1, b, b + 1); } d += 4; }); }
    if (L.lake) { const b = P.length / 3, r = L.lake[2] * this.H * 1.5, x = L.lake[0] * this.H, z = L.lake[1] * this.H; for (const [i, j] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { P.push(x + i * r, this.lakeY - .5, z + j * r); U.push(0, 0); } I.push(b, b + 2, b + 1, b, b + 3, b + 2); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); g.setIndex(I); g.computeVertexNormals();
    const m = this.wm = new THREE.ShaderMaterial({ transparent: true, fog: true, side: 2, uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { ice: { value: L.ice ? 1 : 0 } }]), vertexShader: `varying vec3 vW; varying vec2 vU;\n#include <fog_pars_vertex>\nvoid main(){vU=uv; vec4 mvPosition=viewMatrix*vec4(position,1.); vW=position; gl_Position=projectionMatrix*mvPosition;\n#include <fog_vertex>\n}`,
      fragmentShader: `varying vec3 vW; varying vec2 vU; uniform float uTime,uMoonI,ice; uniform vec3 uMoonDir,uSkyH,uSkyZ;\n#include <fog_pars_fragment>\n${GLNOISE}
      void main(){ float t=uTime*(1.-ice); vec2 p=vW.xz; float a=n2(p*.7+vec2(t*.5,t*.35))+n2(p*1.7-vec2(t*.7,-t*.4))*.5, b=n2(p*.7+9.+vec2(-t*.4,t*.5))+n2(p*1.7+3.+vec2(t*.5,t*.6))*.5; vec3 n=normalize(vec3((a-.75)*mix(.35,.05,ice),1.,(b-.75)*mix(.35,.05,ice))); vec3 V=normalize(cameraPosition-vW); float f=pow(1.-clamp(dot(n,V),0.,1.),4.); vec3 R=reflect(-V,n);
      vec3 sky=mix(uSkyH,uSkyZ,clamp(R.y*1.6,0.,1.)); vec3 deep=mix(vec3(.01,.035,.06),vec3(.16,.27,.42)*(.25+uMoonI*.55),ice); float cr=ice*smoothstep(.035,.0,abs(n2(p*.35)-.5))*.5+ice*smoothstep(.02,.0,abs(n2(p*.9+7.)-.5))*.25; vec3 c=mix(deep,sky,.12+f*.75)+cr*vec3(.3,.42,.6)*(.2+uMoonI*.6); c=mix(c,vec3(.55,.66,.85)*(.12+uMoonI*.45),ice*smoothstep(.45,.75,fbm2(p*.09)));
      c+=vec3(.85,.92,1.)*(pow(max(dot(R,uMoonDir),0.),mix(220.,500.,ice))*3.+pow(max(dot(R,uMoonDir),0.),18.)*.12)*uMoonI; gl_FragColor=vec4(c,mix(.9,1.,ice));\n#include <fog_fragment>\n}` });
    Object.assign(m.uniforms, { uTime: shared.uTime, uMoonDir: shared.uMoonDir, uMoonI: shared.uMoonI, uSkyH: this.skyH = { value: new THREE.Color() }, uSkyZ: this.skyZ = { value: new THREE.Color() } }); const w = new THREE.Mesh(g, m); w.renderOrder = 1; this.group.add(w);
  }
  inWater(x, z) { if (this.L.ice || this.wd(x, z) > 18) return 0; const y = this.hAt(x, z); if (this.L.lake && Math.hypot(x - this.L.lake[0] * this.H, z - this.L.lake[1] * this.H) < this.L.lake[2] * this.H * 1.4 && y < this.lakeY - .5) return this.lakeY - .5 - y; return this.riverPts ? Math.max(0, this.nearRiverY(x, z) - y) : 0; }
  ground(x, z) { let y = this.hAt(x, z); if (this.L.ice && this.wd(x, z) < 18) y = Math.max(y, this.nearRiverY(x, z)); return y; }

  /* --- аспан --- */
  sky() {
    const U = this.skyU = { uTime: shared.uTime, top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, glow: { value: new THREE.Color() }, sunDir: { value: new THREE.Vector3(-1, .02, .2).normalize() }, moonDir: shared.uMoonDir, star: { value: 1 }, cover: { value: .3 }, moonI: shared.uMoonI, moonVis: { value: 1 }, cloudT: { value: 0 }, shoot: { value: new THREE.Vector4(0, 0, 0, -1) } };
    const m = new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, fog: false, uniforms: U, vertexShader: 'varying vec3 d; void main(){ d=position; vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.); gl_Position=p.xyww; }',
      fragmentShader: `varying vec3 d; uniform vec3 top,mid,hor,glow,sunDir,moonDir; uniform float uTime,star,cover,moonI,moonVis,cloudT; uniform vec4 shoot; ${GLNOISE}
      float cl(vec2 p){ vec2 w=vec2(fbm2(p*.7+3.),fbm2(p*.7-5.)); return fbm2(p+w*.9); }
      void main(){ vec3 v=normalize(d); float y=max(v.y,0.); vec3 c=mix(hor,mid,smoothstep(0.,.22,y)); c=mix(c,top,smoothstep(.15,.75,y)); float sd=max(dot(normalize(v*vec3(1.,1.8,1.)),sunDir),0.); c+=glow*(pow(sd,3.)*.55+pow(sd,14.)*.7)*exp(-y*3.2);
      vec3 q=v*150.; vec3 id=floor(q); float r=hh(id); vec3 f=fract(q)-.5; float s=step(.984,r)*smoothstep(.42,.0,length(f))*(.45+.55*sin(uTime*(1.+r*3.)+r*99.)); vec3 q2=v*58.; float r2=hh(floor(q2)+7.); s+=step(.991,r2)*smoothstep(.26,.0,length(fract(q2)-.5))*1.6;
      float mw=smoothstep(.35,.0,abs(dot(v,normalize(vec3(.5,.35,-.7)))))*fbm2(v.xz*4.+v.y*3.); vec3 st=vec3(.85,.92,1.)*s+vec3(.2,.24,.42)*mw*.35;
      vec3 P=normalize(vec3(0.,.72,-.69)); float pd=distance(v,P); st+=vec3(.8,.92,1.)*(smoothstep(.0065,.0015,pd)*4.+.0035/(pd*pd*160.+.012)*.55+smoothstep(.0014,.0,abs(v.x-P.x))*smoothstep(.028,.0,pd)*.8+smoothstep(.0016,.0,abs(dot(v-P,vec3(0.,.69,.72))))*smoothstep(.028,.0,pd)*.8);
      st*=star*smoothstep(.0,.2,y);
      float md=distance(v,moonDir); vec3 mx=normalize(cross(vec3(0,1,0),moonDir)),my=cross(moonDir,mx); vec2 mp=vec2(dot(v,mx),dot(v,my))/.07; float disc=smoothstep(1.,.965,length(mp))*step(0.,dot(v,moonDir)); float cra=fbm2(mp*1.7+4.); vec2 k1=mp-vec2(.3,.25),k2=mp-vec2(-.35,-.1),k3=mp-vec2(.1,-.5); cra=mix(cra,.25,smoothstep(.3,.24,length(k1))*.5+smoothstep(.36,.3,length(k2))*.45+smoothstep(.22,.17,length(k3))*.5); vec3 moon=mix(vec3(.78,.7,.72),vec3(1.25,1.16,1.02),smoothstep(.25,.62,cra))*(1.-.18*dot(mp,mp));
      c+=st*(1.-disc); c=mix(c,moon*1.75,disc); c+=vec3(.5,.58,.85)*(.02/(md*md*9.+.05)*.28+exp(-md*3.2)*.13)*moonVis*(.25+.75*moonI);
      vec2 cp=v.xz/(v.y+.18)*1.15; vec2 mv=vec2(cloudT,cloudT*.35); float n=cl(cp+mv), n2_=cl(cp+mv+normalize(moonDir.xz/(moonDir.y+.18)-v.xz/(v.y+.18)+1e-4)*.12); float th=1.-cover-(1.-moonVis)*.42*exp(-md*2.2)+moonVis*.24*exp(-md*3.4); float a=smoothstep(th-.38,th-.2,n)*smoothstep(.0,.14,y); float edge=clamp((n-n2_)*5.+.35,0.,1.); vec3 cc=mix(mix(hor,mid,.45)*.75,mix(hor,vec3(.55,.62,.9),.55),edge*.75); cc+=vec3(.75,.8,1.)*pow(max(1.-md*.85,0.),3.)*edge*.75*moonVis; cc+=vec3(.9,.92,1.)*exp(-md*9.)*(1.-smoothstep(th-.2,th+.1,n))*1.2*moonVis; cc+=glow*pow(sd,2.)*edge*.8; c=mix(c,cc,a*.93);
      if(shoot.w>0.){ vec3 A=normalize(vec3(shoot.x,shoot.y,shoot.z)); vec3 T=normalize(cross(A,vec3(.3,1.,.2))-vec3(0,.35,0)); float u=dot(v-A,T), h=shoot.w*1.1-.1; float per=length(v-A-T*u); c+=vec3(.9,.95,1.)*smoothstep(.0035,.0,per)*smoothstep(h-.28,h,u)*step(u,h)*(1.-shoot.w)*2.; }
      gl_FragColor=vec4(c,1.); }` }); this.dome = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 24), m); this.dome.frustumCulled = false; this.dome.renderOrder = -10; this.group.add(this.dome);
    // алыстағы таулар
    const win = this.L.biome !== 'forest', rockC = hex(this.L.biome === 'canyon' ? 0x5a3a40 : 0x2c3556), sn = hex(0x8fa5d8); this.far = [];
    for (const [rad, hh, sd, f] of [[1500, 230, 3, 9], [1050, 130, 8, 13]]) { const P = [], C = [], I = [], n = 220; for (let i = 0; i <= n; i++) { const a = i / n * TAU, X = Math.cos(a), Z = Math.sin(a), r = Math.abs(noise2(X * f * .35 + sd, Z * f * .35)), pk = hh * (.35 + .95 * (1 - smooth(0, .62, r)) + .28 * noise2(X * f * 1.6, Z * f * 1.6 + sd)); for (const [t, rr] of [[-.4, 1.12], [.35, 1.06], [.68, 1.03], [1, 1]]) { P.push(X * rad / rr * 1, pk * t, Z * rad / rr); C.push(...mixC(rockC, sn, smooth(.45, .95, t + .28 * noise2(i * .6, t * 5)) * (win ? .85 : .55))); } if (i < n) for (let k = 0; k < 3; k++) { const q = i * 4 + k; I.push(q, q + 1, q + 4, q + 1, q + 5, q + 4); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setIndex(I); const ng = g.toNonIndexed(); ng.computeVertexNormals(); const nn = ng.attributes.normal; g.computeVertexNormals(); const mm = new THREE.ShaderMaterial({ side: 2, vertexColors: true, name: 'far', uniforms: { hor: U.hor, moonDir: shared.uMoonDir, moonI: shared.uMoonI, lt: this.farL = this.farL || { value: new THREE.Color() }, fade: { value: rad > 1200 ? .62 : .45, b: rad > 1200 ? .62 : .45 } }, vertexShader: 'varying vec3 c,n; varying float h; void main(){c=color;n=normal;h=position.y; gl_Position=projectionMatrix*viewMatrix*(modelMatrix*vec4(position,1.));}', fragmentShader: `varying vec3 c,n; varying float h; uniform vec3 hor,moonDir,lt; uniform float moonI,fade; void main(){ vec3 N=normalize(n); N*=N.y<0.?-1.:1.; float l=max(dot(N,moonDir),0.); vec3 q=c*(lt+vec3(.45,.55,.85)*l*moonI*1.2); q=mix(q,hor,clamp(fade+.55*exp(-max(h,0.)*.018),0.,1.)); gl_FragColor=vec4(q,1.);} ` }); const mesh = new THREE.Mesh(g, mm); mesh.frustumCulled = false; mesh.renderOrder = -5; this.group.add(mesh); this.far.push(mesh); }
  }
  weather() {
    const n = Math.round((this.L.biome === 'winter' ? 3200 : this.L.biome === 'canyon' ? 1500 : 420) * this.q.veg), P = new Float32Array(n * 3), S = new Float32Array(n), R = rng(4); for (let i = 0; i < n; i++) { P[i * 3] = R(); P[i * 3 + 1] = R(); P[i * 3 + 2] = R(); S[i] = R(); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('s', new THREE.BufferAttribute(S, 1)); const mode = { winter: 0, forest: 1, canyon: 2 }[this.L.biome];
    const m = this.pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: mode === 1 ? THREE.AdditiveBlending : THREE.NormalBlending, uniforms: { rain: this.rain = { value: 0 }, uTime: shared.uTime, off: { value: new THREE.Vector3() }, amt: { value: 1 }, st: { value: 0 }, px: { value: 600 }, lit: this.pLit = { value: new THREE.Color(.6, .7, 1) }, tint: { value: new THREE.Color(...(mode === 1 ? [1.4, 2, .5] : mode === 2 ? [.9, .5, .18] : [1, 1, 1])) } }, vertexShader: `attribute float s; uniform vec3 off; uniform float uTime,px,amt,st; varying float a; void main(){ vec3 B=vec3(34.,18.,34.); vec3 p=position*B+off+vec3(sin(uTime*.7+s*40.)*${mode === 1 ? '1.6' : '.6'},${mode === 1 ? 'sin(uTime*.5+s*70.)*1.2' : '0.'},cos(uTime*.6+s*50.)*${mode === 1 ? '1.6' : '.6'}); p=mod(p-cameraPosition+B*.5,B)-B*.5+cameraPosition; ${mode === 1 ? 'p.y=mix(p.y,cameraPosition.y-1.2+s*1.6,.75);' : ''} vec4 v=viewMatrix*vec4(p,1.); a=smoothstep(17.,9.,length(v.xyz))*smoothstep(.6,2.,length(v.xyz))*step(s,amt)${mode === 1 ? '*pow(max(0.,sin(uTime*(.8+s)+s*60.)),3.)' : ''}; gl_PointSize=px*(1.+st*${mode === 0 ? '1.1' : '.5'})*(${mode === 0 ? '.028+s*.04' : mode === 1 ? '.07' : '.05+s*.05'})/-v.z; gl_Position=projectionMatrix*v; }`, fragmentShader: `varying float a; uniform vec3 lit,tint; uniform float st; void main(){ float d=length(gl_PointCoord-.5); float k=(1.-smoothstep(.1,.5,d))*a; if(k<.01)discard; gl_FragColor=vec4(${mode === 1 ? 'tint' : 'tint*max(lit,vec3(0.))*(1.+st*.8)'},k*.9);} ` });
    this.parts = new THREE.Points(g, m); this.parts.frustumCulled = false; this.parts.renderOrder = 5; this.group.add(this.parts); this.windV = new THREE.Vector3(); this.poff = m.uniforms.off.value; this.mode = mode;
  }
  /* --- қағаз карта --- */
  paperMap() {
    const S = 900, c = document.createElement('canvas'); c.width = c.height = S; const g = c.getContext('2d'), im = g.createImageData(S, S), { H } = this, P = this.pal, sn = this.L.biome, ink = [92, 62, 38];
    const sk = this.L.skin || sn, cb = { winter: [222, 224, 220], forest: [172, 184, 118], canyon: [222, 184, 122], kol: [206, 184, 108], qum: [232, 206, 150] }[sk], cr = { winter: [150, 146, 150], forest: [148, 132, 104], canyon: [186, 104, 66], kol: [156, 128, 96], qum: [196, 152, 98] }[sk];
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const x = (i / S * 2 - 1) * H, z = (j / S * 2 - 1) * H, q = this.grad(x, z), sl = Math.hypot(q.x, q.z), y = this.hAt(x, z), sh = clamp(.94 + (q.x + q.z) * .32, .5, 1.25), r = smooth(.35, .95, sl), k = (j * S + i) * 4, e = 1200 / S * .5 * (sl + .15), ct = Math.abs(((y / 7) % 1 + 1) % 1 - .5) > .5 - e / 14 ? .82 : 1, pn = 1 + noise2(i * .06, j * .06) * .06; for (let m = 0; m < 3; m++) { let v = lerp(cb[m], cr[m], r) * sh * ct * pn; if (this.waterD[Math.min(this.N, (z + H) / this.cell | 0) * (this.N + 1) + Math.min(this.N, (x + H) / this.cell | 0)] < 7.5) v = [108, 146, 170][m] * pn; im.data[k + m] = lerp(v, [226, 200, 150][m], .24); } im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0); const X = v => (v / H + 1) * S / 2; g.lineCap = g.lineJoin = 'round';
    for (const o of this.floraL.spruce) { const x = X(o[0]), y = X(o[2]); g.fillStyle = 'rgba(52,84,58,.8)'; g.beginPath(); g.moveTo(x, y - 4); g.lineTo(x + 2.4, y + 2); g.lineTo(x - 2.4, y + 2); g.fill(); } g.fillStyle = sn === 'canyon' ? 'rgba(180,92,30,.8)' : 'rgba(104,120,60,.75)'; for (const o of this.floraL.leaf) { g.beginPath(); g.arc(X(o[0]), X(o[2]), 1.9, 0, TAU); g.fill(); }
    for (const r of this.roadPts) { g.strokeStyle = 'rgba(110,64,32,.9)'; g.lineWidth = 3.4; g.setLineDash([10, 7]); g.beginPath(); r.forEach((p, i) => i ? g.lineTo(X(p[0]), X(p[1])) : g.moveTo(X(p[0]), X(p[1]))); g.stroke(); } g.setLineDash([]); this.mapC = c;
  }
  dispose() { this.scene.remove(this.group); this.group.traverse(o => { if (o.geometry) o.geometry.dispose(); if (o.dispose && o.isInstancedMesh) o.dispose(); }); }
}
