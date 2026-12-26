// Blender-ден шыққан геометрияны ашу: 16 биттік орын, 8 биттік нормаль мен түс
import { THREE } from './core.js';
import W from './m3d_world.js';
import A from './m3d_anim.js';
import GR, { MEAN } from './m3d_ground.js';
const cache = {}, bin = {}; const SRC = [W, A];
const has = n => SRC.find(s => s[n]);
export const hasAsset = n => !!has(n);
function raw(n) { if (bin[n]) return bin[n]; const s = atob(has(n)[n]), b = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); const j = b.indexOf(10), h = JSON.parse(new TextDecoder().decode(b.subarray(0, j))); return bin[n] = { h, d: b.slice(j + 1).buffer }; }
export function geo(n) {
  if (cache[n]) return cache[n]; const { h, d } = raw(n), N = h.n, q = new Int16Array(d, 0, N * 3), P = new Float32Array(N * 3), k = h.e / 32767; for (let i = 0; i < N * 3; i++) P[i] = q[i] * k + h.c[i % 3];
  let o = N * 6 + (N % 2 ? 2 : 0); const nr = new Int8Array(d, o, N * 4); o += N * 4; const cl = new Uint8Array(d, o, N * 4); o += N * 4; const C = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) { const v = cl[i * 4 + c] / 255; C[i * 3 + c] = v * v * h.m; }
  const nn = new Float32Array(N * 3); for (let i = 0; i < N; i++) for (let c = 0; c < 3; c++) nn[i * 3 + c] = nr[i * 4 + c] / 127;
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nn, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3));
  if (h.k) { g.setAttribute('skinIndex', new THREE.BufferAttribute(new Uint8Array(d, o, N * 4), 4)); o += N * 4; g.setAttribute('skinWeight', new THREE.BufferAttribute(new Uint8Array(d, o, N * 4), 4, true)); o += N * 4; }
  g.setIndex(new THREE.BufferAttribute(h.b ? new Uint32Array(d.slice(o, o + h.i * 4)) : new Uint16Array(d.slice(o, o + h.i * 2)), 1)); g.computeBoundingSphere(); return cache[n] = g;
}
// өсімдік: түс арналары реңк/рөл/қар, бояуы картаға қарай беріледі
export function flora(n, pal, snow) { const g = geo(n).clone(), c = g.attributes.color.array; for (let i = 0; i < c.length; i += 3) { const s = c[i] * 1.5, p = pal[Math.round(c[i + 1] * 8)] || pal[0], w = snow ? c[i + 2] : 0; for (let k = 0; k < 3; k++) c[i + k] = p[k] * s * (1 - w) + (snow ? snow[k] * w : 0); } return g; }
// ғимарат бөліктерін бір торға қосу (Builder-ге)
const m4 = new THREE.Matrix4();
export function put(B, n, x = 0, y = 0, z = 0, ry = 0, s = 1, tint) {
  const g = geo(n), p = g.attributes.position.array, q = g.attributes.normal.array, c = g.attributes.color.array, I = g.index.array, S = Array.isArray(s) ? s : [s, s, s], b = B.P.length / 3, M = B.m.clone().multiply(m4.makeRotationY(ry).setPosition(x, y, z)), e = M.elements;
  for (let i = 0; i < p.length; i += 3) { const X = p[i] * S[0], Y = p[i + 1] * S[1], Z = p[i + 2] * S[2]; B.P.push(e[0] * X + e[4] * Y + e[8] * Z + e[12], e[1] * X + e[5] * Y + e[9] * Z + e[13], e[2] * X + e[6] * Y + e[10] * Z + e[14]); let a = q[i] / S[0], f = q[i + 1] / S[1], h = q[i + 2] / S[2]; const l = 1 / Math.hypot(a, f, h); a *= l; f *= l; h *= l; B.N.push(e[0] * a + e[4] * f + e[8] * h, e[1] * a + e[5] * f + e[9] * h, e[2] * a + e[6] * f + e[10] * h); if (tint) B.C.push(c[i] * tint[0], c[i + 1] * tint[1], c[i + 2] * tint[2]); else B.C.push(c[i], c[i + 1], c[i + 2]); }
  for (let i = 0; i < I.length; i++) B.I.push(I[i] + b);
}

// жер текстуралары: бес қабатты бір массив
export let ground = null; export const gmean = MEAN;
export async function loadGround() {
  if (ground) return ground; const W = 512, d = new Uint8Array(W * W * 4 * GR.length), c = document.createElement('canvas'); c.width = c.height = W; const g = c.getContext('2d', { willReadFrequently: true });
  for (let i = 0; i < GR.length; i++) { const im = new Image(); im.src = 'data:image/jpeg;base64,' + GR[i]; await im.decode(); g.drawImage(im, 0, 0); d.set(g.getImageData(0, 0, W, W).data, i * W * W * 4); }
  const t = ground = new THREE.DataArrayTexture(d, W, W, GR.length); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
