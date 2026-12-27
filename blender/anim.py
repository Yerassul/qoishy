# Жануарлар мен адамдар: өрескел мүсінді Blender-де тазалап, жүн, жал, көз, қабақ, тұяқ қосып, сүйек салмағын қайта беру
import sys; sys.path.insert(0, '/home/user/bl')
from kit import *
import numpy as np
from mathutils import kdtree
OUT = '/home/user/bl/out/'
def rd(k):
    j = json.load(open('/home/user/bl/in_%s.json' % k)); f = lambda s, t: np.frombuffer(base64.b64decode(s), t)
    return f(j['p'], '<f4').reshape(-1, 3).astype(float), f(j['c'], '<f4').reshape(-1, 3).astype(float), f(j['s'], 'u1').reshape(-1, 4), f(j['w'], '<f4').reshape(-1, 4), f(j['i'], '<u4').reshape(-1, 3)
def islands(n, I):
    p = np.arange(n)
    while True:
        m = np.minimum.reduce([p[I[:, 0]], p[I[:, 1]], p[I[:, 2]]]); q = p.copy()
        for c in range(3): np.minimum.at(q, I[:, c], m)
        q = q[q]
        if (q == p).all(): return p
        p = q
def eye(k, c, d, r, iris, white, lid, up=.35, lash=None, pup=.36, irs=.68, sq=1, la=1.0):
    d = Vector(d).normalized(); q = Vector((0, 1, 0)).rotation_difference(d); M = Matrix.Translation(c) @ q.to_matrix().to_4x4(); prof = []; col = []
    bl = (.004, .004, .008); A = [(0, bl), (pup, bl), (pup + .02, mul(iris, .7)), (irs - .08, mul(iris, 1.5)), (irs, mul(iris, .35)), (irs + .03, white), (1.2, white), (1.9, mul(white, .7))]; seg = 14
    import bmesh as B
    bm = B.new(); rs = []; cs = []
    for a, cc in A: rs.append([bm.verts.new((math.sin(a) * math.cos(i / seg * TAU) * r, math.cos(a) * r, math.sin(a) * math.sin(i / seg * TAU) * r)) for i in range(seg)]) if a else rs.append([bm.verts.new((0, r, 0))]); cs += [cc] * len(rs[-1])
    for a, b in zip(rs, rs[1:]):
        for i in range(seg): j = (i + 1) % seg; bm.faces.new((a[0], b[j], b[i]) if len(a) == 1 else (a[i], a[j], b[j], b[i]))
    b0 = len(k.V); k.add(bm, (1, 1, 1), M); k.C[b0:] = cs
    h = (d + Vector((-.22 if c[0] > 0 else -.22, .42, 0))).normalized(); w = h.orthogonal().normalized(); v = h.cross(w); p = Vector(c) + h * r * 1.015; k.poly([p + (w * math.cos(i / 6 * TAU) + v * math.sin(i / 6 * TAU)) * r * .17 for i in range(6)], [tuple(range(6))], (1.6, 1.6, 1.6), smooth=True)
    if lid:  # үстіңгі қабақ
        ax = (Vector((0, 1, 0)) + d * up).normalized(); q = Vector((0, 1, 0)).rotation_difference(ax); k.push(); k.M = k.M @ Matrix.Translation(c) @ q.to_matrix().to_4x4(); k.lathe([(0, r * 1.13), (math.sin(.5) * r * 1.13, math.cos(.5) * r * 1.13), (math.sin(.95 * la) * r * 1.13, math.cos(.95 * la) * r * 1.13), (math.sin(1.12 * la) * r * 1.16, math.cos(1.12 * la) * r * 1.16), (math.sin(1.15 * la) * r * 1.0, math.cos(1.15 * la) * r)], lash and (lambda p, n, q: lash if p.y < r * 1.13 * math.cos(1.05 * la) else lid) or lid, 14); k.pop()
def tuft(k, p, d, n, L, w, c0, c1):
    # үш қырлы иілген жүн шоғыры: 5 үшбұрыш
    s = d.cross(n).normalized(); a, b, t = p - s * w - n * w * .3, p + s * w - n * w * .3, p + n * w * .9; m = p + d * L * .55 + n * L * .1; e = p + d * L - n * L * .02; b0 = len(k.V)
    k.V += [a, b, t, m - s * w * .55, m + s * w * .55, m + n * w * .5, e]; k.C += [c0, c0, c0, mix(c0, c1, .6), mix(c0, c1, .6), mix(c0, c1, .7), c1]; F = [(0, 2, 5, 3), (2, 1, 4, 5), (3, 5, 6), (5, 4, 6)]; k.F += [[b0 + i for i in f] for f in F]; k.S += [True] * 4
