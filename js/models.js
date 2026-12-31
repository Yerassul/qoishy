// Кейіпкерлер мен жануарлар: SDF-тен мүсінделген, сүйекті модельдер
import { THREE, wrapA, hex, mixC, noise3, worley, clamp, smooth, lerp, damp, sculpt, toon, Builder, canvasTex, TAU } from './core.js';
import { geo as asset, hasAsset } from './assets.js';

export const Q = { detail: 1 };
const mir = (l, f) => l.flatMap(s => f(s));
const V3 = THREE.Vector3;

export class Rig {
  constructor(geo, mat, joints, parents, scale = 1) {
    this.bind = joints; this.parents = parents;
    this.bones = joints.map((p, i) => { const b = new THREE.Bone(), q = parents[i] >= 0 ? joints[parents[i]] : [0, 0, 0]; b.position.set(p[0] - q[0], p[1] - q[1], p[2] - q[2]); b.userData.p0 = b.position.clone(); return b; });
    parents.forEach((p, i) => p >= 0 && this.bones[p].add(this.bones[i]));
    const m = this.mesh = new THREE.SkinnedMesh(geo, mat); m.castShadow = true; m.receiveShadow = true; m.frustumCulled = true;
    this.group = new THREE.Group(); this.group.add(m); m.add(this.bones[0]); this.group.scale.setScalar(scale); this.scale = scale;
    m.updateMatrixWorld(true); m.bind(new THREE.Skeleton(this.bones), new THREE.Matrix4());
    if (!geo.boundingSphere) geo.computeBoundingSphere(); m.boundingSphere = geo.boundingSphere.clone(); m.boundingSphere.radius *= 1.6;
  }
}
// 2D аяқ IK (z,y жазықтығы). bones[i..i+2] — жоғарғы, төменгі, табан. hip — модель кеңістігінде, pp — ата-сүйек еңкеюі
export function legIK(rig, i, hip, ty, tz, footA, bend, pp) {
  const B = rig.bind, a = B[i], b = B[i + 1], c = B[i + 2], L1 = Math.hypot(b[1] - a[1], b[2] - a[2]), L2 = Math.hypot(c[1] - b[1], c[2] - b[2]);
  const y = ty - hip[0], z = tz - hip[1], d = clamp(Math.hypot(y, z), Math.abs(L1 - L2) + .01, L1 + L2 - .002), dir = Math.atan2(z, y);
  const A = Math.acos(clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1)) * bend, a1 = dir - A;
  const ky = Math.cos(a1) * L1, kz = Math.sin(a1) * L1, ay = Math.cos(dir) * d, az = Math.sin(dir) * d, a2 = Math.atan2(az - kz, ay - ky);
  const t1 = wrapA(a1 - Math.atan2(b[2] - a[2], b[1] - a[1])), t2 = wrapA(a2 - Math.atan2(c[2] - b[2], c[1] - b[1]));
  rig.bones[i].rotation.x = t1 - pp; rig.bones[i + 1].rotation.x = t2 - t1; rig.bones[i + 2].rotation.x = footA - t2;
}

/* ================= ТӨРТ АЯҚТЫ ================= */
const QP = [-1, 0, 1, 2, 3, 0, 5, 3, 3, 1, 9, 10, 1, 12, 13, 0, 15, 16, 0, 18, 19];
function quadJoints(s) {
  const L = [s.root, s.chest, s.neck, s.head, s.jaw || s.head, s.tail[0], s.tail[1], [s.ear[0], s.ear[1], s.ear[2]], [-s.ear[0], s.ear[1], s.ear[2]]];
  for (const leg of [s.fl, s.hl]) for (const sg of [1, -1]) for (let k = 0; k < 3; k++) L.push([leg[k][0] * sg, leg[k][1], leg[k][2]]);
  return L;
}
const legPrims = (leg, base, r, col, hoof, extra = {}) => mir([1, -1], sg => {
  const o = base + (sg > 0 ? 0 : 3), p = leg.map(q => [q[0] * sg, q[1], q[2]]);
  return [{ a: p[0], b: p[1], r: r[0], r2: r[1], bone: o, c: col, ...extra }, { a: p[1], b: p[2], r: r[1] * .92, r2: r[2], bone: o + 1, c: col }, { a: p[2], b: [p[3][0], p[3][1] + r[3], p[3][2]], r: r[2], r2: r[3], bone: o + 2, c: col },
  { a: [p[3][0], p[3][1] + r[4] * .55, p[3][2] + r[4] * .1], b: [p[3][0], p[3][1] + r[4] * .55, p[3][2] + r[4] * .8], r: r[4], bone: o + 2, c: hoof, f: [.95, .8, 1] }];
});
const eyesPart = (x, y, z, r, bone, iris, white, dir = [.55, .15, .8]) => ({ cell: r * .33, c: white, cs: .001, noAO: true, prims: [{ e: [x, y, z], s: [r, r, r], bone }, { e: [-x, y, z], s: [r, r, r], bone }],
  color: (X, Y, Z, c, n) => { const s = Math.sign(X), d = n[0] * dir[0] * s + n[1] * dir[1] + n[2] * dir[2], h = n[0] * (dir[0] * s - .3) + n[1] * (dir[1] + .35) + n[2] * dir[2]; return h > .992 ? [1.4, 1.4, 1.4] : d > .9 ? [.005, .005, .01] : d > .62 ? iris : white; } });

const S = {}; // спецификациялар
S.sheep = { scale: 1.12, root: [0, .6, -.12], chest: [0, .64, .2], neck: [0, .74, .36], head: [0, .9, .54], tail: [[0, .64, -.48], [0, .55, -.58]], ear: [.09, .93, .52],
  fl: [[.13, .52, .24], [.135, .4, .2], [.135, .22, .23], [.135, .0, .24]], hl: [[.13, .52, -.3], [.14, .4, -.24], [.14, .23, -.34], [.14, 0, -.31]], hipY: .6, stride: .55, build() {
    const wool = hex(0xe9dfcd), face = hex(0xd9c3a5), dark = hex(0x4a3a35);
    const curl = (x, y, z) => .05 * (1 - worley(x * 9.5, y * 9.5, z * 9.5)) + .012 * noise3(x * 30, y * 30, z * 30);
    return [{ cell: .034, k: .09, ws: .06, c: wool, disp: curl, prims: [{ e: [0, .61, -.05], s: [.275, .27, .42], bone: 0 }, { e: [0, .65, .2], s: [.25, .255, .25], bone: 1 }, { e: [0, .63, -.32], s: [.25, .245, .21], bone: 0 }, { a: [0, .72, .32], b: [0, .87, .48], r: .155, r2: .115, bone: 2 }, { e: [0, 1.0, .52], s: [.085, .055, .09], bone: 3 }, { e: [0, .58, -.51], s: [.14, .13, .09], bone: 5 },
      ...mir([1, -1], s => [{ e: [.145 * s, .47, -.29], s: [.085, .14, .12], bone: s > 0 ? 15 : 18 }, { e: [.14 * s, .48, .22], s: [.075, .12, .1], bone: s > 0 ? 9 : 12 }])],
      color: (x, y, z, c, n) => { const t = clamp(.5 + (1 - worley(x * 9.5, y * 9.5, z * 9.5)) * .75); return mixC(hex(0xb9a78f), c, t).map((v, i) => v * lerp([.62, .6, .66][i], 1.06, smooth(.32, .8, y))); } },
    { cell: .015, k: .035, c: face, prims: [{ a: [0, .93, .55], b: [0, .8, .755], r: .083, r2: .052, bone: 3 }, { e: [0, .785, .775], s: [.05, .042, .045], bone: 3, c: hex(0xc59c86) }, { a: [0, .84, .6], b: [0, .765, .73], r: .05, r2: .032, bone: 4 }, ...mir([1, -1], s => [{ e: [.055 * s, .9, .6], s: [.035, .04, .05], bone: 3 }, { e: [.15 * s, .905, .515], s: [.082, .022, .04], rz: -.35 * s, bone: s > 0 ? 7 : 8, c: hex(0xc7a98e) }, { e: [.018 * s, .8, .818], s: [.008, .006, .008], sub: true, k: .01 }])] },
    eyesPart(.066, .905, .635, .02, 3, hex(0x6b4a1c), hex(0x2c1b10), [.85, .15, .5]),
    { cell: .018, k: .02, c: dark, prims: [...legPrims(this.fl, 9, [.05, .04, .033, .028, .035], dark, hex(0x1b1614)), ...legPrims(this.hl, 15, [.055, .042, .034, .028, .035], dark, hex(0x1b1614))] }];
  } };
const canine = (o) => ({ scale: o.scale, root: [0, .72, -.28], chest: [0, .74, .16], neck: [0, .82, .34], head: [0, .98, .58], jaw: [0, .955, .66], tail: [[0, .76, -.52], [0, .6, -.72]], ear: [.065, 1.09, .61],
  fl: [[.1, .64, .2], [.105, .47, .14], [.105, .22, .19], [.105, 0, .21]], hl: [[.1, .68, -.38], [.105, .47, -.27], [.105, .25, -.46], [.105, 0, -.41]], hipY: .7, stride: .95, build() {
    const { back, side, belly, dark, eye } = o, m = o.mane ?? 1;
    const fur = (x, y, z) => .013 * noise3(x * 20, y * 12 + z * 10, z * 6) + .008 * noise3(x * 40, y * 26 + z * 14, z * 13);
    const paint = (x, y, z, c, n) => { const j = noise3(x * 13, y * 13, z * 6) * .09, t = y + j; let r = mixC(belly, side, smooth(.54, .68, t)); r = mixC(r, back, smooth(.76, .88, t) * (z > .5 ? .4 : 1)); if (z < -.12) r = mixC(r, side, .7 * smooth(.8, .6, y)); if (z > .45 && Math.abs(n[0]) > .4 && y < 1.02) r = mixC(r, belly, .55); return r; };
    return [{ cell: .026, k: .08, ws: .06, c: side, disp: fur, color: paint, prims: [{ e: [0, .69, .15], s: [.17, .235, .27], bone: 1 }, { a: [0, .7, .1], b: [0, .72, -.3], r: .185, r2: .165, f: [.88, 1, 1], bone: 0 }, { e: [0, .72, -.37], s: [.15, .175, .2], bone: 0 }, { a: [0, .78, .24], b: [0, .95, .52], r: .205 * lerp(.76, 1, m), r2: .14 * lerp(.8, 1, m), bone: 2 }, { e: [0, .74, .36], s: [.15 * lerp(.7, 1, m), .19, .14], bone: 2 }, { e: [0, .9, .28], s: [.09, .1 * m, .2], bone: 1 },
      ...mir([1, -1], s => [{ e: [.1 * s, .59, -.33], s: [.075, .19, .14], bone: s > 0 ? 15 : 18 }, { e: [.105 * s, .6, .19], s: [.065, .17, .1], bone: s > 0 ? 9 : 12 }])] },
    { cell: .017, k: .04, c: side, disp: (x, y, z) => z < .72 ? .01 * noise3(x * 30, y * 20, z * 14) : 0, prims: [{ e: [0, 1.025, .63], s: [.098, .085, .115], bone: 3, c: side }, { a: [0, 1.005, .7], b: [0, .975, .885], r: .058, r2: .036, bone: 3, c: mixC(side, belly, .35) }, { a: [0, .955, .68], b: [0, .932, .86], r: .034, r2: .022, bone: 4, c: belly }, { e: [0, .992, .925], s: [.021, .018, .018], bone: 3, c: hex(0x0c0c10), k: .01 }, ...mir([1, -1], s => [{ e: [.09 * s, .975, .58], s: [.055, .085, .075], bone: 3, c: belly }, { a: [.062 * s, 1.08, .61], b: [.084 * s, 1.155 + (o.ears || 0), .59], r: .052, r2: .012, f: [1, 1, .55], bone: s > 0 ? 7 : 8, c: dark, k: .02 }, { a: [.03 * s, 1.062, .735], b: [.075 * s, 1.078, .71], r: .014, bone: 3, c: dark, k: .025 }])] },
    { cell: .008, noAO: true, k: .004, c: [.8, .78, .7], prims: mir([1, -1], s => [{ a: [.026 * s, .965, .865], b: [.026 * s, .932, .868], r: .008, r2: .002, bone: 3 }, { a: [.022 * s, .94, .845], b: [.022 * s, .965, .848], r: .006, r2: .002, bone: 4 }, { a: [.033 * s, .97, .81], b: [.033 * s, .95, .81], r: .006, r2: .002, bone: 3 }]) },
    { cell: .025, k: .07, ws: .07, disp: fur, c: side, color: (x, y, z, c) => mixC(dark, back, smooth(.45, .6, y + noise3(x * 20, y * 20, z * 20) * .05)), prims: [{ a: [0, .76, -.5], b: [0, .6, -.72], r: .065, r2: .1, bone: 5 }, { a: [0, .6, -.72], b: [0, .4, -.84], r: .098, r2: .022, bone: 6 }] },
    { cell: .018, k: .03, c: side, color: (x, y, z, c, n) => y < .07 ? c : mixC(mixC(side, belly, .4), mixC(side, back, smooth(.55, .85, y)), smooth(.2, .5, y)), prims: [...legPrims(this.fl, 9, [.085, .062, .042, .036, .046], side, dark), ...legPrims(this.hl, 15, [.095, .074, .043, .036, .046], side, dark)] }];
  }, eye: o.eye });
