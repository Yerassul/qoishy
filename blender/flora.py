# Ағаш, бұта, тас, қамыс, сексеуіл. Түс арнасы: R=реңк (0..1.5)/1.5, G=рөл/8, B=қар
import sys; sys.path.insert(0, '/home/user/bl')
from kit import *
clear(); OUT = '/home/user/bl/out/'; import bpy
def role(r): return lambda k=1: (k, r, 0)
def finish(k, name, tris=0, ao=.8, aod=1.4, normals=None, snow=.6, angle=60):
    o = k.obj(name, angle=angle, tris=tris, ao=0); 
    # AO реңкке көбейтіледі; қар жоғары қараған, төбесі ашық жерге
    at = o.data.color_attributes['Col'].data; R = [tuple(a.color) for a in at]
    for a in at: a.color = (1, 1, 1, 1)
    AO(o, ao, aod); out = []
    for i, v in enumerate(o.data.vertices):
        q = at[i].color[0]; s = sm(.25, .8, v.normal.z) * sm(.45, .85, q) if snow else 0; at[i].color = (min(1, R[i][0] * q / 1.5), R[i][1] / 8, s * snow, 1)
    n = None
    if normals: n = [normals(Vector((v.co.x, v.co.z, -v.co.y)), Vector((v.normal.x, v.normal.z, -v.normal.y)), round(R[i][1])) for i, v in enumerate(o.data.vertices)]
    pack(o, OUT + name, normals=n); return o
def pad(k, base, yaw, L, W, drop, segs, r, shade=1):
    # иілген қылқанды бұтақ: тісті жиек, ортасы көтеріңкі
    l0 = L * .5; c, s = math.cos(yaw), math.sin(yaw); V, F, C = [], [], []; R = k.r
    for i in range(segs + 1):
        t = i / segs; x = L * t; y = .1 * math.sin(t * 2.2) * L - drop * t * t * L; w = W * (math.sin(min(1, t * 1.25 + .12) * math.pi * .62)) * (1 - t ** 3) 
        for j, q in enumerate((-1, -.5, 0, .5, 1)):
            z = q * w; xx = x - abs(q) * w * .28 + (R.random() - .5) * .05; yy = y - abs(q) ** 1.6 * w * .5 + (.05 if q == 0 else 0) + (R.random() - .5) * .04
            if abs(q) == 1 and i % 2: z *= .3; xx += .14 * l0
            V.append(Vector(base) + Vector((c * xx - s * z, yy, s * xx + c * z))); C.append(shade * (.55 + .6 * t + .22 * (1 - abs(q)) * t) * (1.05 if abs(q) == 1 else 1))
    for i in range(segs):
        for j in range(4): a = i * 5 + j; F.append((a, a + 1, a + 6, a + 5))
    b = len(k.V); k.V += [k.M @ v for v in V]; k.F += [[b + q for q in f[::-1]] for f in F]; k.S += [True] * len(F); k.C += [(x, r, 0) for x in C]
def spruce(hi):
    k = Kit(4); H = 8.8; k.tube([(0, -.4, 0), (.02, .5, 0), (.05, 3, .03), (0, H - .6, 0)], [.34, .23, .17, .03], lambda p, n, q: (.75 + .35 * n3(p.x * 9, p.y * 1.5, p.z * 9), 0, 0), 9 if hi else 5, cap=False)
    if hi:
        for i in range(5): a = i * 1.3; k.tube([(math.cos(a) * .16, .05 + .1 * (i % 2), math.sin(a) * .16), (math.cos(a) * .42, -.12, math.sin(a) * .42)], [.1, .03], (.8, 0, 0), 5)
        T = 12
        for t in range(T):
            u = t / (T - 1); y = 1.15 + (H - 1.9) * u ** .92; r = 2.25 * (1 - u) ** .86 + .22; n = round(lerp(11, 5, u))
            for i in range(n): a = (i + (t % 2) * .5) / n * TAU + k.r.uniform(-.18, .18); l = r * k.r.uniform(.86, 1.12); pad(k, (math.cos(a) * .06, y + k.r.uniform(-.12, .12), math.sin(a) * .06), a, l, l * lerp(.21, .3, u), lerp(.38, .12, u), 5 if u < .5 else 4, 1, lerp(.8, 1.18, u))
        for i in range(4): pad(k, (0, H - .75, 0), i * TAU / 4, .55, .2, -.9, 2, 1, 1.25)
    else:
        for t in range(5):
            u = t / 4; y0 = 1.0 + u * (H - 2.5); h = 2.5 * (1 - u * .35); r = 2.1 * (1 - u * .8) + .1; g = 9; V = [(0, y0 + h, 0)]; C = [.75]
            for i in range(g): a = i / g * TAU + t * .7; q = r * (1.1 if i % 2 else .78); V.append((math.cos(a) * q, y0 - (.18 if i % 2 else 0), math.sin(a) * q)); C.append(lerp(.85, 1.3, u) * (1.15 if i % 2 else .8))
            b = len(k.V); k.V += [Vector(v) for v in V]; k.C += [(c, 1, 0) for c in C]; k.F += [[b, b + 1 + (i + 1) % g, b + 1 + i] for i in range(g)]; k.S += [True] * g
    def nn(p, n, r):
        if r != 1: return n
        o = Vector((p.x, 0, p.z)); o = o.normalized() if o.length > .05 else Vector((0, 1, 0)); q = (o * .75 + Vector((0, .55, 0)) + (n if n.y > 0 else -n) * .55).normalized(); return q
    return finish(k, 'spruce' if hi else 'spruceL', ao=.62 if hi else .2, aod=.9, normals=nn, snow=1)
