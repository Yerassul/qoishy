// Негізгі құралдар: шу, SDF-мүсіндеу (тегіс органикалық модельдер), материалдар
import * as THREE from '../lib/three.module.min.js';
export { THREE };

export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };
export const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
export const TAU = Math.PI * 2;
export const wrapA = a => { a = (a + Math.PI) % TAU; return (a < 0 ? a + TAU : a) - Math.PI; };
export const dampA = (a, b, k, dt) => a + wrapA(b - a) * (1 - Math.exp(-k * dt));
export const hex = h => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255].map(c => c <= .04045 ? c / 12.92 : Math.pow((c + .055) / 1.055, 2.4));
export const mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
export function rng(seed) {
  let s = seed >>> 0;
  return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}
const h2 = (x, y) => { let h = Math.imul(x, 374761393) + Math.imul(y, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; };
const h3 = (x, y, z) => h2(x + Math.imul(z, 7919), y + Math.imul(z, 104729));
export const hash2 = h2;
// Бағытты (gradient) 2D шу, [-1,1]
const G = new Float32Array(512); for (let i = 0; i < 256; i++) { G[i * 2] = Math.cos(i / 256 * TAU); G[i * 2 + 1] = Math.sin(i / 256 * TAU); }
export function noise2(x, y) {
  const X = Math.floor(x), Y = Math.floor(y), fx = x - X, fy = y - Y;
  const u = fx * fx * fx * (fx * (fx * 6 - 15) + 10), v = fy * fy * fy * (fy * (fy * 6 - 15) + 10);
  const g = (ix, iy, dx, dy) => { const i = (h2(ix, iy) * 256 | 0) * 2; return G[i] * dx + G[i + 1] * dy; };
  const a = g(X, Y, fx, fy), b = g(X + 1, Y, fx - 1, fy), c = g(X, Y + 1, fx, fy - 1), d = g(X + 1, Y + 1, fx - 1, fy - 1);
  return (a + (b - a) * u + (c + (d - c) * u - a - (b - a) * u) * v) * 1.5;
}
export function fbm(x, y, o = 4) { let s = 0, a = .5; for (let i = 0; i < o; i++) { s += a * noise2(x, y); x = x * 2.03 + 17.1; y = y * 2.03 - 9.7; a *= .5; } return s; }
export function noise3(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let fx = x - X, fy = y - Y, fz = z - Z;
  fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); fz = fz * fz * (3 - 2 * fz);
  const L = lerp;
  return L(L(L(h3(X, Y, Z), h3(X + 1, Y, Z), fx), L(h3(X, Y + 1, Z), h3(X + 1, Y + 1, Z), fx), fy),
    L(L(h3(X, Y, Z + 1), h3(X + 1, Y, Z + 1), fx), L(h3(X, Y + 1, Z + 1), h3(X + 1, Y + 1, Z + 1), fx), fy), fz) * 2 - 1;
}
export function worley(x, y, z) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); let m = 9;
  for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (let k = -1; k < 2; k++) {
    const a = X + i, b = Y + j, c = Z + k;
    const dx = a + h3(a, b, c) - x, dy = b + h3(a + 57, b, c) - y, dz = c + h3(a, b + 91, c) - z, d = dx * dx + dy * dy + dz * dz;
    if (d < m) m = d;
  }
  return Math.sqrt(m);
}

/* ---------- SDF мүсіндеу ----------
 prim: {a,b,r,r2,bone,c,k,f:[fx,fy,fz]}  капсула   |  {e:center, s:radii, rx,ry,rz, bone,c,k} эллипсоид | sub:true — ою */