S.wolf = canine({ scale: 1.12, back: hex(0x2c313f), side: hex(0x606878), belly: hex(0xb4b4b4), dark: hex(0x1d202a), eye: [3.2, 2.1, .5] });
S.jackal = canine({ scale: .74, mane: .35, ears: .05, back: hex(0x4b3826), side: hex(0xa9793f), belly: hex(0xd9bd8b), dark: hex(0x33251a), eye: [1.6, 2.4, .8] });
S.horse = { scale: 1, root: [0, 1.22, -.35], chest: [0, 1.25, .28], neck: [0, 1.4, .52], head: [0, 1.95, .93], jaw: [0, 1.86, 1.0], tail: [[0, 1.4, -.86], [0, 1.05, -1.05]], ear: [.06, 2.09, .92],
  fl: [[.16, 1.08, .42], [.165, .86, .35], [.165, .47, .41], [.165, 0, .43]], hl: [[.16, 1.18, -.55], [.17, .88, -.42], [.17, .54, -.7], [.17, 0, -.64]], hipY: 1.15, stride: 1.75, build() {
    const c = hex(0x8a4a22), d = hex(0x5a2d16), bl = hex(0x1d1310), w = hex(0xe6dccb);
    const hair = (x, y, z) => .022 * noise3(x * 30, y * 7, z * 16);
    const paint = (x, y, z, q) => mixC(d, q, smooth(.8, 1.3, y));
    return [{ cell: .042, k: .14, ws: .09, c, color: paint, prims: [{ e: [0, 1.17, .3], s: [.245, .3, .33], bone: 1 }, { e: [0, 1.17, -.1], s: [.275, .29, .42], bone: 0 }, { e: [0, 1.24, -.55], s: [.255, .275, .33], bone: 0 }, { a: [0, 1.3, .45], b: [0, 1.86, .88], r: .235, r2: .125, f: [.62, 1, 1], bone: 2 }, ...mir([1, -1], s => [{ e: [.15 * s, 1.03, -.52], s: [.105, .25, .19], bone: s > 0 ? 15 : 18 }, { e: [.155 * s, 1.03, .4], s: [.085, .2, .13], bone: s > 0 ? 9 : 12 }])] },
    { cell: .022, k: .06, c, prims: [{ a: [0, 1.97, .92], b: [0, 1.7, 1.24], r: .118, r2: .068, f: [.82, 1, 1], bone: 3 }, { e: [0, 1.87, .96], s: [.075, .115, .1], bone: 3 }, { e: [0, 1.665, 1.27], s: [.062, .062, .07], bone: 3, c: hex(0x4a3029) }, { a: [0, 1.8, 1.04], b: [0, 1.63, 1.21], r: .055, r2: .04, bone: 4, c: d }, ...mir([1, -1], s => [{ a: [.055 * s, 2.06, .9], b: [.07 * s, 2.2, .92], r: .036, r2: .008, f: [1, 1, .6], bone: s > 0 ? 7 : 8, k: .02 }, { e: [.03 * s, 1.675, 1.333], s: [.012, .016, .012], sub: true, k: .012 }])], color: (x, y, z, q, n) => Math.abs(x) < .034 + noise3(1, y * 12, 3) * .012 && n[2] + n[1] > .7 && y > 1.7 ? w : q },
    eyesPart(.092, 1.935, 1.02, .027, 3, hex(0x3a2110), hex(0x1a0f0a), [.9, .1, .35]),
    { cell: .028, k: .05, c: bl, disp: hair, prims: [{ a: [0, 2.08, .9], b: [0, 1.97, 1.05], r: .045, r2: .018, bone: 3 }, ...[0, .2, .4, .6, .8, 1].map(t => ({ a: [.02, lerp(2.07, 1.52, t), lerp(.82, .32, t)], b: [.11, lerp(1.86, 1.3, t), lerp(.8, .42, t)], r: .05, r2: .025, bone: t < .2 ? 3 : 2 })), { a: [0, 2.07, .82], b: [0, 1.52, .3], r: .045, bone: 2, f: [.7, 1, 1] }] },
    { cell: .032, k: .08, c: bl, disp: hair, prims: [{ a: [0, 1.4, -.84], b: [0, 1.1, -1.03], r: .055, r2: .095, bone: 5 }, { a: [0, 1.1, -1.03], b: [0, .55, -1.06], r: .095, r2: .03, bone: 6 }] },
    { cell: .027, k: .05, c, prims: [...legPrims(this.fl, 9, [.1, .078, .05, .042, .058], c, bl), ...legPrims(this.hl, 15, [.12, .085, .05, .042, .058], c, bl)], color: (x, y, z, q) => y > .1 && y < .3 ? w : y > .1 && y < .55 ? mixC(w, d, smooth(.3, .34, y)) : q },
    // тоқым, ер, жүген
    { cell: .028, k: .03, c: hex(0x7a1f25), prims: [{ e: [0, 1.19, -.06], s: [.305, .32, .36], bone: 0 }, { a: [-1, .72, -.06], b: [1, .72, -.06], r: .33, sub: true, k: .02 }], color: (x, y, z, q) => { const u = Math.abs(z + .06), v = 1.2 - y; if (y < 1.1 && y > 1.06 || u > .255) return hex(0xd9a441); if (y < 1.28 && Math.abs(Math.abs(((z + 1) * 9 % 1) - .5) - ((y * 9) % 1)) < .16) return hex(0xe3b95c); return q; } },
    { cell: .024, k: .05, c: hex(0x4a2814), prims: [{ e: [0, 1.48, -.08], s: [.19, .065, .25], bone: 0 }, { a: [-.12, 1.5, -.29], b: [.12, 1.5, -.29], r: .055, bone: 0 }, { a: [0, 1.48, .12], b: [0, 1.6, .16], r: .05, r2: .036, bone: 0, c: hex(0xa06a2c) }, ...mir([1, -1], s => [{ a: [.3 * s, 1.34, -.02], b: [.325 * s, .98, .0], r: .016, bone: 0 }, { a: [.33 * s, .95, -.06], b: [.33 * s, .95, .06], r: .018, bone: 0, c: hex(0x8a8d95) }])] },
    { cell: .014, k: .008, c: hex(0x2d1710), prims: [...mir([1, -1], s => [{ a: [.1 * s, 2.03, .87], b: [.075 * s, 1.75, 1.13], r: .011, bone: 3 }, { a: [.075 * s, 1.75, 1.13], b: [.29 * s, 1.5, .3], r: .009, bone: 2 }, { a: [.29 * s, 1.5, .3], b: [.06 * s, 1.68, .1], r: .009, bone: 1 }]), { a: [-.072, 1.79, 1.17], b: [.072, 1.79, 1.17], r: .012, bone: 3 }] }];
  } };
// қазақ төбеті: ірі сүйекті, жуан аяқ, салпаң құлақ, иірілген құйрық
S.dog = { scale: .96, root: [0, .7, -.3], chest: [0, .72, .16], neck: [0, .82, .34], head: [0, 1.0, .54], jaw: [0, .94, .63], tail: [[0, .82, -.5], [0, 1.0, -.62]], ear: [.095, 1.075, .52],
  fl: [[.115, .66, .22], [.125, .45, .15], [.125, .19, .2], [.125, 0, .215]], hl: [[.11, .7, -.38], [.12, .45, -.25], [.12, .235, -.45], [.12, 0, -.4]], hipY: .7, stride: .95, build() {
    const w = hex(0xf0e6d2), t = hex(0xb07a42), b = hex(0x3a261c), g = hex(0xd8c6a6);
    const fur = (x, y, z) => .016 * noise3(x * 17, y * 11 + z * 9, z * 7) + .008 * noise3(x * 38, y * 26 + z * 14, z * 13);
    const paint = (x, y, z, c, n) => { const j = noise3(x * 5 + 3, y * 5, z * 4.2) + noise3(x * 16, y * 16, z * 9) * .22, k = smooth(.02, .16, j + (y - .74) * 1.7 - Math.max(0, z - .3) * 1.4); let q = mixC(mixC(g, w, smooth(.4, .62, y)), t, k); return mixC(q, b, k * smooth(.84, .98, y + j * .08) * .75); };
    return [{ cell: .028, k: .09, ws: .07, c: w, disp: fur, color: paint, prims: [{ e: [0, .69, .16], s: [.2, .235, .26], bone: 1 }, { a: [0, .71, .1], b: [0, .73, -.3], r: .2, r2: .175, f: [.95, 1, 1], bone: 0 }, { e: [0, .73, -.36], s: [.175, .18, .19], bone: 0 }, { a: [0, .78, .24], b: [0, .95, .48], r: .19, r2: .148, bone: 2 }, { e: [0, .72, .35], s: [.15, .18, .13], bone: 2 },
      ...mir([1, -1], s => [{ e: [.115 * s, .58, -.33], s: [.09, .2, .155], bone: s > 0 ? 15 : 18 }, { e: [.12 * s, .58, .2], s: [.08, .18, .115], bone: s > 0 ? 9 : 12 }])] },
    { cell: .017, k: .045, c: w, disp: (x, y, z) => z < .68 ? .009 * noise3(x * 30, y * 20, z * 14) : 0, color: (x, y, z, c, n) => c === w ? mixC(w, t, smooth(.045, .085, Math.abs(x) + (y - 1.04) * .12) * smooth(.74, .62, z)) : c, prims: [{ e: [0, 1.035, .58], s: [.125, .108, .125], bone: 3 }, { a: [0, 1.0, .66], b: [0, .975, .8], r: .078, r2: .06, f: [1.05, .92, 1], bone: 3 }, { a: [0, .935, .64], b: [0, .915, .775], r: .044, r2: .034, bone: 4, c: g }, { e: [0, 1.0, .862], s: [.03, .024, .022], bone: 3, c: hex(0x0c0c10), k: .01 },
      ...mir([1, -1], s => [{ e: [.085 * s, .985, .57], s: [.055, .07, .07], bone: 3 }, { a: [.1 * s, 1.1, .53], b: [.165 * s, .985, .55], r: .04, r2: .046, f: [.55, 1, 1], bone: s > 0 ? 7 : 8, c: b, k: .02 }])] },
    eyesPart(.063, 1.05, .675, .018, 3, hex(0x5a3414), hex(0x1a0f0a), [.45, .1, .85]),
    { cell: .026, k: .08, ws: .07, disp: fur, c: w, color: (x, y, z, c) => mixC(t, w, smooth(.98, 1.08, y + noise3(x * 12, y * 12, z * 12) * .06)), prims: [{ a: [0, .8, -.5], b: [0, 1.0, -.63], r: .062, r2: .07, bone: 5 }, { a: [0, 1.0, -.63], b: [0, 1.12, -.56], r: .07, r2: .064, bone: 6 }, { a: [0, 1.12, -.56], b: [0, 1.1, -.45], r: .06, r2: .03, bone: 6 }] },
    { cell: .021, k: .04, ws: .05, c: w, disp: (x, y, z) => y > .3 ? .008 * noise3(x * 26, y * 18, z * 16) : 0, color: (x, y, z, c, n) => c === w ? mixC(g, w, smooth(.05, .5, y)) : c, prims: [...legPrims(this.fl, 9, [.098, .075, .056, .049, .062], w, g), ...legPrims(this.hl, 15, [.11, .086, .054, .047, .062], w, g)] }];
  } };