def branchy(k, base, d, L, r, depth, tips, seg=6, up=.25, spread=.75, first=True):
    P = [Vector(base)]; R = k.r; n = 4; dd = Vector(d).normalized()
    for i in range(n): dd = (dd + Vector((R.gauss(0, .13), up * .25, R.gauss(0, .13)))).normalized(); P.append(P[-1] + dd * L / n)
    k.tube(P, [r * lerp(1, .55, i / n) for i in range(n + 1)], lambda p, n_, q: (.8 + .35 * n3(p.x * 7, p.y * 1.4, p.z * 7), 0, 0), max(3, seg), cap=False)
    if depth == 0: tips.append(P[-1]); return
    m = 3 if first else 2
    for i in range(m):
        a = (i + R.random() * .5) / m * TAU; o = dd.orthogonal(); o.rotate(Matrix.Rotation(a, 3, dd)); q = P[-1 - (i % 2)] ; branchy(k, q, dd + o * spread * R.uniform(.8, 1.2) + Vector((0, up, 0)), L * R.uniform(.6, .75), r * .52, depth - 1, tips, max(3, seg - 2), up, spread, False)
def leaves(k, c, rx, ry, rz, n, size, roles, inner=1):
    R = k.r; c = Vector(c); out = []
    if inner: b0 = len(k.V); rr = roles[R.randrange(len(roles))]; k.blob(c.x, c.y, c.z, rx * .74, ry * .74, rz * .74, lambda p, n_, q: (.46 + .26 * (p.y / ry + .4), rr, 0), d=1, a=.25, f=1.6)
    for i in range(n):
        y = 1 - 2 * (i + .5) / n; r = math.sqrt(max(0, 1 - y * y)); a = i * 2.39996 + R.random() * .6; d = Vector((math.cos(a) * r, y, math.sin(a) * r)); p = c + Vector((d.x * rx, d.y * ry, d.z * rz)) * R.uniform(.82, 1.1)
        t = d.cross(Vector((R.gauss(0, 1), R.gauss(0, 1), R.gauss(0, 1)))).normalized(); w = (d * R.uniform(.25, .8) + d.cross(t)).normalized(); s = size * R.uniform(.7, 1.25); ro = roles[R.randrange(len(roles))]; sh = (.78 + .32 * y + R.uniform(-.1, .14)); b = len(k.V)
        k.V += [k.M @ q for q in (p - w * s * .55, p + t * s * .36 + d * s * .1, p + w * s * .65 - d * s * .06, p - t * s * .36 + d * s * .1)]; k.C += [(sh * .8, ro, 0), (sh, ro, 0), (sh * 1.18, ro, 0), (sh, ro, 0)]; k.F += [[b, b + 1, b + 2, b + 3]]; k.S += [True]
def leafnorm(cs):
    def f(p, n, r):
        if r < 1: return n
        c = min(cs, key=lambda c: (p - c[0]).length / c[1]); d = (p - c[0]).normalized(); return (d + Vector((0, .25, 0)) + (p - Vector((0, 3.6, 0))).normalized() * .5).normalized()
    return f