def strand(k, P, w, c0, c1, seg=4):
    n = len(P); k.tube(P, [w * (.55 + 1.1 * (i / (n - 1))) * (1 - (i / (n - 1)) ** 2.4) + .001 for i in range(n)], lambda p, nn, q: mix(c0, c1, sm(0, 1, .5 + 6 * n3(q.x * 40, q.y * 4, q.z * 40) * .1)), seg, cap=False)
base_n = [0]
def go(kind, tris, extra, ao=.6, aod=.3, skip_eye=True, eye_r=.05, fine=(), angle=70, low=0):
    clear(); P, C, SI, SW, I = rd(kind); isl = islands(len(P), I); k = Kit(7); keep = []; tot = 0; parts = {}
    for u in np.unique(isl):
        f = I[isl[I[:, 0]] == u]; v = np.unique(f)
        if len(v) < 12: continue
        ext = P[v].max(0) - P[v].min(0); A = np.linalg.norm(np.cross(P[f[:, 1]] - P[f[:, 0]], P[f[:, 2]] - P[f[:, 0]]), axis=1).sum() / 2; ey = skip_eye(P[v].mean(0), ext) if callable(skip_eye) else ext.max() < eye_r * 2 and False
        if ey: continue
        parts[u] = (v, f, A * (fine(P[v].mean(0), ext) if fine else 1))
    S = sum(math.sqrt(p[2]) * .35 + p[2] for p in parts.values()); objs = []
    for u, (v, f, A) in parts.items():
        mp = np.full(len(P), -1); mp[v] = np.arange(len(v)); me = bpy.data.meshes.new('p'); me.from_pydata([(p[0], -p[2], p[1]) for p in P[v]], [], mp[f].tolist()); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [x for c in C[v] for x in (*c, 1)]); o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); T = max(40, tris * (math.sqrt(A) * .35 + A) / S)
        md = o.modifiers.new('s', 'SMOOTH'); md.factor = .35; md.iterations = 1; md = o.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, T / len(f)); bake(o)
        b = len(k.V); k.V += [Vector((q.co.x, q.co.z, -q.co.y)) for q in o.data.vertices]; k.C += [tuple(c.color)[:3] for c in o.data.color_attributes['Col'].data]; k.F += [[b + i for i in q.vertices] for q in o.data.polygons]; k.S += [True] * len(o.data.polygons)
    base = len(k.F); base_n[0] = base; kt = kdtree.KDTree(len(P))
    for i, p in enumerate(P): kt.insert(p, i)
    kt.balance(); R = k.r
    def sample(n, mask):  # бетінен ауданға сай нүкте таңдау
        T = [f for f in k.F[:base] if len(f) == 3]; V = np.array([tuple(v) for v in k.V]); T = np.array(T); a, b, c = V[T[:, 0]], V[T[:, 1]], V[T[:, 2]]; N = np.cross(b - a, c - a); ar = np.linalg.norm(N, axis=1); ce = (a + b + c) / 3; ok = np.array([mask(q, m / (l + 1e-9)) for q, m, l in zip(ce, N, ar)], float); w = ar * ok; rg = np.random.default_rng(3); ix = rg.choice(len(T), n, p=w / w.sum()); out = []
        for i in ix: u, v = rg.random(2); u, v = (1 - u, 1 - v) if u + v > 1 else (u, v); p = a[i] + (b[i] - a[i]) * u + (c[i] - a[i]) * v; out.append((Vector(p), Vector(N[i] / ar[i]), mul(k.C[T[i][0]], 1)))
        return out
    def fur(n, mask, flow, L, w, lift=.3, tip=1.35, root=.8, jit=.3):
        for p, nn, c in sample(n, mask):
            d = Vector(flow(p)); d = d - nn * d.dot(nn); d = (d.normalized() + nn * lift + Vector((R.gauss(0, jit), R.gauss(0, jit), R.gauss(0, jit))) * .5).normalized(); l = L * R.uniform(.65, 1.25); tuft(k, p, d, nn, l, w * R.uniform(.8, 1.2), mul(c, root), mul(c, tip * R.uniform(.85, 1.15)))
    extra(k, fur, sample)
    def sk(o, name):
        src = [kt.find(Vector((v.co.x, v.co.z, -v.co.y)))[1] for v in o.data.vertices]; W = (SW[src] / SW[src].sum(1, keepdims=True) * 255).round().astype(int); W[:, 0] += 255 - W.sum(1); pack(o, OUT + name, skin=(SI[src].tolist(), np.clip(W, 0, 255).tolist()))
    o = k.obj(kind, angle=angle, ao=ao, aod=aod, ground=False); sk(o, kind)
    if low: md = o.modifiers.new('d', 'DECIMATE'); md.ratio = low; bake(o); sk(o, kind + 'L')
    return o