function primD(p, x, y, z) {
  if (p.e) {
    let dx = x - p.e[0], dy = y - p.e[1], dz = z - p.e[2], t;
    if (p.rx) { t = dy * p.crx + dz * p.srx; dz = -dy * p.srx + dz * p.crx; dy = t; }
    if (p.rz) { t = dx * p.crz + dy * p.srz; dy = -dx * p.srz + dy * p.crz; dx = t; }
    if (p.ry) { t = dx * p.cry - dz * p.sry; dz = dx * p.sry + dz * p.cry; dx = t; }
    const s = p.s, a = dx / s[0], b = dy / s[1], c = dz / s[2], k0 = Math.sqrt(a * a + b * b + c * c);
    if (k0 < 1e-5) return -Math.min(s[0], s[1], s[2]);
    const a2 = a / s[0], b2 = b / s[1], c2 = c / s[2];
    return k0 * (k0 - 1) / Math.sqrt(a2 * a2 + b2 * b2 + c2 * c2);
  }
  const A = p.a, bx = p.d[0], by = p.d[1], bz = p.d[2];
  let px = x - A[0], py = y - A[1], pz = z - A[2];
  const t = p.L > 0 ? clamp((px * bx + py * by + pz * bz) / p.L) : 0;
  px -= bx * t; py -= by * t; pz -= bz * t;
  if (p.f) { px /= p.f[0]; py /= p.f[1]; pz /= p.f[2]; }
  return (Math.sqrt(px * px + py * py + pz * pz) - lerp(p.r, p.r2, t)) * p.fm;
}
function prep(p) {
  if (p.ok) return; p.ok = 1;
  if (p.e) { for (const a of ['rx', 'ry', 'rz']) if (p[a]) { p['c' + a] = Math.cos(p[a]); p['s' + a] = Math.sin(p[a]); } }
  else { p.b = p.b || p.a; p.d = [p.b[0] - p.a[0], p.b[1] - p.a[1], p.b[2] - p.a[2]]; p.L = p.d[0] ** 2 + p.d[1] ** 2 + p.d[2] ** 2; if (p.r2 === undefined) p.r2 = p.r; p.fm = p.f ? Math.min(...p.f, 1) : 1; }
}
function partD(part, x, y, z) {
  let d = 1e3;
  for (const p of part.prims) {
    const q = primD(p, x, y, z), k = p.k ?? part.k ?? .04;
    if (p.sub) { const h = Math.max(k - Math.abs(d + q), 0) / k; d = Math.max(d, -q) + h * h * k * .25; }
    else { const h = Math.max(k - Math.abs(d - q), 0) / k; d = Math.min(d, q) - h * h * k * .25; }
  }
  if (part.disp && d < .3) d -= part.disp(x, y, z);
  return d;
}
function primBox(p, m) {
  if (p.e) { const r = Math.max(...p.s); return [p.e.map(v => v - r - m), p.e.map(v => v + r + m)]; }
  const r = Math.max(p.r, p.r2) * (p.f ? Math.max(...p.f, 1) : 1) + m;
  return [p.a.map((v, i) => Math.min(v, p.b[i]) - r), p.a.map((v, i) => Math.max(v, p.b[i]) + r)];
}
// Бөліктер тізімін бір тор-геометрияға айналдыру (surface nets)
export function sculpt(parts, detail = 1) {
  const P = [], N = [], C = [], SI = [], SW = [], I = [];
  for (const pt of parts) for (const p of pt.prims) prep(p);
  const allD = (x, y, z) => { let d = 9; for (const pt of parts) { const b = pt.box; if (x < b[0][0] || y < b[0][1] || z < b[0][2] || x > b[1][0] || y > b[1][1] || z > b[1][2]) continue; const q = partD(pt, x, y, z); if (q < d) d = q; } return d; };
  for (const pt of parts) {
    const m = .06; pt.box = [[1e3, 1e3, 1e3], [-1e3, -1e3, -1e3]];
    for (const p of pt.prims) if (!p.sub) { const b = primBox(p, m + .16); for (let i = 0; i < 3; i++) { pt.box[0][i] = Math.min(pt.box[0][i], b[0][i]); pt.box[1][i] = Math.max(pt.box[1][i], b[1][i]); } }
  }
  for (const pt of parts) {
    const h = pt.cell / detail, o = pt.box[0].map(v => v + .1), nx = Math.ceil((pt.box[1][0] - .1 - o[0]) / h) + 1, ny = Math.ceil((pt.box[1][1] - .1 - o[1]) / h) + 1, nz = Math.ceil((pt.box[1][2] - .1 - o[2]) / h) + 1;
    const g = new Float32Array(nx * ny * nz);
    for (let k = 0, i = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let l = 0; l < nx; l++, i++) g[i] = partD(pt, o[0] + l * h, o[1] + j * h, o[2] + k * h);
    const idx = new Int32Array(nx * ny * nz).fill(-1), sx = 1, sy = nx, sz = nx * ny, cs = pt.cs ?? .008, ws = pt.ws ?? .035;
    const V = [0, sx, sy, sx + sy, sz, sx + sz, sy + sz, sx + sy + sz];
    const E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
    for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let l = 0; l < nx - 1; l++) {
      const c = l + j * sy + k * sz; let mask = 0; for (let v = 0; v < 8; v++) if (g[c + V[v]] < 0) mask |= 1 << v;
      if (mask === 0 || mask === 255) continue;
      let x = 0, y = 0, z = 0, n = 0;
      for (const [a, b] of E) { const da = g[c + V[a]], db = g[c + V[b]]; if ((da < 0) === (db < 0)) continue; const t = da / (da - db); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); n++; }
      x = o[0] + (l + x / n) * h; y = o[1] + (j + y / n) * h; z = o[2] + (k + z / n) * h;
      let gx, gy, gz; const e = h * .5;
      for (let it = 0; it < 2; it++) {
        gx = partD(pt, x + e, y, z) - partD(pt, x - e, y, z); gy = partD(pt, x, y + e, z) - partD(pt, x, y - e, z); gz = partD(pt, x, y, z + e) - partD(pt, x, y, z - e);
        const L = Math.hypot(gx, gy, gz) || 1; gx /= L; gy /= L; gz /= L;
        if (it === 0) { const d = clamp(partD(pt, x, y, z), -h * .5, h * .5); x -= gx * d; y -= gy * d; z -= gz * d; }
      }
      idx[c] = P.length / 3; P.push(x, y, z); N.push(gx, gy, gz);
      // түс және сүйек салмағы
      let dm = 9; const ds = pt.prims.map(p => { if (p.sub) return 9; const d = primD(p, x, y, z); if (d < dm) dm = d; return d; });
      const bw = {}; let cw = 0, r = 0, gg = 0, bb = 0;
      pt.prims.forEach((p, i) => { if (p.sub) return; const w = Math.exp(-(ds[i] - dm) / ws); if (w > .02) bw[p.bone] = (bw[p.bone] || 0) + w; const q = Math.exp(-(ds[i] - dm) / cs), cc = p.c || pt.c; cw += q; r += cc[0] * q; gg += cc[1] * q; bb += cc[2] * q; });
      let col = [r / cw, gg / cw, bb / cw]; if (pt.color) col = pt.color(x, y, z, col, [gx, gy, gz]);
      let ao = 1; if (!pt.noAO) { for (const [s, w] of [[.03, .5], [.09, .35], [.2, .3]]) ao -= w * clamp(1 - allD(x + gx * s, y + gy * s, z + gz * s) / s); ao = Math.max(ao, .25); }
      C.push(col[0] * ao, col[1] * ao, col[2] * ao);
      const bs = Object.entries(bw).sort((a, b) => b[1] - a[1]).slice(0, 4), tot = bs.reduce((s, b) => s + b[1], 0);
      for (let i = 0; i < 4; i++) { SI.push(bs[i] ? +bs[i][0] : 0); SW.push(bs[i] ? bs[i][1] / tot : 0); }
    }
    const quad = (a, b, c, d, f) => f ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c);
    for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let l = 1; l < nx - 1; l++) {
      const c = l + j * sy + k * sz, s = g[c] < 0;
      if (s !== g[c + sx] < 0) quad(idx[c - sy - sz], idx[c - sz], idx[c], idx[c - sy], s);
      if (s !== g[c + sy] < 0) quad(idx[c - sx - sz], idx[c - sx], idx[c], idx[c - sz], s);
      if (s !== g[c + sz] < 0) quad(idx[c - sx - sy], idx[c - sy], idx[c], idx[c - sx], s);
    }
  }
  const G = new THREE.BufferGeometry();
  G.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  G.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(SI, 4)); G.setAttribute('skinWeight', new THREE.Float32BufferAttribute(SW, 4)); G.setIndex(I);
  return G;
}