def tree(name, seed, H, roles, rad, sq=.85, birch=False):
    for hi in (1, 0):
        k = Kit(seed); tips = []; P = [(0, -.4, 0), (.04, .4, 0), (.12, H * .3, .06), (.02, H * .62, .02), (.16, H, .1)]
        if hi: k.tube(P, [.34, .22, .17, .12, .05], lambda p, n, q: (1.0 - (.62 if birch and n3(p.x * 3, p.y * 5.5, p.z * 3) > .16 else 0) - (.35 if p.y < .2 else 0) + .2 * n3(p.x * 9, p.y * 2, p.z * 9), 0, 0), 9, cap=False)
        else: k.tube([P[0], P[2], P[4]], [.24, .16, .05], (.9, 0, 0), 5, cap=False)
        cs = []; R = random.Random(seed + 9); m = 8
        for i in range(m): a = i * 2.39996; u = i / (m - 1); r = rad * (.95 - .75 * u) * R.uniform(.75, 1.1); y = lerp(H * .62, H * 1.12, u) + R.uniform(-.25, .25); s = rad * lerp(.68, .55, u) * R.uniform(.85, 1.12); cs.append((Vector((math.cos(a) * r, y, math.sin(a) * r)), s))
        for i, (c, s) in enumerate(cs):
            if hi: st = Vector((.06, H * lerp(.36, .8, i / m), .03)); mid = st.lerp(c, .5) + Vector((0, .12, 0)); k.tube([st, mid, c], [.085, .055, .02], (.8, 0, 0), 5, cap=False); leaves(k, c, s, s * sq, s, 104, .3, roles)
            elif i in (0, 3, 5, 7): rr = roles[i % len(roles)]; k.blob(c.x * .92, c.y, c.z * .92, s * 1.42, s * sq * 1.32, s * 1.42, lambda p, n, q, s=s, rr=rr: (.68 + .38 * p.y / s, rr, 0), d=0 if 0 else 1, a=.35, f=2.2)
        o = finish(k, name if hi else name + 'L', ao=.55, aod=1.2, normals=leafnorm(cs), snow=.7)
def bare(name):  # қысқы жапырақсыз ағаш
    for hi in (1, 0):
        k = Kit(21); tips = []; k.tube([(0, -.4, 0), (.03, .4, 0), (.1, 2, .05)], [.32, .22, .16], lambda p, n, q: (.8 + .3 * n3(p.x * 8, p.y * 2, p.z * 8), 0, 0), 9 if hi else 5, cap=False); branchy(k, (.1, 2, .05), (.05, 1, 0), 1.6, .15, 4 if hi else 2, tips, 7 if hi else 4, .22, .8)
        finish(k, name if hi else name + 'L', ao=.4, aod=.6, snow=1)
def saxaul():
    for hi in (1, 0):
        k = Kit(33); tips = []
        for a in (0.3, 2.2, 4.3): k.tube([(0, -.3, 0), (math.cos(a) * .2, .25, math.sin(a) * .2)], [.2, .14], (.7, 0, 0), 6, cap=False); branchy(k, (math.cos(a) * .2, .25, math.sin(a) * .2), (math.cos(a) * .9, .9, math.sin(a) * .9), 1.25, .13, 2 if hi else 1, tips, 6 if hi else 3, .1, .9)
        for p in tips:
            for i in range(9 if hi else 3): a = i * 2.4; e = p + Vector((math.cos(a) * .42, k.r.uniform(-.1, .5), math.sin(a) * .42)); k.tube([p, p.lerp(e, .6) + Vector((0, .12, 0)), e], [.03, .026, .008] if hi else [.07, .06, .02], (k.r.uniform(.8, 1.2), 1 + i % 3, 0), 3, cap=False)
        finish(k, 'sax' if hi else 'saxL', ao=.5, aod=.6, snow=.4)
def bush(name, roles, thorn=False):
    k = Kit(41); 
    for i in range(13): a = i * 2.4; r = k.r.uniform(.2, .6); h = k.r.uniform(.45, .95); k.tube([(math.cos(a) * .05, -.05, math.sin(a) * .05), (math.cos(a) * r * .5, h * .6, math.sin(a) * r * .5), (math.cos(a) * r, h, math.sin(a) * r)], [.03, .02, .008], (.8, 0, 0), 3, cap=False)
    cs = [(Vector((math.cos(a) * .34, .42 + .1 * (i % 2), math.sin(a) * .34)), .36) for i, a in enumerate((0, 1.6, 3.1, 4.6))] + [(Vector((0, .68, 0)), .36)]
    if roles:
        for c, s in cs: leaves(k, c, s, s * .8, s, 34, .19, roles)
    finish(k, name, ao=.6, aod=.5, normals=leafnorm(cs) if roles else None, snow=.9)