S.bear = { scale: 1.25, root: [0, .82, -.35], chest: [0, .86, .22], neck: [0, .88, .5], head: [0, .93, .76], jaw: [0, .87, .86], tail: [[0, .92, -.72], [0, .85, -.78]], ear: [.1, 1.07, .72],
  fl: [[.2, .7, .28], [.21, .48, .22], [.21, .2, .26], [.21, 0, .3]], hl: [[.19, .72, -.42], [.21, .46, -.32], [.21, .22, -.5], [.21, 0, -.44]], hipY: .75, stride: .95, build() {
    const c = hex(0x5a3a24), d = hex(0x3a2417), m = hex(0xa57f58), fur = (x, y, z) => .026 * noise3(x * 15, y * 9 + z * 8, z * 7) + .012 * noise3(x * 34, y * 20, z * 14);
    return [{ cell: .036, k: .13, ws: .09, c, disp: fur, color: (x, y, z, q) => mixC(d, q, smooth(.45, .95, y + noise3(x * 9, y * 9, z * 9) * .1)), prims: [{ e: [0, .84, .18], s: [.31, .33, .36], bone: 1 }, { e: [0, 1.04, .12], s: [.2, .2, .27], bone: 1 }, { e: [0, .8, -.2], s: [.32, .33, .4], bone: 0 }, { e: [0, .82, -.45], s: [.3, .31, .3], bone: 0 }, { a: [0, .9, .4], b: [0, .94, .7], r: .24, r2: .18, bone: 2 }, ...mir([1, -1], s => [{ e: [.19 * s, .6, -.4], s: [.14, .24, .19], bone: s > 0 ? 15 : 18 }, { e: [.2 * s, .62, .26], s: [.13, .24, .16], bone: s > 0 ? 9 : 12 }]), { e: [0, .9, -.72], s: [.06, .06, .05], bone: 5 }] },
    { cell: .021, k: .05, c, disp: (x, y, z) => z < .92 ? .012 * noise3(x * 26, y * 20, z * 14) : 0, prims: [{ e: [0, .97, .77], s: [.165, .15, .17], bone: 3 }, { a: [0, .93, .88], b: [0, .905, 1.03], r: .085, r2: .06, bone: 3, c: m }, { a: [0, .87, .86], b: [0, .845, .99], r: .055, r2: .036, bone: 4, c: m }, { e: [0, .935, 1.085], s: [.032, .026, .024], bone: 3, c: hex(0x0c0a0a), k: .01 }, ...mir([1, -1], s => [{ e: [.12 * s, 1.09, .73], s: [.055, .06, .035], bone: s > 0 ? 7 : 8, c: d, k: .03 }])] },
    eyesPart(.075, .99, .905, .018, 3, hex(0x2a160a), hex(0x120a06), [.45, .1, .85]),
    { cell: .026, k: .05, c: d, prims: [...legPrims(this.fl, 9, [.14, .115, .088, .075, .085], d, hex(0x17100c)), ...legPrims(this.hl, 15, [.16, .12, .088, .075, .085], d, hex(0x17100c))] }];
  } };
S.hare = { scale: .5, root: [0, .3, -.2], chest: [0, .3, .1], neck: [0, .36, .22], head: [0, .47, .34], tail: [[0, .36, -.4], [0, .38, -.46]], ear: [.035, .56, .3],
  fl: [[.07, .22, .16], [.075, .15, .1], [.075, .07, .15], [.075, 0, .17]], hl: [[.09, .26, -.22], [.11, .16, -.08], [.11, .07, -.26], [.11, 0, -.2]], hipY: .28, stride: .7, build() {
    const c = hex(0xddd3c4), d = hex(0x8d7a66), f = (x, y, z) => .012 * noise3(x * 30, y * 22, z * 16);
    return [{ cell: .024, k: .07, c, disp: f, color: (x, y, z, q) => mixC(q, d, smooth(.36, .5, y + noise3(x * 20, y * 20, z * 20) * .06) * .7), prims: [{ e: [0, .3, -.18], s: [.14, .17, .22], bone: 0 }, { e: [0, .27, .1], s: [.105, .13, .16], bone: 1 }, { a: [0, .34, .18], b: [0, .46, .32], r: .08, bone: 2 }, { e: [0, .48, .36], s: [.075, .08, .105], bone: 3 }, { e: [0, .38, -.42], s: [.05, .05, .045], bone: 5, c: hex(0xffffff) }, ...mir([1, -1], s => [{ e: [.1 * s, .22, -.18], s: [.06, .13, .13], bone: s > 0 ? 15 : 18 }, { a: [.03 * s, .55, .31], b: [.06 * s, .8, .24], r: .028, r2: .018, f: [1, 1, .6], bone: s > 0 ? 7 : 8, k: .02 }])] }, eyesPart(.06, .5, .4, .017, 3, hex(0x2a160a), hex(0x120a06), [.9, .1, .35]),
    { cell: .017, k: .03, c, prims: [...legPrims(this.fl, 9, [.04, .03, .024, .022, .028], c, d), ...legPrims(this.hl, 15, [.07, .045, .028, .024, .034], c, d)] }];
  } };
for (const k in S) { const s = S[k]; s.joints = quadJoints(s); }

const cache = {};
export function buildQuadGeo(kind) { return cache[kind] || (cache[kind] = hasAsset(kind) ? asset(kind) : sculpt(S[kind].build(), Q.detail * ({ sheep: .9, hare: .8, bear: .85 }[kind] || 1))); }
const mats = {};
export class Quad {
  // алыстағы үйірге жеңіл тор
  far(v) { if (this.lo === v || !hasAsset(this.kind + 'L')) return; this.lo = v; this.rig.mesh.geometry = v ? asset(this.kind + 'L') : buildQuadGeo(this.kind); }
  constructor(kind, tint) {
    const s = this.s = S[kind]; this.kind = kind;
    const mk = kind + (tint || ''); if (!mats[mk]) { mats[mk] = toon({ near: kind === 'horse' ? 1.2 : 2.2, rough: .9, noise: kind === 'sheep' ? 14 : 22, amp: .13, rim: kind === 'horse' ? .8 : 1.1 }); if (tint) mats[mk].color.set(tint); }
    this.rig = new Rig(buildQuadGeo(kind), mats[mk], s.joints, QP, s.scale); this.group = this.rig.group; this.root = new THREE.Group(); this.root.add(this.group);
    this.ph = Math.random(); this.t = Math.random() * 99; this.sp = 0; this.headP = 0; this.headY = 0; this.jaw = 0; this.dead = 0; this.crouch = 0; this.hop = 0; this.bend = 0; this.pitch = 0; this.roll = 0;
    if (s.eye) { const g = new THREE.SphereGeometry(.017, 8, 6), m = new THREE.MeshBasicMaterial({ color: new THREE.Color(...s.eye) }); this.eyes = [1, -1].map(q => { const e = new THREE.Mesh(g, m); e.position.set(.0585 * q, .067, .139); e.scale.set(.62, .62, .4); this.rig.bones[3].add(e); return e; }); }
  }
  // speed м/с; кеңістікте аяқ сырғымайтын адым
  update(dt, speed, o = {}) {
    const s = this.s, r = this.rig, B = r.bones, J = s.joints, k = s.scale; this.t += dt; speed /= k;
    this.sp = lerp(this.sp, speed, 1 - Math.exp(-9 * dt)); const v = Math.abs(this.sp), ref = s.stride, w = v / ref;
    // адым кезеңдері: адым LH-LF-RH-RF, желіс диагональ жұп, шабыста артқы екеу, алдыңғы екеу, содан соң аяқ бауырына жиналып ауада ұшады
    const run = smooth(3.4, 6.2, w), mv = smooth(.03, .35, w), hs = this.kind === 'horse', trot = smooth(1.6, 2.4, w), fast = hs ? smooth(9, 16, v) : smooth(6, 10, w), beta = lerp(lerp(.64, hs ? .42 : .46, trot), lerp(hs ? .31 : .27, hs ? .235 : .2, fast), run), freq = v < .02 ? 0 : hs ? (v < 1.7 ? .32 + v * .334 : .72 + v * .1) + .3 * trot * (1 - run) : Math.min(3.1, (.75 + w * .42) * (kFreq[this.kind] || 1)) * (v < 1.1 ? .45 + .5 * v : 1);
    this.ph += freq * dt; const Str = freq ? Math.min(v * beta / freq, ref * 1.5) : 0, ph = this.ph, off = [.75, .25, 0, .5], tr = [.5, 0, 0, .5], gl = hs || this.kind === 'sheep' ? [.78, -.08, .13, .25] : [.73, -.17, .25, .15];
    const g = (ph + .25) * TAU, at = t => Math.cos(g - t * TAU), bob = (lerp(.01, .03, trot) * Math.sin(ph * 2 * TAU + (trot > .5 ? 2.2 : 0)) * (1 - run) + run * (hs ? .05 : .06) * at(.86)) * mv * ref;
    const breathe = Math.sin(this.t * 1.7) * .006, D = this.dead, idle = 1 - mv;
    const arch = run * (hs ? .11 : lerp(.2, .34, fast)) * at(.88), flex = -arch, bp = run * (hs ? .085 : .06) * at(.58) - arch * .45 + this.pitch - (this.rear || 0) + (() => { /* құлау, жату және тұру: ат алдымен алдыңғы аяғына, қой мен ит артқы аяғына тұрады */
      const F = this.fl, u = F ? this.gu || 0 : 0, r = this.rest || 0, a = 1 - smooth(.3, .64, u), b = 1 - smooth(.56, .97, u); const lf = F ? hs ? a : b : r, lh = F ? hs ? b : a : r; this.lh = lh * s.hipY * .58; this.lw = Math.max(lf, lh); this.rl = F ? this.tum * (u > 0 ? 1 - smooth(.02, .34, u) : 1) : 0; this.sd = F ? smooth(.25, 1, Math.abs(wrapA(this.rl))) : 0; return Math.asin(clamp((lf - lh) * s.hipY * .58 / (s.fl[0][2] - s.hl[0][2]), -.8, .8)); })(), sway = mv * (1 - run) * (1 - trot * .6);
    const ry = J[0][1] + bob + breathe + this.hop - this.crouch * s.hipY * .3 - D * s.hipY * .62 + (this.rear || 0) * .1 - this.lh;
    B[0].position.y = ry; B[0].rotation.set(bp, 0, this.roll + this.rl + D * 1.5 + sway * .035 * Math.sin(ph * TAU + .6), 'YXZ'); B[1].rotation.set(-flex, this.bend * .5, 0);
    B[0].rotation.y = -this.bend * .3 + sway * .05 * Math.sin(ph * TAU); B[0].position.x = sway * .018 * ref * Math.sin(ph * TAU + .6);
    const gz = o.graze || 0, nd = run * (hs ? .13 : .08) * at(.6) + (1 - run) * (1 - trot * .7) * .07 * Math.sin(ph * 2 * TAU + 1) * mv, nk = (hs ? fast * .4 + run * .06 : run * .3) - this.headP * .5 - arch * .5 - bp * .75 + nd;
    B[2].rotation.set(nk + gz * .95 + this.crouch * .35, this.headY * .5 + this.bend * .4, 0); B[3].rotation.set(-this.headP * .5 + gz * .45 - this.crouch * .3 + arch * .2 - (hs ? fast * .26 : run * .24) - nd * .7 + idle * .04 * Math.sin(this.t * .8), this.headY * .5, D * -.3);
    B[4].rotation.x = this.jaw * .55 + gz * (.12 + .12 * Math.sin(this.t * 9));
    const tw = Math.sin(this.t * 2.3) * (.12 + .15 * mv); B[5].rotation.set((this.kind === 'sheep' ? 0 : run * .55 + (o.tail || 0)) - D * .4, tw, 0); B[6].rotation.set(run * .4 + (o.tail || 0) * .5, tw * 1.4, 0);
    const er = -.1 - Math.max(o.ears || 0, fast * .8) * .7 + .12 * Math.max(0, Math.sin(this.t * 1.1 + 2)) ** 8; B[7].rotation.set(er, 0, 0); B[8].rotation.set(er * .9, 0, 0);
    const p0 = [ry, J[0][2]], c = Math.cos(bp), sn = Math.sin(bp), rot = (y, z, C, S) => [y * C - z * S, y * S + z * C];
    const cr = rot(J[1][1] - J[0][1], J[1][2] - J[0][2], c, sn), ch = [p0[0] + cr[0], p0[1] + cr[1]], cp = bp - flex, cc = Math.cos(cp), cs = Math.sin(cp);
    this.hit = 0; for (let l = 0; l < 4; l++) {
      const front = l < 2, i = 9 + l * 3, h = J[i], par = front ? J[1] : J[0], q = front ? rot(h[1] - par[1], h[2] - par[2], cc, cs) : rot(h[1] - par[1], h[2] - par[2], c, sn), hip = front ? [ch[0] + q[0], ch[1] + q[1]] : [p0[0] + q[0], p0[1] + q[1]];
      const f = (((ph + lerp(lerp(off[l], tr[l], trot), gl[l], run)) % 1) + 1) % 1, f1 = f - freq * dt, ank = J[i + 2], toe = (front ? s.fl : s.hl)[3], az = ank[2] - toe[2];
      if (f1 < 0 && mv > .3) this.hit |= 1 << l; let z = toe[2] + run * (front ? .06 : .1) * s.hipY, y = 0, fa = 0; if (f < beta) { const q = f / beta; z += (.5 - q) * Str; fa = (lerp(-.12, .2, q) + .4 * smooth(.7, 1, q)) * mv; y = .03 * s.hipY * smooth(.8, 1, q) * mv; } else { const u = (f - beta) / (1 - beta), e = u * u * (3 - 2 * u); z += (e - .5) * Str; const ys = Math.sin(Math.PI * Math.pow(u, front ? .82 : .74)); y = (ys * lerp(lerp(.15, .23, trot), hs ? .42 : .34, run) + .03 * (1 - u) * (1 - u)) * s.hipY * mv; z += run * (hs ? .3 : .2) * s.hipY * Math.sin(Math.PI * u) * (u - .4) * 1.6; fa = (lerp(.6, -.12, smooth(.1, .95, u)) + ys * (front ? 1.15 : .55) * lerp(.75, 1, run) * (1 - smooth(.6, 1, u) * .6)) * mv; }
      if (o.kick && !front) { z -= .3 * o.kick; y += .4 * o.kick; }
      if (this.rear && front) { y += this.rear * 1.05; z += this.rear * .1; fa = -.6 * this.rear; }
      if (this.air) { y += .12 * this.air * s.hipY; z += (front ? .25 : -.3) * this.air * s.hipY; }
      z = lerp(z, toe[2] + (front ? .3 : -.2) * s.hipY, D); y = lerp(y, .1, D); if (this.lw > .01) { const k = this.lw, d = this.sd, w = Math.sin(this.t * 13 + l * 1.9) * (this.gu > 0 ? 0 : 1); z = lerp(z, lerp(toe[2] + (front ? -.12 : .3) * s.hipY, hip[1] + (front ? .16 : -.12) * s.hipY + w * .16 * s.hipY, d), k); y = lerp(y, lerp(.01, hip[0] - (.72 + w * .12) * s.hipY, d), k); fa = lerp(fa, lerp(front ? 1.5 : .9, .5, d), k); }
      const fy = ank[1] * Math.cos(fa) - az * Math.sin(fa), fz = ank[1] * Math.sin(fa) + az * Math.cos(fa);
      legIK(r, i, hip, y + fy, z + fz, fa, front ? 1 : -1, front ? cp : bp);
    }
  }
}
const kFreq = { sheep: 1.15, wolf: .95, jackal: 1.1, horse: .85, bear: .8, dog: .95, hare: .8 };