/* ---------- Материалдар ---------- */
export const shared = { uTime: { value: 0 }, uRim: { value: new THREE.Color(.25, .35, .7) }, uWind: { value: 1 }, uPlayer: { value: new THREE.Vector3() }, uSnow: { value: 0 }, uMoonDir: { value: new THREE.Vector3(0, 1, 0) }, uMoonI: { value: 1 }, uFill: { value: new THREE.Color(.1, .08, .07) } };
// Биіктікке тәуелді жұмсақ тұман
THREE.ShaderChunk.fog_pars_vertex = `#ifdef USE_FOG\nvarying float vFogDepth; varying float vFogY;\n#endif`;
THREE.ShaderChunk.fog_vertex = `#ifdef USE_FOG\nvFogDepth = length(mvPosition.xyz); vFogY = (mvPosition.xyz * mat3(viewMatrix)).y;\n#endif`;
THREE.ShaderChunk.fog_pars_fragment = `#ifdef USE_FOG\nuniform vec3 fogColor; varying float vFogDepth; varying float vFogY; uniform float fogDensity;\n#endif`;
THREE.ShaderChunk.fog_fragment = `#ifdef USE_FOG\nfloat ff = fogDensity * vFogDepth; float fogFactor = 1.0 - exp(-ff * ff * exp(-max(vFogY, 0.0) * 0.014) - ff*.35); gl_FragColor.rgb = mix(gl_FragColor.rgb, fogColor, clamp(fogFactor,0.,1.));\n#endif`;