def rock(name, seed, d):
    k = Kit(seed); 
    def c(p, n, q): return (.84 + .24 * n.y + .22 * n3(q.x * .9, q.y * 7 + 1.5 * n3(q.x, 0, q.z), q.z * .9) + .14 * n3(q.x * 6, q.y * 6, q.z * 6), 4, 0)
    k.stone(0, .32, 0, 1.12, .92, .95, c, d=5, cuts=22, jit=0, ry_=.3); k.stone(.82, .12, .45, .58, .5, .62, c, d=4, cuts=10, jit=0, ry_=1.2)
    if seed % 2: k.stone(-.75, .05, -.5, .5, .36, .45, c, d=4, cuts=9, jit=0, ry_=2.)
    V = list(k.V), list(k.F), list(k.C), list(k.S); finish(k, name, tris=1100, ao=.65, aod=.8, angle=20, snow=1); k.V, k.F, k.C, k.S = V; finish(k, name + 'L', tris=110, ao=.4, aod=.8, angle=50, snow=1)
def reed():
    k = Kit(51)
    for i in range(15):
        a = i * 2.4; r = .05 + .42 * math.sqrt(i / 15); x, z = math.cos(a) * r, math.sin(a) * r; h = k.r.uniform(1.1, 1.9); l = k.r.uniform(.05, .3); b = k.r.random() * TAU; dx, dz = math.cos(b) * l, math.sin(b) * l; k.tube([(x, -.2, z), (x + dx * .3, h * .55, z + dz * .3), (x + dx, h, z + dz)], [.016, .013, .006], (k.r.uniform(.8, 1.1), 2, 0), 3, cap=False)
        if i % 2: k.tube([(x + dx * .82, h * .84, z + dz * .82), (x + dx * .87, h * .88, z + dz * .87), (x + dx * .95, h * .96, z + dz * .95), (x + dx, h, z + dz)], [.008, .034, .032, .006], (1, 5, 0), 5)
        for j in range(2): q = b + j * 2.6 + 1; e = h * k.r.uniform(.55, .85); w = .022; V = [(x - math.sin(q) * w, .1, z + math.cos(q) * w), (x + math.sin(q) * w, .1, z - math.cos(q) * w), (x + math.cos(q) * .16, e * .7, z + math.sin(q) * .16), (x + math.cos(q) * .42, e, z + math.sin(q) * .42)]; b0 = len(k.V); k.V += [Vector(v) for v in V]; k.F += [[b0, b0 + 1, b0 + 2], [b0, b0 + 2, b0 + 3]]; k.S += [True] * 2; k.C += [(.6, 1, 0), (.6, 1, 0), (.95, 1, 0), (1.2, 2, 0)]
    finish(k, 'reed', ao=.5, aod=.4, snow=0)
def log_():
    k = Kit(61); k.tube([(-1.6, .2, 0), (-1, .24, .02), (.3, .22, -.03), (1.5, .17, .05)], [.23, .24, .21, .17], lambda p, n, q: (.85 + .4 * n3(p.x * 1.5, p.y * 9, p.z * 9), 0, 0), 10); 
    for x, a, l in ((-.6, .6, .5), (.4, -.9, .4), (1, .3, .35)): k.tube([(x, .3, 0), (x + .12, .3 + l * .7, math.sin(a) * l)], [.07, .03], (.8, 0, 0), 5)
    for i in range(9): k.blob(k.r.uniform(-1.3, 1), .4, k.r.uniform(-.1, .12), .2, .06, .13, (1, 1, 0), d=0, a=.2)
    finish(k, 'log', ao=.7, aod=.7, snow=1)
O = {}
spruce(1); spruce(0); tree('leafA', 7, 4.7, (1, 2, 3), 1.5, birch=True); tree('leafB', 15, 3.7, (1, 2, 3), 1.85, .72); bare('bare'); saxaul(); bush('bush', (1, 2, 3)); bush('bushW', ()); rock('rockA', 3, 4); rock('rockB', 8, 4); reed(); log_()
if len(sys.argv) > 1:
    pal = [hx(0x8a6a4a), hx(0x2f6b4a), hx(0x5f9440), hx(0x7cab4a), hx(0x8a8a92), hx(0x5a3a20)]; x = -14
    for o in list(bpy.data.objects):
        if o.name.endswith('L'): bpy.data.objects.remove(o)
    for o in [o for o in bpy.data.objects if o.type == 'MESH' and not o.name.endswith('L')]:
        for a in o.data.color_attributes['Col'].data: c = a.color; a.color = (*mix(mul(pal[round(c[1] * 8)], c[0] * 1.5), (.8, .85, .95), c[2] * .0), 1)
        o.location.x = x; x += 3.6 if o.name in ('spruce', 'leafA', 'leafB', 'bare') else 2.8
    shot('/home/user/bl/flora.png', cam=(1, 6, 26), at=(1, 3, 0), lens=30, size=(1600, 560))