/* ================= ҚОЙШЫ ================= */
const HJ = [[0, .95, 0], [0, 1.1, 0], [0, 1.3, 0], [0, 1.5, .0], [.2, 1.41, 0], [.37, 1.22, -.01], [.53, 1.04, .02], [-.2, 1.41, 0], [-.37, 1.22, -.01], [-.53, 1.04, .02], [.105, .9, 0], [.115, .5, .015], [.115, .1, -.01], [-.105, .9, 0], [-.115, .5, .015], [-.115, .1, -.01], [0, 1.0, .1], [0, 1.0, -.1]];
const HP = [-1, 0, 1, 2, 2, 4, 5, 2, 7, 8, 0, 10, 11, 0, 13, 14, 0, 0];
// кейіпкерлер: түсі, бас киімі, бет-әлпеті. Сүйегі мен қимылы ортақ
// st: бастапқы стата, mx: шегі (0–10). Рет: қуат, мергендік, садақ, шабандоздық, қойшылық, төзім. ab: өз қабілеті
export const HEROES = [
  { id: 'aibek', name: 'Айбек', sub: 'Жас қойшы, құндыз бөрікті', role: 'Қарапайым бала', gun: 'rifle', ab: 'learn', abn: 'Зерек', abd: 'Тәжірибені 30% тез жинайды', st: [3, 4, 2, 4, 3, 5], mx: [7, 8, 5, 7, 7, 7], re: 2, c: [0x8c5529, 0x6b3d1d, 0xc9a97e, 0x262b45, 0x3b2620, 0xd79a70, 0x6e4327, 0x3d271b, 0x17110f] },
  { id: 'aru', name: 'Ару', sub: 'Үкілі бөрік, қос бұрым', role: 'Садақшы', gun: 'bow', ab: 'quiet', abn: 'Жеңіл қол', abd: 'Садақты тез тартады, жебесі қатты тиеді', st: [3, 3, 6, 3, 3, 3], mx: [6, 6, 10, 6, 6, 7], re: 2, c: [0x9c2436, 0x6d1526, 0xf0e4d2, 0x3a2a4a, 0x6a2c2a, 0xe2ab84, 0xa62a3c, 0xf2e8da, 0x1a1110] },
  { id: 'ata', name: 'Сәкен ата', sub: 'Ақ қалпақ, ақ сақал', role: 'Кәнігі қойшы', gun: 'rifle', ab: 'calm', abn: 'Қой тілі', price: 15, abd: 'Қой сирек бөлінеді, үркіген үйір тез тынышталады', re: 2.5, st: [3, 4, 2, 3, 8, 2], mx: [5, 7, 5, 5, 10, 5], c: [0x2f5548, 0x1f3b34, 0xd8c8ac, 0x3a3230, 0x30241f, 0xc98d66, 0xece6d8, 0x23211f, 0xe6e2da] },
  { id: 'mergen', name: 'Мерген', sub: 'Қасқыр ішік, құлақты тымақ', role: 'Мерген', gun: 'sniper', ab: 'steady', abn: 'Дәл көз', abd: 'Қолы дірілдемейді, басқа тиген оғы өлтіре жазады', re: 1, price: 30, st: [5, 8, 4, 3, 2, 4], mx: [9, 10, 7, 6, 5, 7], c: [0x2c3a58, 0x1b2540, 0x8f939c, 0x2a2624, 0x1f1a1a, 0xc88a60, 0x3b4664, 0x7c8089, 0x1a1412] },
  { id: 'dauren', name: 'Дәурен', sub: 'Ақ шапан, қызыл бөрік', role: 'Шабандоз', gun: 'rifle', ab: 'rider', abn: 'Ат құлағында ойнау', abd: 'Аты тез әрі ұзақ шабады, сүрінсе де сирек құлайды', re: 2, price: 20, st: [4, 3, 4, 8, 4, 4], mx: [7, 6, 7, 10, 7, 6], c: [0xe4ddd0, 0xb9ac9a, 0x8a5a30, 0x25305a, 0x241a18, 0xd19265, 0xb3261e, 0x5b3a22, 0x120d0c] },
  { id: 'zere', name: 'Зере', sub: 'Ақ кимешек, жасыл шапан', role: 'Емші', gun: 'bow', ab: 'heal', abn: 'Шипагер', abd: 'Дәрі екі есе күшті, қасындағы жаралы қой мен ит өзі жазылады', re: 2.5, price: 25, st: [4, 3, 4, 3, 6, 4], mx: [7, 6, 7, 6, 9, 7], c: [0x2f7a5a, 0x1e5340, 0xf3eee4, 0x4a2a3a, 0x5a2a24, 0xe0ab86, 0xf4f0e8, 0xf4f0e8, 0x1a1210] },
  { id: 'tolegen', name: 'Төлеген', sub: 'Түлкі тымақ, иығында бүркіт', role: 'Құсбегі', gun: 'rifle', ab: 'eagle', abn: 'Бүркіт көзі', abd: 'Жыртқыш пен бөлінген қойды радардан алыстан көреді', re: 1, price: 35, st: [5, 5, 5, 5, 4, 4], mx: [8, 8, 8, 8, 7, 7], c: [0x6a4a30, 0x432c1c, 0xc8702c, 0x2c2a30, 0x2a1c16, 0xc78a5e, 0x7a4a26, 0xd27a30, 0x191310] },
  { id: 'qairat', name: 'Қайрат', sub: 'Дулыға, темір сауыт', role: 'Батыр', gun: 'rifle', ab: 'brave', abn: 'Қара күш', abd: 'Тістегенде жаны аз кетеді, пышағы екі есе қатты тиеді', re: 1.5, price: 40, st: [8, 4, 5, 4, 2, 6], mx: [10, 7, 8, 7, 5, 9], c: [0x5a2f2a, 0x3a1c1a, 0x4a3628, 0x26262e, 0x201a1a, 0xc48558, 0x8b929c, 0x5c636e, 0x120e0c] }
];
function heroParts(id = 'aibek') {
  const HV = HEROES.find(h => h.id === id) || HEROES[0], [coat, coatD, fur, pants, boot, skin, hat, hatF, hair] = HV.c.map(hex), ar = id === 'aru', kim = id === 'zere', girl = ar || kim, old = id === 'ata', tol = id === 'tolegen', mer = id === 'mergen' || tol, bat = id === 'qairat', dau = id === 'dauren', wS = girl ? .9 : bat ? 1.1 : 1, met = hex(0x8d95a0), gld = hex(0xd9a441);
  const fluff = (x, y, z) => .016 * (1 - worley(x * 26, y * 26, z * 26)) + .012 * noise3(x * 40, y * 40, z * 40);
  const ring = (y, rx, rz, r, n, bone, z0 = 0) => Array.from({ length: n }, (_, i) => { const a = i / n * TAU, b = (i + 1) / n * TAU, bn = typeof bone === 'function' ? bone(Math.cos((a + b) / 2)) : bone; return { a: [Math.sin(a) * rx, y, z0 + Math.cos(a) * rz], b: [Math.sin(b) * rx, y, z0 + Math.cos(b) * rz], r, bone: bn }; });
  const fb = c => c > .35 ? 16 : c < -.35 ? 17 : 0, fc = (x, y, z, c) => mixC(c.map(v => v * .5), c, clamp(.3 + (1 - worley(x * 26, y * 26, z * 26)) * 1.1));
  const hs = 1.0, H = [0, 1.665, .01];
  return [
    { cell: .021, k: .07, ws: .055, c: coat, disp: (x, y, z) => .008 * Math.sin(x * 26 + Math.sin(y * 9) * 1.5) * smooth(1.02, .7, y) + .006 * noise3(x * 9, y * 9, z * 9), color: (x, y, z, c, n) => { let q = mixC(coatD, coat, smooth(.6, 1.35, y + noise3(x * 7, y * 7, z * 7) * .12)); if (Math.abs(x) < .008 && z < 0) q = q.map(v => v * .6); return q; }, prims: [
      { e: [0, 1.32, girl ? .012 : 0], s: [.195 * wS, .175, .15], bone: 2 }, { e: [0, 1.4, -.01], s: [.2, .085, .12], bone: 2 }, { e: [0, 1.12, 0], s: [girl ? .14 : old ? .178 : .165, .2, girl ? .125 : old ? .158 : .14], bone: 1 }, { a: [0, 1.0, 0], b: [0, .9, 0], r: .165, r2: .185, f: [1, 1, .88], bone: 0 },
      { a: [0, .93, .03], b: [0, .63, .1], r: .165, r2: .19, f: [1.27, 1, .84], bone: 16 }, { a: [0, .93, -.03], b: [0, .63, -.1], r: .165, r2: .19, f: [1.27, 1, .84], bone: 17 }, { a: [-1, .3, 0], b: [1, .3, 0], r: .29, sub: true, k: .02 }] },
    ...[1, -1].map(s => ({ cell: .017, k: .05, ws: .05, c: coat, disp: (x, y, z) => .007 * noise3(x * 14, y * 14, z * 14), color: (x, y, z) => mixC(coatD, coat, smooth(1.0, 1.35, y)), prims: [{ e: [.19 * s, 1.41, 0], s: [.075, .072, .075], bone: 2 }, { a: [.2 * s, 1.41, 0], b: [.37 * s, 1.22, -.01], r: .07, r2: .064, bone: s > 0 ? 4 : 7 }, { a: [.37 * s, 1.22, -.01], b: [.5 * s, 1.075, .015], r: .063, r2: .064, bone: s > 0 ? 5 : 8 }] })),
    { cell: .017, k: .03, c: fur, disp: fluff, color: fc, prims: [...ring(.62, .258, .238, .036, 14, fb), ...ring(1.475, .115, .1, .052, 10, 2, -.005), { a: [.0, 1.42, .135], b: [0, 1.14, .15], r: .026, bone: 2 }, { a: [0, 1.0, .165], b: [0, .66, .24], r: .027, bone: 16 }, ...[1, -1].map(s => ({ a: [.475 * s, 1.103, .012], b: [.507 * s, 1.066, .017], r: .07, bone: s > 0 ? 5 : 8 }))] },
    ...[1, -1].map(s => ({ cell: .02, k: .04, ws: .05, c: pants, prims: [{ a: [.105 * s, .9, 0], b: [.115 * s, .5, .015], r: .1, r2: .078, bone: s > 0 ? 10 : 13 }, { a: [.115 * s, .5, .015], b: [.115 * s, .33, .0], r: .078, r2: .076, bone: s > 0 ? 11 : 14 }] })),
    ...[1, -1].map(s => ({ cell: .017, k: .035, ws: .03, c: boot, color: (x, y, z, c) => y < .03 ? hex(0x120d0c) : y > .335 ? hex(0x8a6a4c) : Math.abs(y - .3) < .012 ? hex(0xb58a4a) : c, prims: [{ a: [.115 * s, .36, 0], b: [.115 * s, .13, -.01], r: .083, r2: .064, bone: s > 0 ? 11 : 14 }, { a: [.115 * s, .065, -.03], b: [.12 * s, .055, .13], r: .064, r2: .055, f: [1, .95, 1], bone: s > 0 ? 12 : 15 }] })),
    // қолғап
    ...[1, -1].map(s => ({ cell: .012, k: .025, c: hex(0x5b3a26), prims: [{ e: [.548 * s, 1.015, .022], s: [.036, .05, .042], rz: .8 * s, bone: s > 0 ? 6 : 9 }, { a: [.555 * s, .995, .03], b: [.59 * s, .955, .045], r: .03, r2: .024, bone: s > 0 ? 6 : 9 }, { a: [.54 * s, 1.02, .05], b: [.555 * s, .985, .08], r: .016, bone: s > 0 ? 6 : 9 }] })),
    // бас
    { cell: .0105, k: .035, c: skin, prims: [{ a: [0, 1.45, 0], b: [0, 1.56, .0], r: .058, bone: 3 }, { e: [0, 1.675, .0], s: [.105, .12, .11], bone: 3 }, { e: [0, girl ? 1.612 : 1.61, .035], s: [girl ? .074 : .084, .072, girl ? .078 : .082], bone: 3 }, { e: [0, 1.572, .072], s: [.036, .03, .035], bone: 3 }, { a: [0, 1.675, .11], b: [0, 1.636, .128], r: girl ? .008 : .011, r2: girl ? .0135 : .019, bone: 3, k: .02 }, ...[1, -1].flatMap(s => [{ e: [.052 * s, 1.625, .075], s: [.036, .032, .033], bone: 3 }, { e: [.108 * s, 1.645, -.005], s: [.014, .032, .022], bone: 3, k: .015 }, { e: [.042 * s, 1.672, .118], s: [.026, .021, .02], sub: true, k: .03 }, { e: [(girl ? .009 : .014) * s, 1.632, girl ? .124 : .13], s: girl ? [.008, .007, .009] : [.012, .01, .012], bone: 3, k: .012 }]), { a: [-.028, 1.599, .105], b: [0, 1.5905, .112], r: .0055, sub: true, k: .01 }, { a: [.028, 1.599, .105], b: [0, 1.5905, .112], r: .0055, sub: true, k: .01 }, { e: [0, 1.582, .1], s: [girl ? .021 : .026, girl ? .0105 : .009, .0135], bone: 3, k: .01, c: girl ? hex(0xc23f4a) : hex(0xb5634f) }],
      color: (x, y, z, c) => { const ck = Math.exp(-((Math.abs(x) - .06) ** 2 + (y - 1.622) ** 2) / .0008) * (z > .04 ? 1 : 0), ns = Math.exp(-(x * x + (y - 1.638) ** 2) / .0005) * (z > .11 ? 1 : 0); return mixC(c, hex(0xd0644a), clamp(ck * .5 + ns * .45)); } },
    { cell: .003, noAO: true, c: [.85, .85, .85], prims: [1, -1].map(s => ({ e: [.041 * s, 1.672, .086], s: [girl ? .0245 : .0225, girl ? .0235 : .021, .018], bone: 3 })), color: (x, y, z) => { const s = Math.sign(x), dx = x - .039 * s, dy = y - 1.671, d = Math.hypot(dx, dy), h = Math.hypot(dx - .005, dy - .006); return h < .0042 ? [2, 2, 2] : d < .0065 ? [.004, .004, .004] : d < .0125 ? hex(0x4a2a14) : dy > .0095 ? hair : [.8, .8, .82]; } },
    { cell: .0085, k: .012, c: hair, prims: [...[1, -1].flatMap(s => [{ a: [.02 * s, girl ? 1.713 : 1.708, .112], b: [.064 * s, girl ? 1.711 : 1.708, .096], r: girl ? .0052 : .0085, r2: girl ? .003 : .005, bone: 3 }]), { e: [0, 1.67, -.035], s: [.108, .1, .092], bone: 3 }, ...[1, -1].map(s => ({ a: [.1 * s, 1.68, .025], b: [.1 * s, 1.63, .02], r: .012, bone: 3 }))] },
    // бас киім
    ...(old ? [{ cell: .013, k: .02, c: hat, color: (x, y, z, c) => { const a = Math.atan2(x, z), u = Math.abs(((a / TAU * 8 + 8) % 1) - .5), v = (y - 1.79) / .07; return y < 1.772 ? hatF : v > 0 && v < 1 && Math.abs(u - .25 + .1 * Math.sin(v * 6.3)) < .06 ? hatF : Math.abs(Math.sin(a * 2)) < .05 ? hatF : c; }, prims: [{ a: [0, 1.785, -.004], b: [0, 1.95, -.01], r: .124, r2: .066, bone: 3 }, { e: [0, 2.015, -.012], s: [.022, .03, .022], bone: 3 }, { a: [-1, 1.7, 0], b: [1, 1.7, 0], r: .05, sub: true, k: .01 }] }, { cell: .012, k: .02, c: hat, color: (x, y, z, c) => y > 1.795 ? hatF : c, prims: ring(1.775, .128, .13, .021, 14, 3, -.003) }] : kim ? [
      { cell: .012, k: .03, c: hat, color: (x, y, z, c) => { const f = Math.hypot(x / .083, (y - 1.645) / .1); return z > .05 && f > .86 && f < 1.16 ? gld : y < 1.42 && Math.abs(Math.sin(Math.atan2(x, z) * 9 + y * 40)) < .22 ? gld : c; }, disp: (x, y, z) => .004 * Math.sin(Math.atan2(x, z) * 11 + y * 14), prims: [{ e: [0, 1.7, -.022], s: [.126, .135, .125], bone: 3 }, { a: [0, 1.56, -.01], b: [0, 1.5, 0], r: .1, r2: .125, bone: 3 }, { a: [0, 1.48, 0], b: [0, 1.36, .012], r: .13, r2: .186, f: [1, 1, .8], bone: 2 }, { e: [0, 1.645, .12], s: [.077, .096, .1], sub: true, k: .014 }] },
      { cell: .012, k: .02, c: hat, disp: (x, y, z) => .004 * Math.sin(y * 150 + x * 20), prims: [...ring(1.8, .1, .1, .036, 12, 3, -.012), { e: [0, 1.835, -.012], s: [.105, .045, .105], bone: 3 }] }, { cell: .007, k: .008, c: gld, prims: [{ e: [0, 1.8, .127], s: [.016, .022, .008], bone: 3 }] }
    ] : bat ? [
      { cell: .011, k: .012, c: met, color: (x, y, z, c) => Math.abs(y - 1.775) < .016 || Math.abs(Math.sin(Math.atan2(x, z) * 3)) < .07 && y > 1.79 ? gld : c, prims: [{ a: [0, 1.765, -.004], b: [0, 1.86, -.006], r: .132, r2: .098, bone: 3 }, { a: [0, 1.86, -.006], b: [0, 1.96, -.006], r: .092, r2: .022, bone: 3 }, { a: [0, 1.96, -.006], b: [0, 2.06, -.006], r: .012, r2: .006, bone: 3 }, { a: [-1, 1.69, 0], b: [1, 1.69, 0], r: .052, sub: true, k: .008 }] },
      { cell: .013, k: .02, c: hex(0x555c67), color: (x, y, z, c) => c.map(v => v * (.62 + .6 * Math.abs(Math.sin(x * 150) * Math.sin(y * 150)))), prims: [...[1, -1].map(s => ({ a: [.118 * s, 1.74, -.02], b: [.126 * s, 1.55, -.01], r: .026, r2: .03, f: [.6, 1, 1.7], bone: 3 })), { a: [0, 1.74, -.11], b: [0, 1.53, -.115], r: .06, r2: .07, f: [1.6, 1, .4], bone: 3 }] },
      { cell: .011, k: .02, c: hex(0xb3261e), prims: [{ a: [0, 2.05, -.006], b: [0, 2.02, -.06], r: .014, r2: .024, bone: 3 }, { a: [0, 2.02, -.06], b: [0, 1.94, -.1], r: .024, r2: .01, bone: 3 }] }
    ] : [
      { cell: .017, k: .03, c: hatF, disp: fluff, color: fc, prims: [...ring(1.762, .104, .106, .045, 12, 3, -.003).map(p => { p.a[1] -= p.a[2] * -.12; p.b[1] -= p.b[2] * -.12; return p; }), ...(mer ? [1, -1].map(s => ({ a: [.118 * s, 1.74, -.01], b: [.128 * s, 1.58, .0], r: .042, r2: .034, f: [.7, 1, 1.25], bone: 3 })).concat({ a: [0, 1.74, -.1], b: [0, 1.55, -.115], r: .07, r2: .06, f: [1.3, 1, .6], bone: 3 }) : [])] },
      { cell: .017, k: .05, c: hat, color: (x, y, z, c) => Math.abs(Math.sin(Math.atan2(x, z) * 3)) < .09 ? (girl ? hex(0xe0b45a) : c.map(v => v * .45)) : c, prims: [{ e: [0, girl ? 1.825 : 1.81, -.005], s: [.114, girl ? .112 : .098, .117], bone: 3 }, { e: [0, girl ? 1.935 : 1.908, -.005], s: [.02, .018, .02], bone: 3, k: .02 }] },
      ...(ar ? [{ cell: .011, k: .012, c: hex(0xf6f1e6), color: (x, y, z, c) => y > 2.03 ? hex(0x7a5a40) : c, prims: [[0, 0], [.035, .012], [-.035, .012], [.0, -.03]].map(([x, z]) => ({ a: [x * .3, 1.935, -.005 + z * .3], b: [x * 1.5, 2.07, -.005 + z * 1.4], r: .011, r2: .02, bone: 3 })) }] : [])]),
    ...(ar ? [1, -1].map(s => ({ cell: .0125, k: .012, c: hair, disp: (x, y, z) => .007 * Math.sin(y * 105 + (z + x) * 40), color: (x, y, z, c) => y < 1.13 && y > 1.1 ? hex(0xe0b45a) : c, prims: [{ a: [.09 * s, 1.66, -.05], b: [.118 * s, 1.56, .03], r: .03, r2: .028, bone: 3 }, { a: [.118 * s, 1.56, .03], b: [.112 * s, 1.4, .15], r: .028, bone: 2 }, { a: [.112 * s, 1.4, .15], b: [.1 * s, 1.08, .165], r: .028, r2: .02, bone: 2 }, { a: [.1 * s, 1.08, .165], b: [.1 * s, 1.0, .165], r: .014, r2: .026, bone: 1 }] })) : []),
    ...(old || mer || bat ? [{ cell: .01, k: .02, c: hair, disp: (x, y, z) => .006 * Math.sin(x * 130 + y * 30) + .005 * noise3(x * 60, y * 25, z * 60), prims: old ? [{ e: [0, 1.55, .075], s: [.078, .055, .052], bone: 3 }, { a: [0, 1.53, .1], b: [0, 1.4, .135], r: .056, r2: .014, f: [1.1, 1, .7], bone: 3 }, ...[1, -1].flatMap(s => [{ a: [.004 * s, 1.608, .128], b: [.062 * s, 1.582, .1], r: .014, r2: .007, bone: 3 }, { a: [.092 * s, 1.64, .02], b: [.07 * s, 1.56, .055], r: .022, r2: .03, bone: 3 }]) ] : [{ e: [0, 1.556, .078], s: [.055, .03, .04], bone: 3 }, ...[1, -1].map(s => ({ a: [.004 * s, 1.606, .124], b: [.044 * s, 1.594, .108], r: .009, r2: .005, bone: 3 })), ...[1, -1].map(s => ({ a: [.085 * s, 1.61, .03], b: [.05 * s, 1.556, .066], r: .012, r2: .014, bone: 3 }))] }] : []),
    ...(mer ? [{ cell: .015, k: .03, c: tol ? hex(0x2f5a6a) : hex(0xa3271f), prims: [...ring(1.5, .1, .092, .035, 10, 2, .004), { a: [.05, 1.49, .1], b: [.09, 1.28, .17], r: .03, r2: .022, f: [1.3, 1, .6], bone: 2 }] }] : []),
    ...(dau ? [{ cell: .014, k: .025, c: hex(0x2456a0), color: (x, y, z, c) => Math.abs(Math.sin(y * 60 + x * 20)) < .2 ? gld : c, prims: [...ring(1.505, .098, .09, .03, 10, 2, .004), { a: [-.05, 1.49, .1], b: [-.02, 1.33, .165], r: .03, r2: .02, f: [1.3, 1, .6], bone: 2 }] }, { cell: .008, k: .012, c: hair, prims: [1, -1].map(s => ({ a: [.004 * s, 1.606, .124], b: [.04 * s, 1.597, .108], r: .0075, r2: .004, bone: 3 })) }] : []),
    ...(bat ? [{ cell: .013, k: .015, c: met, color: (x, y, z, c) => { const d = Math.hypot(x, y - 1.31); return z > .1 && d > .062 && d < .078 ? gld : d < .02 && z > .1 ? gld : c.map(v => v * (.75 + .35 * Math.abs(Math.sin(y * 70)))); }, prims: [{ e: [0, 1.31, .137], s: [.088, .09, .035], bone: 2 }, { e: [0, 1.3, -.13], s: [.12, .13, .04], bone: 2 }, ...[1, -1].flatMap(s => [{ e: [.225 * s, 1.445, 0], s: [.085, .05, .09], rz: -.5 * s, bone: s > 0 ? 4 : 7 }, { e: [.27 * s, 1.385, 0], s: [.07, .04, .08], rz: -.75 * s, bone: s > 0 ? 4 : 7 }])] }, ...[1, -1].map(s => ({ cell: .012, k: .012, c: met, prims: [{ a: [.41 * s, 1.18, -.005], b: [.465 * s, 1.115, .01], r: .072, r2: .074, bone: s > 0 ? 5 : 8 }] }))] : []),
    ...(tol ? [{ cell: .0095, k: .02, c: hex(0x3a2416), disp: (x, y, z) => .004 * Math.sin(y * 170 + Math.sin(x * 90)), color: (x, y, z, c) => y > 1.665 ? hex(0x9a6a30) : z > .035 && y < 1.62 ? hex(0x6a4526) : c, prims: [{ e: [.215, 1.575, -.02], s: [.05, .088, .052], bone: 2 }, { e: [.215, 1.69, .005], s: [.031, .034, .034], bone: 2 }, { a: [.215, 1.64, -.005], b: [.215, 1.68, 0], r: .032, bone: 2 }, ...[1, -1].map(s => ({ a: [.215 + .042 * s, 1.63, -.02], b: [.215 + .03 * s, 1.44, -.075], r: .034, r2: .014, f: [.5, 1, 1.2], bone: 2 })), { a: [.215, 1.5, -.06], b: [.215, 1.36, -.1], r: .03, r2: .034, f: [1, 1, .35], bone: 2 }] }, { cell: .005, k: .005, c: hex(0xe0a92e), prims: [{ a: [.215, 1.688, .034], b: [.215, 1.674, .053], r: .01, r2: .004, bone: 2 }, ...[1, -1].map(s => ({ e: [.215 + .018 * s, 1.488, 0], s: [.011, .016, .018], bone: 2 }))] }, { cell: .003, noAO: true, c: [.01, .008, .006], prims: [1, -1].map(s => ({ e: [.215 + .024 * s, 1.7, .022], s: [.006, .0065, .007], bone: 2 })) }, { cell: .013, k: .02, c: hex(0x6b4220), prims: [{ a: [.4 * 1, 1.19, -.005], b: [.52, 1.05, .02], r: .072, r2: .06, bone: 5 }] }] : []),
    // сөмке мен бауы
    { cell: .0165, k: .02, c: hex(0x5a341b), color: (x, y, z, c) => z > -.215 ? c : Math.abs(x + .02) < .018 && y < 1.16 ? hex(0xc79a4c) : y > 1.06 ? hex(0x6d4224) : c, prims: [{ a: [-.1, 1.15, -.19], b: [.06, 1.15, -.19], r: .055, bone: 1 }, { a: [-.11, 1.03, -.2], b: [.07, 1.03, -.2], r: .06, bone: 1 }, { a: [-.1, 1.09, -.21], b: [.06, 1.09, -.21], r: .05, bone: 1 }] },
    { cell: .0125, k: .01, c: hex(0x3f2413), prims: [[-.12, 1.14, -.17], [-.19, 1.22, -.09], [-.185, 1.27, .08], [-.055, 1.35, .167], [.08, 1.43, .148], [.13, 1.485, .02], [.11, 1.44, -.12], [.05, 1.18, -.17]].map((p, i, A) => ({ a: p, b: A[(i + 1) % 8], r: .0155, bone: p[1] > 1.2 ? 2 : 1 })) }
  ];
}
const beltTex = () => canvasTex(512, 64, (g, w, h) => { g.fillStyle = '#6d1720'; g.fillRect(0, 0, w, h); g.fillStyle = '#c8963e'; g.fillRect(0, 3, w, 5); g.fillRect(0, h - 8, w, 5); g.strokeStyle = '#e0b45a'; g.lineWidth = 5; g.lineCap = 'round'; for (let x = 0; x < w; x += 64) { g.beginPath(); g.arc(x + 18, 32, 10, .6, 5.2); g.stroke(); g.beginPath(); g.arc(x + 46, 32, 10, Math.PI + .6, Math.PI + 5.2); g.stroke(); g.fillRect(x + 29, 18, 6, 28); } });