E = dict
def qeyes(x, y, z, r, iris, white, d, lid, **o):
    def f(k):
        for s in (1, -1): eye(k, (x * s, y, z), (d[0] * s, d[1], d[2]), r, hx(iris), hx(white), hx(lid), **o)
    return f
near = lambda x, y, z, r: (lambda c, e: abs(abs(c[0]) - x) < r * .8 and abs(c[1] - y) < r and abs(c[2] - z) < r and max(e) < r * 2.6)
back = lambda p: (0, -.4, -1)
def sheep(k, fur, S):
    qeyes(.066, .905, .635, .02, 0x8a6220, 0x3a2818, (.85, .15, .5), 0xc4a98a, pup=.42, irs=.95)(k)
    # жүн бұйрасы: ұсақ шумақтар
    W = lambda p, n: p[1] > .3 and p[2] < .5 and (p[1] < .95 or p[2] < .47) and not (p[1] < .42 and abs(p[2]) > .12 and p[1] < .36)
    lum = lambda c: c[0] + c[1] > .75
    acc = []
    for p, n, c in S(2600, W):
        if any((p - a).length < .052 for a in acc): continue
        acc.append(p)
        if not lum(c) and p.y < .5: continue
        r = k.r.uniform(.038, .05); q = p - n * r * .02; t = mul(c, k.r.uniform(.92, 1.16)); k.push(); k.M = k.M @ Matrix.Translation(q) @ Vector((0, 1, 0)).rotation_difference((n + Vector((k.r.gauss(0, .3), -.1, k.r.gauss(0, .3)))).normalized()).to_matrix().to_4x4(); a = k.r.random() * 6; k.lathe([(r, -r * .2), (r * .72, r * .36), (0, r * .54)], lambda pp, nn, qq, t=t, r=r: mul(t, .72 + .4 * sm(-r * .3, r * .5, pp.y)), 6, wob=r * .3, wf=20); k.pop()
    for s in (-1, 1): k.tube([(s * .06, .985, .57), (s * .1, 1.01, .545), (s * .135, .985, .5), (s * .135, .93, .485), (s * .118, .905, .52)], [.02, .021, .018, .013, .004], lambda p, n, q: mul(hx(0xb09a78), .8 + .3 * math.sin(q.y * 260)), 7)
def horse(k, fur, S):
    qeyes(.092, 1.935, 1.02, .028, 0x5a3416, 0x24150e, (.9, .1, .35), 0x7a4020, pup=.5, irs=1.0)(k); bl, b2 = hx(0x140c0a), hx(0x4a2c1c)
    for i in range(30):  # жал: екі жаққа төгілген талдар
        t = i / 29; x0, y0, z0 = 0, lerp(2.1, 1.54, t), lerp(.84, .28, t); s = 1 if i % 4 else -1; l = lerp(.24, .36, math.sin(t * 3.1)) * k.r.uniform(.85, 1.15); a = (.62 if s > 0 else .5); strand(k, [(x0, y0, z0), (s * .055, y0 + .015, z0 + .01), (s * .125 * a * 1.5, y0 - l * .4, z0 + .03 + k.r.uniform(-.02, .02)), (s * .14 * a * 1.6, y0 - l * .8, z0 + .02), (s * .135 * a * 1.6, y0 - l * 1.1, z0 - .02)], .022, bl, b2)
    for i in range(6): a = (i - 2.5) * .02; strand(k, [(a * .4, 2.13, .88), (a, 2.11, .96), (a * 1.4, 2.03, 1.045), (a * 1.7, 1.94, 1.09)], .016, bl, b2)
    for i in range(16):  # құйрық
        a = i / 16 * TAU; r = .05 + .03 * (i % 3); x, z = math.cos(a) * r, math.sin(a) * r; L = k.r.uniform(.62, .95); strand(k, [(x * .3, 1.4, -.84 + z * .3), (x * .8, 1.3, -1.0 + z * .5), (x * 1.3, 1.05, -1.07 + z * .8), (x * 1.6, 1.05 - L * .35, -1.08 + z), (x * 1.1, 1.05 - L * .72, -1.05 + z)], .03, bl, b2, 4)
    for s in (-1, 1):
        k.blob(s * .034, 1.69, 1.322, .012, .017, .01, hx(0x0b0605), d=0, a=0)
    for i in range(22):  # тоқымның шашағы
        for s in (-1, 1): z = -.4 + i * .031; k.tube([(s * .318, .945, z), (s * .328, .87, z)], [.009, .013], hx(0xd9a441) if i % 2 else hx(0x9c2b27), 4)