export const GLNOISE = `
float hh(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(hh(i),hh(i+vec3(1,0,0)),f.x),mix(hh(i+vec3(0,1,0)),hh(i+vec3(1,1,0)),f.x),f.y),mix(mix(hh(i+vec3(0,0,1)),hh(i+vec3(1,0,1)),f.x),mix(hh(i+vec3(0,1,1)),hh(i+vec3(1,1,1)),f.x),f.y),f.z);}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n2(vec2 x){vec2 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm2(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+7.1;a*=.5;}return s;}
`;
// Мульт-стиль: бояу дағы + жиек жарығы (rim). o.snow — үстіне қар, o.wind — желге тербелу
export function toon(o = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? .85, metalness: 0, side: o.side ?? THREE.FrontSide });
  if (o.color) m.color.set(o.color);
  const rim = o.rim ?? 1, ns = o.noise ?? 9, na = o.amp ?? .16;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uTime: shared.uTime, uRim: shared.uRim, uFill: shared.uFill, uWind: shared.uWind, uSnow: shared.uSnow, uPlayer: shared.uPlayer });
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vOP; varying vec3 vWN; uniform float uTime,uWind; uniform vec3 uPlayer;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>\nvOP=position;
      ${o.wind ? `{ vec3 ip=vec3(0.); 
      #ifdef USE_INSTANCING
      ip=(modelMatrix*instanceMatrix*vec4(0,0,0,1)).xyz;
      #endif
      float bend=${o.wind === 'grass' ? 'position.y*position.y*.55' : 'position.y*position.y*.0022'};
      float w=sin(uTime*1.6+ip.x*.12+ip.z*.09)+.5*sin(uTime*3.7+ip.x*.6+position.y);
      transformed.x+=w*bend*uWind; transformed.z+=w*.5*bend*uWind;
      ${o.wind === 'grass' ? `vec2 dp=ip.xz-uPlayer.xz; float dl=length(dp); float ps=smoothstep(1.3,.2,dl)*position.y*.7; transformed.xz+=dp/max(dl,.05)*ps; transformed.y-=ps*.5;` : ''} }` : ''}`)
      .replace('#include <defaultnormal_vertex>', `#include <defaultnormal_vertex>\nvWN=(vec4(transformedNormal,0.)*viewMatrix).xyz;`);
    if (o.near) s.fragmentShader = s.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\nif(length(vViewPosition)<${o.near.toFixed(1)} && fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5)>smoothstep(${(o.near*.45).toFixed(2)},${o.near.toFixed(1)},length(vViewPosition))) discard;`);
    if (o.wind) s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', THREE.ShaderChunk.normal_fragment_begin.replace('gl_FrontFacing ? 1.0 : - 1.0', '1.0')).replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n${o.wind === 'tree' ? 'if(length(vViewPosition)<2.6 && fract(sin(dot(floor(gl_FragCoord.xy),vec2(12.9898,78.233)))*43758.5)>smoothstep(.9,2.6,length(vViewPosition))) discard;' : ''}`); /* жапырақ екі жағынан бірдей жарықталады, камераға тиген бұтақ еріп кетеді */
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vOP; varying vec3 vWN; uniform vec3 uRim,uFill; uniform float uSnow;${GLNOISE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat pn=n3(vOP*${ns.toFixed(1)})*.65+n3(vOP*${(ns * 2.7).toFixed(1)}${o.grain ? '*vec3(1.,.15,1.)' : ''})*.35; diffuseColor.rgb*=1.+(pn-.5)*${(na * 2).toFixed(2)};
      ${o.snow ? `float sn=smoothstep(${o.snow === true ? '.35,.62' : o.snow},normalize(vWN).y+(pn-.5)*.35)*uSnow; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.82,.95),sn);` : ''}`)
      .replace('#include <opaque_fragment>', `outgoingLight+=diffuseColor.rgb*uFill; { vec3 vv=normalize(vViewPosition); float rf=pow(1.-clamp(${o.wind ? 'abs(dot(normal,vv))' : 'dot(normal,vv)'},0.,1.),3.); outgoingLight+=uRim*rf*${rim.toFixed(2)}*(.35+.65*clamp(vWN.y*.5+.5,0.,1.))*(.25+diffuseColor.rgb); }\n#include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => JSON.stringify(o);
  return m;
}