const _a = new V3(), _b = new V3(), _c = new V3(), _d = new V3(), _q = new THREE.Quaternion(), _q2 = new THREE.Quaternion(), _m = new THREE.Matrix4(); const _d2 = new THREE.Vector3();
export const heroGeo = id => cache['h_' + id] || (cache['h_' + id] = hasAsset('h_' + id) ? asset('h_' + id) : sculpt(heroParts(id), Q.detail));
export const specOf = k => k.startsWith('h_') ? heroParts(k.slice(2)) : S[k].build();
export class Hero {
  // сүйегі ортақ болғандықтан киім-келбеті ғана алмасады
  look(id) { if (id === this.id || !HEROES.some(h => h.id === id)) return; this.id = id; this.rig.mesh.geometry = heroGeo(id); }
  constructor(id = 'aibek') {
    this.id = id; this.rig = new Rig(heroGeo(id), toon({ rough: .82, noise: 26, amp: .16, rim: 1.25 }), HJ, HP, 1.03); this.group = this.rig.group; this.root = new THREE.Group(); this.root.add(this.group);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(.2, .208, .08, 40, 1, true), new THREE.MeshStandardMaterial({ map: beltTex(), roughness: .6, side: 2 })); belt.position.set(0, -.06, 0); belt.scale.z = .88; this.rig.bones[1].add(belt);
    const lamp = new Builder(); lamp.cyl([0, 0, -.05], [0, 0, .05], .02, .02, hex(0x30343c), 12); lamp.cyl([0, 0, .05], [0, 0, .075], .022, .032, hex(0x9a9a9a), 14); this.lamp = new THREE.Mesh(lamp.geo(), toon({ rough: .4 })); this.lamp.scale.setScalar(.8); this.lamp.position.set(.12, .09, .15); this.rig.bones[2].add(this.lamp);
    this.lens = new THREE.Mesh(new THREE.CircleGeometry(.028, 16), new THREE.MeshBasicMaterial({ color: 0x222222 })); this.lens.position.z = .077; this.lamp.add(this.lens);
    this.item = new THREE.Group(); this.rig.bones[2].add(this.item); this.right = new THREE.Group(); this.rig.bones[9].add(this.right); this.right.position.set(-.045, -.055, .025);
    this.ph = 0; this.t = 0; this.sp = 0; this.aim = 0; this.pitch = 0; this.twist = 0; this.whip = 0; this.ride = 0; this.recoil = 0; this.lat = 0; this.hurt = 0; this.dead = 0; this.lean = 0; this.kind = 'none'; this.map = 0; this.armL = new V3(.27, -.36, .05); this.armR = new V3(-.27, -.36, .05); this.gp = new V3(.05, -.12, .3); this.gd = new V3(.5, -.4, .75); this.blow = 0;
    this.lead = 0; this.acc = 0; this.rb = 1; this.rl = 0; this.sw = 0; this.gal = 0; this.hp = 0; this.steps = 0; this.pull = 0; this.prev = Array.from({ length: 8 }, () => new THREE.Quaternion()); this.chest = new THREE.Quaternion();
  }
  arm(i, T, pole) {
    const B = this.rig.bind, S = B[i], E = B[i + 1], W = B[i + 2], ch = B[2]; _a.set(S[0] - ch[0], S[1] - ch[1], S[2] - ch[2]);
    const u = _b.set(E[0] - S[0], E[1] - S[1], E[2] - S[2]), L1 = u.length(), lo = _c.set(W[0] - E[0], W[1] - E[1], W[2] - E[2]), L2 = lo.length(); u.normalize(); lo.normalize();
    const dv = _d.copy(T).sub(_a), d = clamp(dv.length(), .08, L1 + L2 - .004); dv.normalize(); const ca = clamp((L1 * L1 + d * d - L2 * L2) / (2 * L1 * d), -1, 1), sa = Math.sqrt(1 - ca * ca);
    const p = pole.clone().addScaledVector(dv, -pole.dot(dv)).normalize(), e = dv.clone().multiplyScalar(ca * L1).addScaledVector(p, sa * L1), f = dv.clone().multiplyScalar(d).sub(e).normalize();
    _q.setFromUnitVectors(u, e.normalize()); _q2.setFromUnitVectors(lo, f); const b = this.rig.bones; b[i].quaternion.copy(_q); b[i + 1].quaternion.copy(_q.clone().invert().multiply(_q2)); b[i + 2].quaternion.identity();
  }
  // жүріс: аяқ жерге тигенде сырғымайды (тірек ұзындығы = жылдамдық × тірек уақыты)
  update(dt, speed) {
    const B = this.rig.bones, J = HJ, t = this.t += dt; this.sp = lerp(this.sp, speed, 1 - Math.exp(-14 * dt)); const v = Math.abs(this.sp), sg = this.sp < 0 ? -1 : 1, R = this.ride, D = this.dead, A = this.aim;
    if (R !== this.rp) { this.rp = R; this.rb = 0; for (let i = 0; i < 8; i++) this.prev[i].copy(B[10 + i].quaternion); } this.rb = Math.min(1, this.rb + dt * 3.2);
    const mv = smooth(.05, .6, v), run = smooth(2.5, 4.3, v) * (1 - A), spr = smooth(4, 6, v), idle = 1 - mv;
    const freq = v < .03 ? 0 : lerp(.56 + v * .45, 1.3 + v * .09, run), beta = Math.min(lerp(.61, lerp(.4, .28, spr), run), .92 * freq / Math.max(v, .1)); const p0 = this.ph; this.ph += freq * dt * sg * (R ? 0 : 1);
    const ph = this.ph, Str = freq ? v * beta / freq : 0, c0 = Math.cos((ph - beta * .18) * TAU), s0 = Math.sin((ph - beta * .5) * TAU + Math.PI / 2); this.steps = mv > .3 && !R && Math.floor(ph * 2) !== Math.floor(p0 * 2) ? 1 : 0;
    const bob = Math.cos(2 * TAU * (ph - beta * .5)) * lerp(.02, -lerp(.034, .05, spr), run) * mv, shift = Math.sin(t * .55) * idle * (1 - A), br = Math.sin(t * 1.7);
    const rec = this.recoil * this.recoil, crouch = A * .035 + run * .035 + spr * .025 + (1 - run) * mv * (.018 + Math.min(.03, v * .014)) + this.hurt * .05, lean = run * .12 + spr * .13 + mv * .035 + clamp(this.acc * .03, -.2, .16) * (1 - A), G = this.gal;
    const F = this.fl || 0, hy = lerp(J[0][1] + (R ? 0 : bob - crouch) + br * .003 - D * .78, .17, F); B[0].position.set((s0 * .018 * mv + shift * .022) * (1 - R), hy, 0);
    const py = R ? 0 : -c0 * lerp(.1, .2, run) * mv; B[0].rotation.set(D * -1.45 + (R ? this.hp : lean * .4), py, this.lean * .45 + (R ? 0 : -s0 * .035 * mv - shift * .03), 'YXZ'); if (F > .01) B[0].rotation.set(lerp(B[0].rotation.x, 1.4, F), this.tum || 0, 0, 'XYZ'); /* домалап құлап, еңбектеп тұрады */
    const tw = this.twist, blade = (this.kind === 'gun' ? A * (this.gun === 'bow' ? .95 : .5) : 0), cy = -py * 1.9 * (1 - A);
    B[1].rotation.set(lean * .3 + this.hurt * .25 + (R ? G * .46 : 0), cy * .4 + tw * .45 - blade * .4, -this.lean * .2 + shift * .025, 'YXZ');
    B[2].rotation.set(lean * .3 + br * .013 - rec * .1 + A * .05 + (R ? G * .24 : 0) - this.pitch * .3 * A, cy * .6 + tw * .55 - blade * .6 + rec * .08, shift * .02, 'YXZ');
    if ((this.swE ?? -1) >= 0) { const w = Math.sin(Math.PI * clamp(this.swE * 1.15)); B[2].rotation.y -= .34 * w; B[2].rotation.z += .09 * w; B[1].rotation.y -= .12 * w; }
    B[3].rotation.set(-lean * .85 - this.pitch * .45 * A + this.map * .45 + (this.headX || 0) - (R ? G * .62 + this.hp * .5 : 0) + A * .04 + br * .006, -cy * .8 - py + (this.headY || 0) * .8 * (1 - A) + blade * .95, blade * .3, 'YXZ');
    if (R) { // ер үстінде: шапқанда үзеңгіге тұрып, алға еңкейеді
      const k = G, sq = Math.abs(Math.sin(t * 1.3)) * .01; for (const [i, s] of [[10, 1], [13, -1]]) { B[i].rotation.set(-1.12 - k * .12 - this.hp - sq, 0, lerp(.62, .5, k) * s, 'ZXY'); B[i + 1].rotation.set(1.18 + k * .42, 0, -.3 * s); B[i + 2].rotation.set(-.3 - k * .22, 0, 0); } B[16].rotation.x = -.75; B[17].rotation.x = .3 + k * .25;
    } else {
      const pp = B[0].rotation.x, c = Math.cos(pp), s = Math.sin(pp), th = [], lift = lerp(.085, lerp(.26, .46, spr), run) * mv;
      for (const [i, o] of [[10, 0], [13, .5]]) {
        const h = J[i], dy = h[1] - J[0][1], dz = h[2], hip = [hy + dy * c - dz * s, dy * s + dz * c], f = ((ph + o) % 1 + 1) % 1; let z = .015 - run * .1, y = 0, fa = 0;
        // тірек: өкшемен тиеді, табан жатады, сосын өкше көтеріліп, башайымен итереді
        if (f < beta) { const u = f / beta; z += (.5 - u) * Str; fa = (u < .16 ? lerp(-.3, 0, u / .16) * (1 - run) : 0) + lerp(.8, .95, run) * Math.pow(smooth(.5, 1.12, u), 1.15) * mv; fa *= mv; }
        // сермеу: тізе алға бүгіледі, табан жерден сәл көтеріліп өтеді; жүгіргенде өкше артқа серпіледі
        else { const u = (f - beta) / (1 - beta), e = lerp(u * u * (3 - 2 * u), smooth(.04, .98, u), .5); z += (e - .5) * Str + run * lerp(.1, .2, spr) * (Math.sin(Math.PI * smooth(.45, 1, u)) - .55 * Math.sin(Math.PI * Math.min(1, u * 1.9))); y = lift * (Math.sin(Math.PI * Math.pow(u, lerp(.62, .72, run))) + .12 * run * Math.sin(Math.PI * u)); const f0 = lerp(.8, .95, run) * Math.pow(smooth(.5, 1.12, 1), 1.15); fa = (u < .55 ? lerp(f0, lerp(.05, .7, run), smooth(0, .55, u)) : lerp(lerp(.05, .7, run), lerp(-.3, 0, run), smooth(.55, 1, u))) * mv; }
        const st = (i === 10 ? 1 : -1) * (1 - mv); if (idle > .3) z += st * (.045 + A * .14);
        const cf = Math.cos(fa), sf = Math.sin(fa), pv = fa > 0 ? .115 : -.05, fy = .1 * cf + pv * sf, fz = pv + .1 * sf - pv * cf; if (D) { legIK(this.rig, i, hip, .12, .75, -1.2, 1, pp); } else if (F > .01) { const q = i === 10 ? 1 : .72, u = Math.sin(Math.PI * F); legIK(this.rig, i, hip, lerp(y + fy, .1, F), lerp(z + fz, -.8 * q, F) + (i === 10 ? .34 : -.1) * u, lerp(fa, 1.35, F), 1, pp); } else legIK(this.rig, i, hip, y + fy, z + fz, fa, 1, pp); // тізе алға бүгіледі
        B[i].rotation.z = (i === 10 ? .03 : -.03) * (1 + idle * .7) - B[0].rotation.z + (f < beta ? .5 - f / beta : (f - beta) / (1 - beta) - .5) * this.lat * .5; B[i].rotation.y = -py; B[i + 1].rotation.set(B[i + 1].rotation.x, 0, 0); B[i + 2].rotation.set(B[i + 2].rotation.x, 0, 0); th.push(B[i].rotation.x);
      }
      const sw = Math.sin(t * 2.1) * .025 + mv * .06 * Math.sin(ph * 2 * TAU); B[16].rotation.x = Math.min(0, Math.min(...th) * lerp(.85, 1, run)) + sw * .5 - run * .07; B[17].rotation.x = Math.min(1.12, Math.max(0, Math.max(...th) * lerp(.7, 1.02, run)) + sw + run * .16);
    }
    if (this.rb < 1) { const k = smooth(0, 1, this.rb); for (let i = 0; i < 8; i++) { const q = B[10 + i].quaternion; _q.copy(q); q.copy(this.prev[i]).slerp(_q, k); } }
    this.chest.copy(B[0].quaternion).multiply(B[1].quaternion).multiply(B[2].quaternion); this.pose(dt, run, mv, c0, D, spr);
  }
  // бағытты кеуде жүйесіне аудару: оқпан дәл көздеген жерге қарайды
  wd(v, x, y, z) { return v.set(x, y, z).applyQuaternion(_q.copy(this.chest).invert()); }
  pose(dt, run, mv, c0, D, spr) {
    const bow = this.kind === 'gun' && this.gun === 'bow', A = this.aim, P = this.gp, d = this.gd, long = this.kind === 'gun' && !bow, none = this.kind === 'none', t = this.t, rec = this.recoil * this.recoil; let k = 1 - Math.exp(-15 * dt); const tp = _a, td = _b, rl = this.rl, bolt = true;
    const up = A > .25 || this.fireHold > 0;
    if (this.map > .3) { tp.set(-.16, -.28, .2); td.set(.1, -.9, .4); }
    else if (up) { this.wd(td, 0, Math.sin(this.pitch) + rec * .16, Math.cos(this.pitch)).normalize(); tp.set(-.17, .135, .07).addScaledVector(td, .3); k = 1 - Math.exp(-24 * dt); }
    else if (run > .4) { tp.set(-.05, -.15 + c0 * .015, .25); td.set(.78, .46 + c0 * .07, .32); }
    else { tp.set(-.11 + c0 * .012 * mv, -.2 + Math.sin(t * 1.7) * .004, .24); td.set(.6, -.34, .7); }
    if (rl > 0 && long && !this.cyc) { if (bolt) { tp.set(-.13, .02, .23); this.wd(td, .22, .12 + .06 * Math.sin(rl * 9), .9); } else { tp.set(-.1, -.06, .25); this.wd(td, .3, lerp(-.75, -.1, smooth(.8, 1, rl)), .7); } k = 1 - Math.exp(-13 * dt); }
    td.normalize(); P.lerp(tp, k); d.lerp(td, k).normalize();
    if (this.sw > 0 && long) P.lerp(this.armR, .8 * Math.sin(Math.PI * clamp(1 - this.sw)));
    const E = this.swE ?? -1; if (E >= 0) { /* арқадан алу: 0 қол бос, .42 тұтқаны ұстады, 1 дайын тұрыс */ const a = smooth(.42, .7, E), b = smooth(.62, 1, E); _c.set(-.17, .2, -.17).lerp(_d.set(-.3, .36, .06), a).lerp(tp, b); P.copy(_c); _c.set(-.28, 1, -.12).lerp(_d.set(-.15, .95, .42), a).lerp(td, b); d.copy(_c).normalize(); }
    this.item.position.copy(P).addScaledVector(d, -rec * .1); _m.lookAt(d, _c.set(0, 0, 0), _d.set(0, 1, 0)); this.item.quaternion.setFromRotationMatrix(_m); if (rl > 0 && bolt && !this.cyc) this.item.rotateZ(-.45 * Math.sin(Math.PI * clamp(rl * 1.05))); this.item.visible = long || bow;
    const R = this.armR, L = this.armL, pr = new V3(-.6, -.8, -.35), pl = new V3(.6, -.9, -.1), tr = new V3(), tl = new V3(); let kk = 1 - Math.exp(-22 * dt);
    // бос қол: жүргенде еркін, жүгіргенде шынтақ бүгіліп, қарсы аяқпен сермеледі
    const arm = (T, s, f, pole) => { const w = (f + 1) / 2, a = run; T.set(s * lerp(lerp(.285, .245, w), lerp(.3, .13, w), a), lerp(lerp(-.355, -.335, w) + (1 - mv) * -.015, lerp(-.17, lerp(-.04, .05, spr), w), a), lerp(lerp(-.2, .25, w) * mv + .05 * (1 - mv), lerp(-.12, .3, w) * lerp(.75, 1, spr) + .03, a)); pole.set(s * lerp(.5, .55, a), lerp(-.4, -.55, a), -1); };
    if (long) { const g = this.item.position; tr.copy(g).addScaledVector(d, .02).add(_c.set(0, -.05, 0)); tl.copy(g).addScaledVector(d, up ? .25 : .36).add(_c.set(0, -.045, 0)); kk = 1; if (up) pr.set(-1, -.35, -.2), pl.set(.35, -1, 0);
      if (rl > 0) { const q = _c.set(0, 0, 0); if (bolt) { const b = .1 * (smooth(.18, .32, rl) - smooth(.68, .82, rl)); this.pull = b; const belt = Math.sin(Math.PI * clamp((rl - .34) / .32)); q.copy(g).addScaledVector(d, .05 - b).add(_d.set(-.055, .02, 0)); tr.lerp(q, smooth(0, .14, rl) * (1 - smooth(.88, 1, rl))); tr.lerp(_d.set(-.17, -.22, .17), !this.cyc && rl > .34 && rl < .66 ? belt : 0); } else { const n = Math.sin(Math.PI * clamp((rl - .18) / .6 % .5 * 2)) * (rl > .18 && rl < .78 ? 1 : 0); q.copy(g).addScaledVector(d, .13).add(_d.set(0, .06, -.02)); tr.lerp(q, smooth(.05, .18, rl) * (1 - smooth(.78, .9, rl))); tr.lerp(_d.set(-.17, -.22, .17), n); } } else this.pull = 0; }
    else {
      arm(tr, -1, c0, pr); arm(tl, 1, -c0, pl); if (this.ride) { const b = Math.sin(this.hph || 0) * .03 * this.gal; tr.set(-.07, -.19 + b, .33 + this.gal * .06 + b); tl.set(.08, -.19 + b, .34 + this.gal * .06 + b); pr.set(-.8, -.7, -.3); pl.set(.8, -.7, -.3); }
      const s = -c0 * mv;
      if (this.kind === 'torch') { tr.set(-.3 + s * .02, .02 + A * .1, .36 + A * .1 + this.blow * .12); pr.set(-.8, -.6, 0); }
      if (this.kind === 'knife') { tr.set(-.21, -.12 + run * .04, .3 - s * lerp(.05, .14, run)); pr.set(-.7, -.7, -.5); }
      if (this.kind === 'flare') tr.set(-.2, .05 + A * .3, .36);
      if (this.kind === 'soft') tr.set(-.16, -.12, .34);
      if (this.stab > 0) { const u = 1 - this.stab; tr.set(-.25 + .3 * smooth(.2, .6, u), .12 - .1 * u, .15 + .42 * Math.sin(Math.PI * smooth(.15, .9, u))); kk = .6; }
    }
    if (this.map > .02) { tl.lerp(_c.set(.17, -.12, .37), this.map); if (!long) tr.lerp(_c.set(-.17, -.12, .37), this.map); }
    if (this.sw > 0) { const w = Math.sin(Math.PI * clamp(1 - this.sw)); tr.lerp(_c.set(-.2, .27, -.17), smooth(.1, .95, w)); pr.lerp(_c.set(-1, .35, .1), w); if (!long) kk = 1 - Math.exp(-30 * dt); } // арқадан қару алу
    if (E >= 0) { const g = this.item.position, r = smooth(0, .36, E); if (E < .42) { arm(tr, -1, c0, pr); tr.lerp(_c.set(-.36, .3, .02), smooth(0, .2, E)).lerp(_c.set(-.19, .19, -.15), smooth(.16, .4, E)); } else tr.copy(g).addScaledVector(d, .02).add(_c.set(0, -.045, 0)); pr.set(-1, lerp(-.5, .45, r), -.15).lerp(_c.set(-.6, -.8, -.35), smooth(.7, 1, E)); arm(_d2, 1, -c0, pl); tl.lerp(_d2, 1 - smooth(.62, .95, E)); kk = E < .42 ? 1 - Math.exp(-26 * dt) : 1; }
    if (this.whip > 0) { // қамшы сермеу: 0..1
      const u = 1 - this.whip, a = u < .4 ? lerp(-.3, -2.5, smooth(0, .4, u)) : lerp(-2.5, .75, smooth(.4, .62, u)); tr.set(-.3, .1 + .4 * Math.sin(-a - 1.2 < 0 ? -.3 : clamp(-a - .7, -.6, 1.5)), .4 * Math.cos(clamp(-a - .4, -.4, 2.4))); pr.set(-1, -.2, -.2); kk = .8; this.whipA = a;
    }
    if (this.lead > .02) { tl.lerp(this.map > .3 ? tl : _c.set(.3, -.2, -.12), this.lead); pl.set(.7, -.6, -.6); } // жүгенді ұстаған сол қол
    if (this.whistle > 0) { tr.set(-.03, .27, .17); pr.set(-1, -.4, .2); if (long) kk = 1; }
    if (this.fl > .01) { const u = Math.sin(Math.PI * Math.min(1, this.fl)), w = this.tum ? Math.sin(t * 11) * .1 : 0; tr.lerp(_c.set(-.3, lerp(.16, -.12, u) + w, .3), this.fl); tl.lerp(_c.set(.3, lerp(.2, -.12, u) - w, .3), this.fl); pr.set(-1, -.3, .1); pl.set(1, -.3, .1); kk = .5; }
    if (bow) { // садақ сол қолда: көздегенде кеуде қырынан тұрады, оң қол кірісті иекке дейін тартады
      const up = A > .2 && !D && !(this.fl > .01) && !(this.map > .3), dr = this.draw || 0, nk = Math.sin(Math.PI * clamp(this.nock || 0)); this.bu = damp(this.bu || 0, up ? 1 : 0, 13, dt); const u = this.bu;
      if (E >= 0) { const w = Math.sin(Math.PI * clamp(E * 1.1)); tl.lerp(_c.set(.3, .3, -.12), w); pl.set(1, .1, -.2); kk = 1 - Math.exp(-26 * dt); }
      if (this.ride && u < .5) tl.set(.12, -.17, .35);
      if (u > .01) { this.wd(td, 0, Math.sin(this.pitch), Math.cos(this.pitch)).normalize(); _d.set(.19, .1, .0).addScaledVector(td, .43); tl.lerp(_d, u); pl.lerp(_c.set(.5, -1, -.1), u); _c.copy(_d).addScaledVector(td, -(.15 + dr * .4)); tr.lerp(_c, u); pr.lerp(_d2.set(-1, .15, -.5), u); if (nk > 0) tr.lerp(_c.set(-.2, .27, -.17), nk); kk = Math.max(kk, .6 + .4 * u); }
    }
    if (D) { tr.set(-.5, -.1, .05); tl.set(.5, 0, .05); }
    if (this.nap && D) { /* ұйқы: қолы кеудеде, басы бір жағына қисайған */ tr.set(-.07, -.14, .2); tl.set(.07, -.18, .2); pr.set(-1, -.6, -.2); pl.set(1, -.6, -.2); this.rig.bones[3].rotation.z += .42 * D; }
    if (this.hug) { tr.set(-.11, -.13, .31); tl.set(.11, -.13, .31); pr.set(-1, -.5, -.2); pl.set(1, -.5, -.2); kk = .6; }
    if (this.hold) { /* иықтағы қойдың аяғынан ұстайды */ tr.set(-.2, .06, .2); tl.set(.2, .06, .2); pr.set(-1, -.7, .1); pl.set(1, -.7, .1); kk = .7; }
    R.lerp(tr, kk); L.lerp(tl, long ? Math.max(kk, .5) : kk); this.arm(7, R, pr); this.arm(4, L, pl);
    if (bow) { const u = this.bu; this.wd(_a, 0, Math.sin(this.pitch), Math.cos(this.pitch)); this.wd(_b, .12, -.35, 1).normalize(); const f = _b.lerp(_a, u).normalize(); P.copy(L).addScaledVector(f, .02); d.copy(f); this.item.position.copy(P); _m.lookAt(f, _c.set(0, 0, 0), _d.set(0, 1, 0)); this.item.quaternion.setFromRotationMatrix(_m); this.item.rotateZ(lerp(.55, .06, u)); this.string?.(this.draw || 0, u, (this.nock || 0) > 0); }
    // оң қолдағы зат бағыты
    const wq = this.rig.bones[7].quaternion.clone().multiply(this.rig.bones[8].quaternion), want = new THREE.Quaternion();
    if (this.whip > 0) want.setFromEuler(new THREE.Euler(clamp(this.whipA + .6, -1.6, 1.5) + 0, 0, 0)); else if (this.kind === 'torch') want.setFromEuler(new THREE.Euler(.35 + A * .5 + this.blow * .5, 0, 0)); else if (this.kind === 'knife') want.setFromEuler(new THREE.Euler(1.3, 0, 0)); else if (this.kind === 'flare') want.setFromEuler(new THREE.Euler(.5 - A * .4, 0, 0)); else want.setFromEuler(new THREE.Euler(.5, 0, 0));
    this.right.quaternion.copy(wq.invert().multiply(want));
  }
}