def canfur(n, L, w, ruff=1, legy=.42, headz=.6):
    def f(k, fur, S):
        body = lambda p, m: p[1] > legy and p[2] < headz and not (p[2] > .48 and p[1] > 1.0)
        flow = lambda p: (0, -.55 if p.z > .1 else -.35, -1 if p.z < .35 else -.7) if not p.z < -.5 else (0, -1, -.6)
        fur(n, body, flow, L, w); fur(round(n * .42 * ruff), lambda p, m: .2 < p[2] < .56 and p[1] > .58 and (p[1] < 1.02 or p[2] < .5), lambda p: (p.x * 1.5, -.8, -.8), L * 1.45, w * 1.25, .42); fur(round(n * .22), lambda p, m: p[2] < -.52, lambda p: (0, -.8, -.7) if p.y < .85 else (0, .5, .4), L * 1.35, w * 1.1, .4)
        fur(round(n * .12), lambda p, m: p[2] < -.2 and p[1] < .62 and p[1] > .3 and m[2] < -.2, lambda p: (0, -1, -.35), L * 1.1, w, .35)
    return f
def claws(k, X, zs, r, c):
    for s in (-1, 1):
        for z in zs:
            for i in (-1, 0, 1): k.tube([(s * X + i * r * .55, r * .55, z + r * 1.25), (s * X + i * r * .62, r * .42, z + r * 1.6), (s * X + i * r * .64, r * .12, z + r * 1.78)], [r * .2, r * .17, .002], c, 5)
def wolf(k, fur, S):
    qeyes(.053, 1.045, .706, .02, 0xd9a02a, 0x2a1c10, (.55, .2, .8), 0x2c313f, pup=.3, irs=.95, up=.5)(k); canfur(560, .1, .021)(k, fur, S); fur(50, lambda p, m: p[1] > .86 and p[2] < .45 and abs(p[0]) < .06, lambda p: (0, .2, -1), .13, .02, .7); claws(k, .105, (.21, -.41), .046, hx(0x14110f))
def jackal(k, fur, S):
    qeyes(.053, 1.045, .706, .02, 0xb8902a, 0x2a1c10, (.55, .2, .8), 0x4b3826, pup=.34, irs=.95, up=.4)(k); canfur(250, .085, .021, .8)(k, fur, S)
def dog(k, fur, S):
    qeyes(.063, 1.05, .675, .0195, 0x6a3c14, 0x2a1a12, (.45, .1, .85), 0x5a3a26, pup=.42, irs=.95)(k); canfur(560, .08, .021, .8)(k, fur, S); claws(k, .125, (.215,), .06, hx(0x2a2320)); claws(k, .12, (-.4,), .06, hx(0x2a2320))
    # қарғы: былғары, жез шеге
    q = Vector((0, .82, .42)).normalized(); k.push(0, .845, .345, 0, .95); r = .182
    k.lathe([(r, -.022), (r + .014, -.018), (r + .014, .018), (r, .022)], hx(0x5a2a18), 22, sx=.93); [k.blob(math.sin(i / 11 * TAU) * (r + .014) * .93, 0, math.cos(i / 11 * TAU) * (r + .014), .011, .011, .011, hx(0xd9a441), d=0, a=0) for i in range(11)]; k.pop()
def bear(k, fur, S):
    qeyes(.075, .99, .905, .019, 0x4a2a12, 0x1a0f0a, (.45, .1, .85), 0x3a2417, pup=.45, irs=.95)(k); fur(620, lambda p, m: p[1] > .3 and p[2] < .85, lambda p: (0, -.7, -1), .12, .03, .28); claws(k, .21, (.3, -.44), .08, hx(0x0f0c0a))
def hare(k, fur, S):
    qeyes(.06, .5, .4, .0185, 0x5a3414, 0x1a0f0a, (.85, .15, .4), 0x8d7a66, pup=.5, irs=1.0)(k); fur(150, lambda p, m: p[1] > .14 and p[2] < .3, back, .05, .015, .3)