/* ---------- Статикалық нысан құрастырушы (ғимарат, қоршау) ---------- */
function rboxTemplate() {
  const P = [], N = [], I = [], s = [-1, -1, 1, 1], inn = [-1, -1, 1, 1]; // [шет, ішкі, ішкі, шет]
  for (let ax = 0; ax < 3; ax++) for (const sg of [-1, 1]) {
    const b = P.length, u = (ax + 1) % 3, v = (ax + 2) % 3;
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) {
      const n = [0, 0, 0]; n[ax] = sg; if (i === 0) n[u] = -1; if (i === 3) n[u] = 1; if (j === 0) n[v] = -1; if (j === 3) n[v] = 1;
      const c = [0, 0, 0]; c[ax] = sg; c[u] = inn[i]; c[v] = inn[j]; const L = Math.hypot(...n);
      P.push(c); N.push(n.map(q => q / L));
    }
    for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const a = b + j * 4 + i; sg > 0 ? I.push(a, a + 1, a + 5, a, a + 5, a + 4) : I.push(a, a + 5, a + 1, a, a + 4, a + 5); }
  }
  return { P, N, I };
}
const RB = rboxTemplate();
export class Builder {
  constructor() { this.P = []; this.N = []; this.C = []; this.I = []; this.m = new THREE.Matrix4(); this.st = []; this._v = new THREE.Vector3(); this._q = new THREE.Matrix4(); this.r = rng(5); }
  push(x, y, z, ry = 0, rx = 0, rz = 0) { this.st.push(this.m.clone()); this.m.multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ'))); return this; }
  pop() { this.m = this.st.pop(); return this; }
  vert(m, p, n, c) { const v = this._v; v.set(...p).applyMatrix4(m); this.P.push(v.x, v.y, v.z); v.set(...n).transformDirection(m); this.N.push(v.x, v.y, v.z); this.C.push(...c); }
  box(x, y, z, sx, sy, sz, c, o = {}) {
    const m = o.ry || o.rx || o.rz ? this.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z)).multiply(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'))) : this.m.clone().multiply(new THREE.Matrix4().makeTranslation(x, y, z));
    const hx = sx / 2, hy = sy / 2, hz = sz / 2, b = Math.min(o.b ?? .03, hx * .9, hy * .9, hz * .9), base = this.P.length / 3, j = 1 + (this.r() - .5) * (o.jit ?? .16);
    RB.P.forEach((p, i) => {
      const n = RB.N[i], q = [p[0] * (hx - b) + n[0] * b, p[1] * (hy - b) + n[1] * b, p[2] * (hz - b) + n[2] * b];
      const ao = o.flat ? 1 : lerp(.72, 1.05, (p[1] + 1) / 2); this.vert(m, q, n, c.map(v => v * j * ao));
    });
    for (const i of RB.I) this.I.push(base + i); return this;
  }
  cyl(a, b, r1, r2, c, seg = 10, cap = true) {
    const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), d = B.clone().sub(A).normalize(), u = new THREE.Vector3(Math.abs(d.y) > .9 ? 1 : 0, Math.abs(d.y) > .9 ? 0 : 1, 0).cross(d).normalize(), v = d.clone().cross(u), base = this.P.length / 3;
    for (let i = 0; i <= seg; i++) { const t = i / seg * TAU, n = u.clone().multiplyScalar(Math.cos(t)).addScaledVector(v, Math.sin(t)), na = n.toArray(); this.vert(this.m, A.clone().addScaledVector(n, r1).toArray(), na, c.map(q => q * .8)); this.vert(this.m, B.clone().addScaledVector(n, r2).toArray(), na, c); }
    for (let i = 0; i < seg; i++) { const k = base + i * 2; this.I.push(k, k + 2, k + 1, k + 1, k + 2, k + 3); }
    if (cap) for (const [C, r, s] of [[A, r1, -1], [B, r2, 1]]) { const k = this.P.length / 3, nn = d.clone().multiplyScalar(s).toArray(); this.vert(this.m, C.toArray(), nn, c); for (let i = 0; i <= seg; i++) { const t = i / seg * TAU; this.vert(this.m, C.clone().addScaledVector(u, Math.cos(t) * r).addScaledVector(v, Math.sin(t) * r).toArray(), nn, c); } for (let i = 1; i <= seg; i++) s > 0 ? this.I.push(k, k + i, k + i + 1) : this.I.push(k, k + i + 1, k + i); }
    return this;
  }
  // Екі жағына еңіс шатыр/призма: ені w (x), ұзындығы l (z), биіктігі h
  prism(x, y, z, w, l, h, c, o = {}) {
    const f = [[-w / 2, 0], [w / 2, 0], [0, h]], q = (p, s) => [x + p[0], y + p[1], z + s * l / 2];
    const tri = (A, B, C, D) => { const e1 = new THREE.Vector3(...B).sub(new THREE.Vector3(...A)), e2 = new THREE.Vector3(...C).sub(new THREE.Vector3(...A)), n = e1.cross(e2).normalize().toArray(), k = this.P.length / 3; for (const p of D ? [A, B, C, D] : [A, B, C]) this.vert(this.m, p, n, c); this.I.push(k, k + 1, k + 2); if (D) this.I.push(k, k + 2, k + 3); };
    tri(q(f[0], 1), q(f[1], 1), q(f[2], 1)); tri(q(f[1], -1), q(f[0], -1), q(f[2], -1)); if (!o.ends) { tri(q(f[1], 1), q(f[1], -1), q(f[2], -1), q(f[2], 1)); tri(q(f[0], -1), q(f[0], 1), q(f[2], 1), q(f[2], -1)); } return this;
  }
  blob(x, y, z, rx, ry, rz, c, o = {}) { // тегіс емес домалақ (тас, қар, пішен)
    const g = o.g || new THREE.IcosahedronGeometry(1, o.d ?? 3), p = g.attributes.position, base = this.P.length / 3, a = o.a ?? .12, f = o.f ?? 1.7, sd = o.seed ?? this.r() * 99, v = new THREE.Vector3();
    const pos = []; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const k = 1 + a * noise3(v.x * f + sd, v.y * f, v.z * f) + a * .5 * noise3(v.x * f * 2.3 + sd, v.y * f * 2.3, v.z * f * 2.3); pos.push([v.x * rx * k, v.y * ry * k, v.z * rz * k]); }
    const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute(pos.flat(), 3)); const key = {}, ns = pos.map(() => null), acc = {};
    for (let i = 0; i < p.count; i += 3) { const [A, B, C] = [pos[i], pos[i + 1], pos[i + 2]], e = new THREE.Vector3(B[0] - A[0], B[1] - A[1], B[2] - A[2]).cross(new THREE.Vector3(C[0] - A[0], C[1] - A[1], C[2] - A[2])); for (const q of [A, B, C]) { const k = q.map(t => t.toFixed(3)).join(); (acc[k] = acc[k] || new THREE.Vector3()).add(e); } }
    pos.forEach(q => { const n = acc[q.map(t => t.toFixed(3)).join()].clone().normalize(); this.vert(this.m, [q[0] + x, q[1] + y, q[2] + z], n.toArray(), c.map(t => t * lerp(.6, 1.05, clamp(q[1] / ry * .5 + .5)))); });
    for (let i = 0; i < p.count; i++) this.I.push(base + i); return this;
  }
  geo() {
    const G = new THREE.BufferGeometry(); G.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3)); G.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3)); G.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3)); G.setIndex(this.I); G.computeBoundingSphere(); return G;
  }
}
export function canvasTex(w, h, draw, o = {}) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); if (o.srgb !== false) t.colorSpace = THREE.SRGBColorSpace; if (o.repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
export const glowTex = canvasTex(128, 128, (g, w) => { const r = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.25, 'rgba(255,255,255,.42)'); r.addColorStop(.6, 'rgba(255,255,255,.09)'); r.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = r; g.fillRect(0, 0, w, w); });