/* ================= ЗАТТАР ================= */
const wood = hex(0x6b3a1a), woodL = hex(0x8f5628), iron = hex(0x2a2d34), brass = hex(0xc89a4a);
// затвор мен қосауыз оқпаны бөлек бөлшек: оқтағанда қозғалады
export function buildItems() {
  const mt = toon({ rough: .5, noise: 18, amp: .2, rim: 1.2, grain: true }), mk = f => { const b = new Builder(); f(b); const m = new THREE.Mesh(b.geo(), mt); m.castShadow = true; return m; };
  const stock = b => { b.box(0, -.035, -.04, .04, .055, .2, wood, { b: .016, rx: .25 }); b.box(0, -.09, -.2, .044, .1, .2, wood, { b: .02, rx: .18 }); b.box(0, -.105, -.305, .046, .125, .02, iron, { b: .006, rx: .18 }); b.cyl([0, -.045, .03], [0, -.06, -.02], .007, .007, iron, 6); b.box(0, -.075, .02, .008, .008, .08, iron, { b: .003 }); };
  const I = {
    bolt: mk(b => { b.cyl([0, .022, -.02], [0, .022, .13], .011, .011, hex(0x9aa0aa), 8); b.cyl([-.008, .022, .02], [-.05, .006, .01], .007, .007, hex(0x9aa0aa), 6); b.blob(-.056, .003, .009, .013, .013, .013, hex(0x9aa0aa), { d: 1, a: 0 }); }),
    abox: mk(b => { b.box(0, .06, 0, .17, .12, .11, hex(0x5a3a1e), { b: .02 }); b.box(0, .125, 0, .18, .03, .12, hex(0x744c28), { b: .012 }); b.box(0, .09, .057, .03, .04, .01, brass, { b: .004 }); for (let q = 0; q < 5; q++) { b.cyl([-.06 + q * .03, .13, 0], [-.06 + q * .03, .18, 0], .0095, .0095, brass, 7); b.cyl([-.06 + q * .03, .18, 0], [-.06 + q * .03, .205, 0], .0085, .002, hex(0xb0673a), 7); } }),
    torch: mk(b => { b.cyl([0, -.28, 0], [0, .3, 0], .017, .022, wood, 8); b.cyl([0, .28, 0], [0, .42, 0], .036, .045, hex(0x5a4632), 10); b.cyl([0, .3, 0], [0, .32, 0], .044, .044, iron, 10); b.cyl([0, .38, 0], [0, .4, 0], .05, .05, iron, 10); }),
    knife: mk(b => { b.cyl([0, -.06, 0], [0, .05, 0], .015, .013, woodL, 8); b.box(0, .055, 0, .015, .014, .045, brass, { b: .004 }); b.box(0, .15, .004, .006, .18, .028, hex(0xb9c4d0), { b: .003, jit: 0 }); }),
    flare: mk(b => { b.cyl([0, -.1, 0], [0, .1, 0], .017, .017, hex(0xb3261e), 10); b.cyl([0, .1, 0], [0, .13, 0], .018, .013, brass, 10); }),
    med: mk(b => { b.box(0, .03, .05, .15, .1, .06, hex(0xe8e4dc), { b: .014, jit: 0 }); b.box(0, .03, .083, .02, .06, .004, hex(0xc62828), { b: .001, jit: 0 }); b.box(0, .03, .083, .06, .02, .004, hex(0xc62828), { b: .001, jit: 0 }); }),
    meat: mk(b => { b.blob(0, .03, .05, .062, .085, .055, hex(0x9c3a30), { d: 3, a: .12 }); b.blob(.03, .06, .08, .03, .05, .03, hex(0xe6c9b0), { d: 2 }); b.cyl([0, -.12, .05], [0, .0, .05], .014, .016, hex(0xf0e6d0), 10); b.blob(-.012, -.13, .05, .02, .018, .02, hex(0xf0e6d0), { d: 2 }); b.blob(.012, -.13, .05, .02, .018, .02, hex(0xf0e6d0), { d: 2 }); }),
    whip: mk(b => { b.cyl([0, -.08, 0], [0, .26, 0], .014, .01, hex(0x4a2814), 8); b.cyl([0, -.05, 0], [0, -.03, 0], .017, .017, brass, 8); b.cyl([0, .2, 0], [0, .22, 0], .014, .014, brass, 8); })
  };
  const am = toon({ rough: .9, noise: 9, amp: .1, rim: .9 }); for (const [k, n] of [['wood', 'wood'], ['fire', 'camp']]) { I[k] = new THREE.Mesh(asset(n), am); I[k].castShadow = true; I[k].visible = false; }
  const gm = toon({ rough: .5, noise: 18, amp: .16, rim: 1.2, grain: true }); for (const k of ['rifle', 'sniper', 'bow', 'arrow', 'quiver']) { I[k] = new THREE.Mesh(asset('w_' + k), gm); I[k].castShadow = true; }
  I.bolt2 = I.bolt.clone(); I.rifle.add(I.bolt); I.sniper.add(I.bolt2); return I;
}