SK = dict(aibek=0xd79a70, aru=0xe2ab84, ata=0xc98d66, mergen=0xc88a60, dauren=0xd19265, zere=0xe0ab86, tolegen=0xc78a5e, qairat=0xc48558)
def hero(id):
    def f(k, fur, S):
        g = id in ('aru', 'zere'); sk = hx(SK[id]); r = .0235 if g else .0215
        for s in (1, -1): eye(k, (.041 * s, 1.671, .0855), (.2 * s, -.02, 1), r, hx({'aibek': 0x5a3416, 'aru': 0x6a3c18, 'ata': 0x4a3a2a, 'mergen': 0x3f4a3a, 'dauren': 0x4a2c14, 'zere': 0x5a3a1c, 'tolegen': 0x40301c, 'qairat': 0x3a2412}[id]), (.82, .8, .8), mul(sk, .86), up=.05 if id != 'ata' else .2, la=.8 if g else .9, lash=(.012, .008, .008), pup=.3, irs=.6)
        fc = lambda c: c[0] + c[1] + c[2]
        # жүн шеттері: жаға, етек, жең, бөрік
        edge = lambda p, m: (abs(p[1] - .62) < .05 or abs(p[1] - 1.475) < .06 and .1 < math.hypot(p[0], p[2]) < .168 or (p[1] > 1.715 and p[1] < 1.82 and id not in ('ata', 'zere', 'qairat')) or (abs(abs(p[0]) - .49) < .03 and 1.04 < p[1] < 1.13) or (id in ('mergen', 'tolegen') and 1.53 < p[1] < 1.78 and (abs(p[0]) > .11 or p[2] < -.07))) and m[1] > -.8
        fur(620, edge, lambda p: (p.x, -.8, p.z), .034, .0085, .55, 1.3, .8)
        if id in ('aru', 'ata'):  # етек пен кеудедегі қошқар мүйіз ою: бетке жапсырылған жіп
            gold = hx(0xe0b04a); T = [f for f in k.F[:base_n[0]] if len(f) == 3]; bv = bvhtree.BVHTree.FromPolygons([tuple(v) for v in k.V], T)
            def on(a, y): d = Vector((math.sin(a), 0, math.cos(a))); h = bv.ray_cast(Vector((0, y, 0)) + d * .6, -d, .6); return h[0] + d * .004 if h[0] else None
            for i in range(18):
                a0 = (i + .5) / 18 * TAU
                for pts in ([(0, -.03), (0, .012), (.035, .036), (.07, .022), (.06, .002), (.04, .008)], [(0, .012), (-.035, .036), (-.07, .022), (-.06, .002), (-.04, .008)]):
                    P = [on(a0 + x * 1.9, .725 + y) for x, y in pts]
                    if all(P) and all((u - v).length < .05 for u, v in zip(P, P[1:])): k.tube(P, .0048, gold, 4)
            for h in (.682,):
                P = [on(i / 48 * TAU, h) for i in range(49)]
                for u, v in zip(P, P[1:]):
                    if u and v and (u - v).length < .06: k.tube([u, v], .0045, gold, 4, cap=False)
        # белбеу айылбасы, түйме, қапсырма
        gold = hx(0xd9a441)
        for y in (1.4, 1.3, 1.2): k.push(.045, y, .152 if y > 1.35 else .158); k.tube([(-.03, 0, 0), (-.012, .008, .008), (.012, .008, .008), (.03, 0, 0)], [.004, .007, .007, .004], gold, 5); k.pop()
        for s in (1, -1):  # етіктің қоныш баулары
            k.tube([(s * .115 + math.cos(i / 10 * TAU) * .083, .29, math.sin(i / 10 * TAU) * .083) for i in range(11)], .008, gold, 5, cap=False)
    return f
if __name__ == '__main__':
    J = {'sheep': (1700, sheep, E(skip_eye=near(.066, .905, .635, .03), aod=.18, low=.24)), 'horse': (7600, horse, E(skip_eye=near(.092, 1.935, 1.02, .04), aod=.35)), 'dog': (4600, dog, E(skip_eye=near(.063, 1.05, .675, .028), aod=.25)), 'wolf': (4600, wolf, E(skip_eye=near(.052, 1.025, .685, .028), aod=.25)), 'jackal': (2700, jackal, E(low=.4, skip_eye=near(.052, 1.025, .685, .028), aod=.25)), 'bear': (6000, bear, E(skip_eye=near(.075, .99, .905, .03), aod=.4)), 'hare': (1500, hare, E(skip_eye=near(.06, .5, .4, .03), aod=.1))}
    for h in SK: J['h_' + h] = (13500, hero(h), E(skip_eye=near(.041, 1.672, .09, .03), aod=.12, ao=.5, fine=lambda c, e: 3.2 if c[1] > 1.5 and max(e) < .4 else 1.6 if max(e) < .2 else 1))
    for n in sys.argv[1].split(','):
        t, f, o = J[n]; ob = go(n, t, f, **o)
