# Үй, қора, көлік, киіз үй, лашық, диірмен, күмбез, жартас үңгір, от, арба, құдық, пішен
import sys; sys.path.insert(0, '/home/user/bl')
from kit import *
import bpy
clear(); OUT = '/home/user/bl/out/'; H = hx
wd1, wd2, wd3 = H(0x6d4a32), H(0x8a6243), H(0x54371f); plast = H(0xe9ecec); stone = H(0x7f7d80); iron = H(0x3a3c42); hayc = H(0xb8923f)
def grain(c, ax=2, k=.28): return lambda p, n, q: mul(c, 1 + k * n3(*(p[i] * (1.6 if i == ax else 11) for i in range(3))))
def spk(c, k=.16, f=3): return lambda p, n, q: mul(c, 1 + k * n3(q.x * f, q.y * f, q.z * f))
def save(k, name, **o): b = k.obj(name, **{'angle': 38, **o}); pack(b, OUT + name); return b
def em(k, name): b = k.obj(name, ao=0, angle=38); pack(b, OUT + name); return b
def brick(k, x, y, z, sx, sy, sz, c):  # кірпіш қаланған мұржа
    k.box(x, y, z, sx * .94, sy, sz * .94, mul(H(0x9c948a), .8), b=.01); n = round(sy / .13)
    for i in range(n):
        yy = y - sy / 2 + (i + .5) * sy / n
        for s in (-1, 1):
            for j in range(-1, 2):
                xx = x + (j + (.5 if i % 2 else 0) - .25) * sx / 2.6
                if abs(xx - x) < sx * .46: k.box(xx, yy, z + s * sz * .47, sx / 2.9, .105, .06, c, b=.012, jit=.4, seg=1)
                zz = z + (j + (.5 if i % 2 else 0) - .25) * sz / 2.6
                if abs(zz - z) < sz * .46: k.box(x + s * sx * .47, yy, zz, .06, .105, sz / 2.9, c, b=.012, jit=.4, seg=1)
def roofT(k, L, W, c, rows=9, tile=.55):  # шифер/черепица: иілген қатарлар. Жергілікті: x ұзындық, z еңіс
    k.box(0, -.05, 0, L, .08, W, mul(wd2, .8), b=.02); n = round(L / tile)
    for r in range(rows):
        z = -W / 2 + (r + .5) * W / rows; pts = []
        for i in range(n * 4 + 1): u = i / 4; x = -L / 2 + u * L / n; pts.append((x, .045 + .035 * math.cos(u * TAU)))
        V = []; 
        for x, y in pts: V += [(x, y + .035, z - W / rows * .55), (x, y + .0, z + W / rows * .56), (x, y - .045, z + W / rows * .56)]
        F = []; 
        for i in range(len(pts) - 1): a = i * 3; F += [(a, a + 1, a + 4, a + 3), (a + 1, a + 2, a + 5, a + 4)]
        k.poly(V, F, lambda p, nn, q, r=r: mul(c, 1 + .22 * n3(math.floor((p.x + L / 2) / L * n) * 3.7, r * 5.1, 0) + .1 * n3(q.x * 6, q.y * 6, q.z * 6)), smooth=True)
def window(k, e, x, y, z, w, h, ry, sh=None, warm=(3.4, 1.75, .55), lit=True):
    k.push(x, y, z, ry); e.push(x, y, z, ry); (e if lit else k).box(0, 0, .0, w, h, .05, warm if lit else H(0x1c2536), b=.01, jit=.1)
    for s in (-1, 1): k.box(s * (w / 2 + .06), 0, .06, .13, h + .12, .17, plast, b=.03, jit=0)
    k.box(0, h / 2 + .09, .08, w + .34, .15, .22, plast, jit=0); k.box(0, h / 2 + .2, .08, w * .6, .1, .16, plast, b=.04, jit=0); k.box(0, -h / 2 - .09, .14, w + .42, .09, .34, plast, jit=0); k.box(w * .17, 0, .06, .08, h, .1, plast, jit=0, b=.02); k.box(-w * .33, h * .22, .06, w * .5, .06, .09, plast, jit=0, b=.02)
    if lit:  # перде қыртысы мен гүл
        for s, ww in ((-1, .22), (1, .16)):
            V = []; F = []
            for i in range(9): u = i / 8; xx = s * (w / 2 - w * ww * u); zz = .035 + .012 * math.cos(i * math.pi); V += [(xx, h * .48, zz), (xx + s * .06 * u * (1 if u > .4 else 0), -h * .48, zz)]
            for i in range(8): a = i * 2; F.append((a, a + 1, a + 3, a + 2) if s > 0 else (a, a + 2, a + 3, a + 1))
            e.poly(V, F, (1.45, .5, .2), smooth=True)
        k.cyl((w * .02, -h / 2, .02 + .06), (w * .02, -h / 2 + .13, .08), .05, .07, H(0x8d4a30), 8); k.blob(w * .02, -h / 2 + .24, .08, .1, .11, .06, H(0x23402a), d=1, a=.4)
    if sh:
        for s in (-1, 1):
            k.push(s * (w / 2 + .42), 0, .04, s * -.06)
            for i in range(4): k.box((i - 1.5) * .145, 0, 0, .135, h + .1, .05, sh, b=.012, jit=.18)
            for yy in (-h * .32, h * .32): k.box(0, yy, .04, .58, .09, .04, mul(sh, .85), b=.012)
            k.box(0, 0, .035, .07, h * .72, .035, mul(sh, .85), b=.01, rz=.42 * s); k.pop()
    k.pop(); e.pop()
def house():
    k, e = Kit(3), Kit(4); wall, w2, roof = H(0xe0d2b8), H(0xa9573c), H(0x8a3f30)
    # тас іргетас
    k.box(0, .1, 0, 13.2, .9, 9.2, mul(stone, .55), b=.03)
    for (x0, z0, x1, z1) in ((-6.65, 4.62, 6.65, 4.62), (6.65, -4.62, -6.65, -4.62), (6.62, 4.6, 6.62, -4.6), (-6.62, -4.6, -6.62, 4.6)):
        L = math.hypot(x1 - x0, z1 - z0); n = round(L / .62)
        for r in range(2):
            for i in range(n + (r % 2)): t = (i + (.5 if not r else 0)) / n; k.box(lerp(x0, x1, t), .16 + r * .32, lerp(z0, z1, t), .6 if z0 == z1 else .22, .3, .22 if z0 == z1 else .6, stone, b=.06, jit=.45, ry=k.r.uniform(-.05, .05), seg=1)
    # сылақ қабырға (иілген, жер жағы сәл дақты)
    pl = lambda p, n, q: mul(mix(mul(wall, .8), wall, sm(.5, 1.5, q.y + n3(q.x, q.y, q.z) * .4)), 1 + .07 * n3(q.x * 1.3, q.y * 1.3, q.z * 1.3)); k.box(0, 2.15, 0, 13, 3.3, 9, pl, b=.05, cuts=12, jit=0)
    for x in (-6.5, 6.5):  # бұрыштағы кірпіш
        for z in (-4.5, 4.5):
            for i in range(9): a = i % 2; k.box(x, .72 + i * .36, z, .72 if a else .5, .33, .5 if a else .72, w2, b=.04, jit=.25, seg=1)
    k.push(0, 3.75, 0)
    for s in (-1, 1): k.poly([(s * 6.5, 0, 4.5), (s * 6.5, 0, -4.5), (s * 6.5, 2.6, 0)], [(0, 1, 2) if s > 0 else (0, 2, 1)], pl); [k.box(s * 6.53, 1.18 - abs(i) * .29 + .0, i * .5, .06, 2.35 - abs(i) * .58, .46, wd2, b=.015, jit=.25) for i in range(-3, 4)]; k.cyl((s * 6.5, 1.35, 0), (s * 6.62, 1.35, 0), .34, .34, plast, 16); k.cyl((s * 6.5, 1.35, 0), (s * 6.64, 1.35, 0), .26, .26, H(0x1c2536), 16)
    k.pop()
    for s in (1, -1):
        k.push(0, 5.13, s * 2.62, 0 if s > 0 else math.pi, .525); roofT(k, 14.4, 6.35, roof, 10); k.pop()
        k.box(0, 3.66, s * 5.36, 14.4, .2, .08, plast, b=.02, jit=0); k.tube([(-7.1, 3.62, s * 5.48), (7.1, 3.62, s * 5.48)], .08, plast, 8); k.tube([(6.9, 3.6, s * 5.48), (6.9, 3.45, s * 5.2), (6.86, 3.2, s * 4.72), (6.86, .4, s * 4.72), (6.95, .25, s * 5)], .055, plast, 8)
        for x in range(-6, 7, 2): k.box(x, 3.62, s * 4.95, .1, .12, .8, wd2, b=.02)
        for x in (-7.16, 7.16): k.box(x, 5.0, s * 2.62, .08, .26, 6.35, plast, b=.02, rx=s * .525, jit=0)
    k.tube([(-7.25, 6.72, 0), (7.25, 6.72, 0)], .15, mul(roof, .8), 10)
    brick(k, 3.6, 6.85, -1.1, .9, 1.7, .9, H(0x9a4b36)); k.box(3.6, 7.72, -1.1, 1.12, .12, 1.12, H(0x55565c)); k.box(3.6, 7.85, -1.1, .9, .14, .9, H(0x44454b)); k.cyl((3.6, 7.8, -1.1), (3.6, 8.15, -1.1), .2, .17, iron, 12)
    sh = H(0x2f6274); W = lambda x, y, z, w, h, ry, s=1: window(k, e, x, y, z, w, h, ry, sh if s else None)
    W(-4.5, 2.3, 4.5, 1.5, 1.5, 0); W(-1.5, 2.3, 4.5, 1.5, 1.5, 0); W(5, 2.3, 4.5, 1.3, 1.5, 0); W(6.5, 2.3, 1.9, 1.4, 1.5, math.pi / 2); W(6.5, 2.3, -2.2, 1.4, 1.5, math.pi / 2); W(-6.5, 2.3, 0, 1.5, 1.5, -math.pi / 2); W(-2, 2.3, -4.5, 1.5, 1.5, math.pi)
    # кіреберіс: ағаш саты, бағана, есік
    for i in range(3): k.box(2.3, .08 + i * .17, 7.4 - i * .32, 2.5, .17, .5, grain(wd2, 0), b=.03)
    for i in range(10): k.box(.75 + i * .345, .52, 5.75, .33, .08, 2.4, grain(wd2), b=.015, jit=.25)
    k.box(2.3, .25, 5.7, 3.35, .5, 2.25, wd3)
    k.box(2.3, 1.72, 4.55, 1.2, 2.35, .14, plast, jit=0); k.box(2.3, 1.68, 4.6, .96, 2.15, .1, grain(H(0x6b4028), 1), jit=0)
    for (x, y, w, h) in ((2.08, 2.2, .34, .8), (2.52, 2.2, .34, .8), (2.08, 1.2, .34, .8), (2.52, 1.2, .34, .8)): k.box(x, y, 4.65, w, h, .05, grain(H(0x7c4c30), 1), b=.03, jit=.05)
    k.tube([(2.68, 1.62, 4.68), (2.68, 1.62, 4.74), (2.58, 1.62, 4.74)], .02, H(0xd0b060), 6)
    for s in (-1, 1):
        x = 2.3 + s * 1.55; k.box(x, 1.8, 6.75, .17, 2.6, .17, plast, b=.03, jit=0); k.box(x, 3.02, 6.75, .3, .12, .3, plast, jit=0); k.box(x, 1.42, 5.7, .09, .09, 2, plast, b=.02, jit=0); [k.box(x, .98, 4.95 + i * .3, .06, .85, .06, plast, b=.015, jit=0) for i in range(6)]; k.box(x - s * .22, 2.92, 6.75, .5, .07, .1, plast, rz=s * .6, b=.02, jit=0)
    k.push(2.3, 3.3, 5.75, 0, .2); roofT(k, 3.9, 2.7, roof, 4); k.pop()
    e.blob(1.45, 2.85, 4.82, .1, .13, .1, (6, 3.4, 1.2), d=2, a=0); k.tube([(1.45, 3.1, 4.55), (1.45, 3.14, 4.72), (1.45, 3.02, 4.82)], .02, iron, 6); k.lathe([(.02, .2), (.08, .17), (.17, .08), (.17, .06), (.02, .1)], iron, 12, 1.45, 2.85, 4.82)
    # орындық, шелек, гүлзар, антенна
    k.box(-1.5, .75, 5.2, 2, .08, .45, grain(wd2, 0), b=.02); [k.box(-1.5 + s * .8, .37, 5.2, .1, .74, .38, wd1, b=.02) for s in (-1, 1)]; k.lathe([(0, .02), (.15, 0), (.2, .32), (.215, .33), (.19, .3), (.14, .04), (0, .05)], H(0x8c949c), 14, .3, .78 - .78, 5.4)
    for i in range(12): x = -6.2 + i * .33; k.blob(x if x < -2.8 else x, .3, 5.0 + .1 * (i % 2), .22, .28, .2, mix(H(0x3c5a34), H(0x5d6d35), k.r.random()), d=1, a=.35); k.blob(x, .56, 5.1, .06, .06, .06, [H(0xc2453a), H(0xd9a441), H(0xc77f9d)][i % 3], d=0, a=.2)
    k.push(-7.05, 3.7, 3, -.9, -.6); k.lathe([(0, -.1), (.25, -.06), (.44, .04), (.5, .1), (.49, .11), (.25, -.03), (0, -.07)], plast, 18); k.pop(); k.cyl((-6.55, 3.3, 3), (-7.0, 3.6, 3), .035, .035, plast, 6); k.cyl((-3, 6.2, 0), (-3, 8.4, 0), .025, .02, H(0x9a9a9a), 6); [k.box(-3, 7.5 + i * .2, 0, .9 - i * .12, .025, .025, H(0x9a9a9a), b=.005) for i in range(4)]
    a = save(k, 'house', aod=1.6, ao=.6); b = em(e, 'houseE'); return a, b
def nhouse():  # көрші үй: түсі ойында беріледі (ақ сылақ), шатыр қоңыр
    k, e = Kit(13), Kit(14); wl = (.8, .8, .8); pl = lambda p, n, q: mul(wl, .82 + .18 * sm(.0, 1.4, q.y) + .05 * n3(q.x * 1.3, q.y * 1.3, q.z * 1.3)); k.box(0, 1.6, 0, 9, 3.8, 7, pl, b=.05, cuts=6, jit=0); k.box(0, .2, 0, 9.16, .7, 7.16, spk(mul(stone, .8), .4, 2.2), b=.05); rf = H(0x6a4038)
    for s in (-1, 1): k.poly([(s * 4.5, 3.5, 3.5), (s * 4.5, 3.5, -3.5), (s * 4.5, 5.5, 0)], [(0, 1, 2) if s > 0 else (0, 2, 1)], pl)
    for s in (1, -1): k.push(0, 4.55, s * 1.95, 0 if s > 0 else math.pi, .52); roofT(k, 10, 4.75, rf, 6, .7); k.pop(); k.box(0, 3.42, s * 4.0, 10, .16, .07, plast, b=.02)
    k.tube([(-5.05, 5.73, 0), (5.05, 5.73, 0)], .12, mul(rf, .8), 8); brick(k, 2, 5.7, .8, .7, 1.5, .7, H(0x9a4b36)); k.box(2, 6.5, .8, .9, .1, .9, iron)
    for x in (-2.5, 2.4): window(k, e, x, 2, 3.5, 1.4, 1.25, 0, H(0x4f7f96), (2.2, 1.1, .35))
    k.box(0, 1.5, 3.53, 1.15, 2.2, .12, plast, jit=0); k.box(0, 1.45, 3.58, .92, 2, .1, grain(H(0x5b3a26), 1), jit=0); k.box(0, .3, 4.1, 1.6, .22, 1.1, stone); return save(k, 'nhouse'), em(e, 'nhouseE')
def car(name, c, wreck=False):  # ескі «Нива» тектес көлік
    k, e = Kit(23), Kit(24); gl = H(0x141d2c); ch = H(0xa9adb2); rb = H(0x17171a); R = k.r
    pt = lambda p, n, q: mul(mix(c, H(0x6a3a22), (.9 * sm(.05, .3, n3(q.x * 2.2 + 5, q.y * 2.2, q.z * 2.2) - (q.y - .9) * .25)) if wreck else .5 * sm(.62, .42, q.y)), 1 + .05 * n3(q.x * 5, q.y * 5, q.z * 5))
    # корпус: бүйірлік профильден қалыңдатылған, фаскалы
    prof = [(-1.95, .5), (-2.02, .75), (-1.98, 1.02), (-1.86, 1.1), (-1.6, 1.62), (-1.42, 1.72), (.35, 1.75), (.55, 1.68), (1.02, 1.17), (1.78, 1.08), (1.98, .98), (2.03, .74), (1.96, .5)]
    import bmesh as B
    bm = B.new(); hw = lambda y: .84 if y < 1.12 else lerp(.84, .66, (y - 1.12) / .63); A = [bm.verts.new((hw(y), y, z)) for z, y in prof]; D = [bm.verts.new((-hw(y), y, z)) for z, y in prof]; n = len(prof); bm.faces.new(A); bm.faces.new(D[::-1])
    for i in range(n): j = (i + 1) % n; bm.faces.new((A[j], A[i], D[i], D[j]))
    B.ops.recalc_face_normals(bm, faces=bm.faces[:]); B.ops.bevel(bm, geom=[x for x in bm.edges if x.calc_face_angle(0) > .3], offset=.055, segments=3, profile=.6, affect='EDGES'); k.add(bm, pt)
    for s in (-1, 1):  # терезе, есік жігі, дөңгелек арка
        for (z0, z1, t0, t1) in ((-1.45, -.62, -1.32, -.62), (-.5, .82, -.5, .4)): k.poly([(s * .835, 1.17, z0), (s * .835, 1.17, z1), (s * .7, 1.63, t1), (s * .7, 1.63, t0)], [(0, 1, 2, 3)], gl, thick=.012)
        k.box(s * .845, .85, -.56, .012, .62, .02, mul(c, .35), b=.002); k.box(s * .845, .85, .84, .012, .62, .02, mul(c, .35), b=.002); k.box(s * .86, 1.0, .62 - 1.0, .03, .035, .16, ch, b=.01); k.box(s * .86, .72, -.1, .03, .06, 2.0, mul(c, .6), b=.012); k.tube([(s * .8, 1.2, .8), (s * .95, 1.25, .84)], .015, rb, 5); k.box(s * 1.0, 1.28, .84, .16, .12, .06, c, b=.03)
        for z in (1.25, -1.25):
            if wreck and z > 0 and s > 0: k.push(s * 1.25, .1, z + .4, 0, 0, 1.45)
            else: k.push(s * .8, .38, z, 0, 0, 0)
            m = Kit(5); k.lathe([(.0, -.1)] , rb, 3) if False else None; P = [(.2, -.11), (.36, -.12), (.4, -.08), (.4, .08), (.36, .12), (.2, .11)]
            k.push(0, 0, 0, 0, 0, math.pi / 2); k.lathe(P, rb, 20); k.lathe([(0, .09 * -s), (.1, .1 * -s), (.12, .07 * -s), (.21, .09 * -s), (.23, .11 * -s)], ch if not wreck else H(0x6b5a4c), 16); [k.box(math.cos(i / 16 * TAU) * .4, 0, math.sin(i / 16 * TAU) * .4, .04, .2, .06, rb, b=.008, ry=-i / 16 * TAU, seg=1) for i in range(16)]; k.pop(); k.pop()
            V = []; F = []
            for i in range(11): a = -.25 + i / 10 * (math.pi + .5); V += [(s * .84, .4 + math.sin(a) * .47, z + math.cos(a) * .47), (s * .93, .4 + math.sin(a) * .49, z + math.cos(a) * .49)]
            for i in range(10): F.append((i * 2, i * 2 + 1, i * 2 + 3, i * 2 + 2))
            k.poly(V, F, mul(c, .8), smooth=True, thick=.025)
        k.cyl((s * .58, .86, 1.95), (s * .58, .86, 2.07), .155, .15, ch, 18); k.lathe([(0, .02), (.13, 0)], H(0xf2efe2), 16, 0, 0, 0) if False else k.cyl((s * .58, .86, 2.0), (s * .58, .86, 2.085), .125, .11, H(0xefece0), 18); k.box(s * .72, .84, -2.02, .16, .24, .06, H(0xa8231c), b=.02); k.box(s * .75, .62, 2.05, .16, .08, .05, H(0xd98a2b), b=.02)
    k.poly([(.72, 1.2, 1.0), (-.72, 1.2, 1.0), (-.6, 1.64, .6), (.6, 1.64, .6)], [(0, 1, 2, 3)], gl, thick=.015); k.poly([(-.7, 1.17, -1.86), (.7, 1.17, -1.86), (.6, 1.6, -1.64), (-.6, 1.6, -1.64)], [(0, 1, 2, 3)], gl, thick=.015)
    for i in range(7): k.box(0, .74 + i * .04, 2.035, .82, .018, .03, iron, b=.004, seg=1)
    k.box(0, .5, 2.08, 1.74, .15, .13, ch if not wreck else H(0x6b5a4c), b=.04); k.box(0, .5, -2.06, 1.74, .15, .13, ch, b=.04); k.box(0, .64, 2.14, .46, .11, .015, plast, b=.004); k.box(0, .7, -2.06, .46, .11, .02, plast, b=.004)
    if not wreck:  # жүк сөресі: жәшік пен бума
        for s in (-1, 1): k.tube([(s * .58, 1.84, -1.35), (s * .58, 1.84, .3)], .02, iron, 6)
        for z in (-1.3, -.8, -.3, .2): k.tube([(-.58, 1.84, z), (.58, 1.84, z)], .017, iron, 6); 
        k.box(-.18, 2.02, -.9, .7, .34, .6, grain(wd2, 0), b=.03); k.tube([(.38, 1.95, -1.1), (.38, 1.95, .1)], .11, H(0x5d6b45), 10)
    return save(k, name, aod=.7),
def cartB(k):
    a, c = wd1, wd2
    for i in range(6): k.box(-.72 + i * .29, .95, 0, .27, .08, 2.9, grain(c), b=.015, jit=.3)
    for z in (-1.1, 0, 1.1): k.box(0, .88, z, 1.75, .09, .12, a, b=.02)
    for s in (-1, 1):
        for i in range(2): k.box(s * (.9 + i * .05), 1.14 + i * .24, 0, .06, .2, 2.95, grain(a), b=.015, rz=-s * .2, jit=.2)
        for z in (-1.3, 0, 1.3): k.box(s * .97, 1.22, z, .07, .6, .09, c, b=.015, rz=-s * .2)
        for z in (-.95, .95):
            pts = [(s * 1.1, .58 + math.cos(i / 22 * TAU) * .53, z + math.sin(i / 22 * TAU) * .53) for i in range(23)]; k.tube(pts, .058, grain(a), 6, cap=False); k.tube([(x, .58 + (y - .58) * 1.1, z + (q - z) * 1.1) for x, y, q in pts], .03, iron, 5, cap=False)
            for i in range(8): t = i / 8 * TAU; k.tube([(s * 1.1, .58, z), (s * 1.1, .58 + math.cos(t) * .5, z + math.sin(t) * .5)], [.036, .024], c, 6)
            k.cyl((s * .95, .58, z), (s * 1.22, .58, z), .1, .085, a, 10, bev=.02); k.cyl((s * 1.21, .58, z), (s * 1.25, .58, z), .05, .04, iron, 8)
        k.tube([(s * .4, .85, 1.4), (s * .42, .78, 2.4), (s * .4, .95, 3.3)], [.055, .05, .04], grain(c), 8)
    k.box(0, 1.2, -1.45, 1.75, .45, .07, a, rx=-.1)
def straw(k, x, y, z, rx, ry, rz, n, l=.34):
    k.blob(x, y, z, rx, ry, rz, lambda p, nn, q: mul(hayc, .72 + .3 * n3(q.x * 14, q.y * 4, q.z * 14) + .22 * sm(-.5, 1, nn.y)), d=3, a=.14, f=2.6)
    for i in range(n):
        d = Vector((k.r.gauss(0, 1), abs(k.r.gauss(0, .8)) , k.r.gauss(0, 1))).normalized(); p = Vector((x + d.x * rx * .97, y + d.y * ry * .97, z + d.z * rz * .97)); t = d.cross(Vector((k.r.gauss(0, 1), k.r.gauss(0, 1), k.r.gauss(0, 1)))).normalized(); w = t.cross(d) * .02; e = p + t * l * k.r.uniform(.6, 1.3) + d * .16 - Vector((0, .1, 0)); b = mul(hayc, k.r.uniform(.9, 1.5)); k.poly([p - w, p + w, e], [(0, 1, 2)], b, smooth=True)
def well():
    k = Kit(33)
    for r in range(4):
        for i in range(10): a = i / 10 * TAU + r * .31; k.box(math.cos(a) * .84, .13 + r * .24, math.sin(a) * .84, .3, .24, .52, stone, b=.06, ry=-a, jit=.5, wob=.03, wf=4)
    k.lathe([(.68, 1.02), (1.03, 1.02), (1.05, 1.1), (.68, 1.1), (.68, .2), (0, .2)], grain(wd2, 0), 20)
    for s in (-1, 1): k.box(s * 1.08, 1.45, 0, .15, 2.7, .15, grain(wd1, 1), b=.03); k.box(s * .92, 2.4, 0, .08, .08, .5, wd1, rx=0); 
    k.cyl((-1.25, 1.75, 0), (1.25, 1.75, 0), .085, .085, grain(wd2, 0), 12); k.tube([(1.22, 1.75, 0), (1.3, 1.75, 0), (1.3, 1.45, .1), (1.5, 1.45, .1)], .022, iron, 6)
    for i in range(6): k.lathe([(.09, 0), (.115, .02), (.09, .04)], hx(0xb49a6a), 10, 0, 0, 0) if False else k.cyl((-.16 + i * .055, 1.75, 0), (-.11 + i * .055, 1.75, 0), .11, .11, hx(0xb49a6a), 10)
    k.tube([(.02, 1.66, .1), (.02, 1.2, .1)], .015, hx(0xb49a6a), 5); k.lathe([(0, .02), (.13, 0), (.17, .3), (.18, .3), (.15, .27), (.12, .04), (0, .05)], grain(wd2, 1), 12, .02, .9, .1); k.tube([(-.14, 1.18, .1), (.02, 1.34, .1), (.18, 1.18, .1)], .01, iron, 5)
    for s in (1, -1):
        k.push(0, 2.83, s * .52, 0 if s > 0 else math.pi, .62)
        for i in range(8): k.box(-1.3 + i * .37, 0, 0, .35, .05, 1.42, grain(wd1), b=.012, jit=.35, rz=k.r.uniform(-.02, .02))
        k.pop()
    k.tube([(-1.5, 3.25, 0), (1.5, 3.25, 0)], .06, wd3, 6); save(k, 'well', aod=.7)
def yurt():
    k, e = Kit(43), Kit(44); felt, red, gold = H(0xe6dcc6), H(0x9c2b27), H(0xd9a441)
    f = lambda p, n, q: mul(felt, .9 + .12 * n3(q.x * 1.6, q.y * 1.6, q.z * 1.6) - .22 * sm(.6, 0, q.y) + .06 * n3(q.x * 9, q.y * 9, q.z * 9)); prof = [(3.12, 0), (3.17, .1), (3.14, .9), (3.1, 1.7), (3.22, 1.76), (3.24, 1.84), (3.05, 2.0), (2.5, 2.42), (1.9, 2.78), (1.3, 3.06), (.85, 3.2), (.8, 3.26), (.62, 3.27)]
    k.lathe(prof, f, 40, wob=.05, wf=1.2)
    for i in range(12):  # киіз жапсардың қабаты
        a = i / 12 * TAU + .13; V = [(math.sin(a) * r * 1.012, h + .02, math.cos(a) * r * 1.012) for r, h in prof[6:11]]; k.tube(V, .028, hx(0xcbb48a), 5)
    for y in (.45, 1.05, 1.5): k.lathe([(3.17, y - .035), (3.2, y - .02), (3.2, y + .02), (3.17, y + .035)], hx(0x9b7a45), 40)
    # басқұр: қызыл жолақтағы қошқар мүйіз ою
    k.lathe([(3.16, 1.55), (3.215, 1.56), (3.215, 1.82), (3.16, 1.83)], red, 40)
    for i in range(18):
        a = i / 18 * TAU; k.push(math.sin(a) * 3.225, 1.69, math.cos(a) * 3.225, a); k.tube([(0, -.09, 0), (0, .02, 0), (.06, .08, 0), (.13, .06, 0), (.13, .0, 0), (.09, -.01, 0)], .014, gold, 5); k.tube([(0, .02, 0), (-.06, .08, 0), (-.13, .06, 0), (-.13, .0, 0), (-.09, -.01, 0)], .014, gold, 5); k.pop()
    for i in range(10): a = i / 10 * TAU + .3; k.tube([(math.sin(a) * 2.9, 2.1, math.cos(a) * 2.9), (math.sin(a) * 3.3, 1.8, math.cos(a) * 3.3), (math.sin(a) * 4.0, .02, math.cos(a) * 4.0)], .018, hx(0xb49a6a), 4); k.cyl((math.sin(a) * 4.05, -.1, math.cos(a) * 4.05), (math.sin(a) * 3.95, .28, math.cos(a) * 3.95), .035, .03, wd1, 5)
    k.lathe([(.86, 3.2), (.9, 3.27), (.84, 3.34), (.74, 3.34), (.7, 3.27)], red, 24); [k.tube([(math.cos(a) * .78, 3.32, math.sin(a) * .78), (0, 3.5, 0), (-math.cos(a) * .78, 3.32, -math.sin(a) * .78)], .02, wd3, 5) for a in (0, .25, 1.57, 1.82)]; e.cyl((0, 3.24, 0), (0, 3.27, 0), .7, .66, (3, 1.3, .35), 20)
    k.box(0, 1.02, 3.1, 1.36, 2.02, .22, H(0x7a2a1c), b=.05, jit=0); k.box(0, 2.07, 3.14, 1.56, .14, .34, H(0x7a2a1c), jit=0)
    for s in (-1, 1):
        k.box(s * .27, 1.0, 3.22, .5, 1.76, .07, grain(H(0xb87338), 1), b=.02, jit=0)
        for y in (.55, 1.42): k.box(s * .27, y, 3.27, .36, .66, .03, H(0x8a3020), b=.03, jit=0); k.push(s * .27, y, 3.29); k.tube([(0, -.18, 0), (0, .03, 0), (.08, .12, 0), (.13, .06, 0), (.08, .02, 0)], .014, gold, 5); k.tube([(0, .03, 0), (-.08, .12, 0), (-.13, .06, 0), (-.08, .02, 0)], .014, gold, 5); k.pop()
    e.box(0, 1.0, 3.26, .035, 1.7, .02, (4, 2, .6), b=.004)
    for s in (-1, 1): k.push(s * .95, 0, 3.02, s * .3); k.poly([(-.18, 1.95, .1), (.2, 1.95, .12), (.12, .9, .16), (.3, .1, .2), (-.2, .1, .14)], [(0, 1, 2, 4), (2, 3, 4)], felt, smooth=True, thick=.04); k.pop()
    # ошақ пен қазан
    for i in range(9): t = i / 9 * TAU; k.stone(4.6 + math.cos(t) * .58, .1, 3 + math.sin(t) * .58, .2, .16, .18, H(0x6c6c74), d=1, cuts=5)
    for a in (0, 2.1, 4.2): k.tube([(4.6 + math.cos(a) * .75, 0, 3 + math.sin(a) * .75), (4.6, 1.75, 3)], .035, wd1, 6)
    k.tube([(4.6, 1.7, 3), (4.6, 1.15, 3)], .012, iron, 5); k.lathe([(0, 0), (.16, .03), (.27, .13), (.3, .25), (.32, .27), (.27, .27), (.22, .14), (0, .08)], iron, 16, 4.6, .78, 3); k.tube([(4.33, 1.04, 3), (4.6, 1.22, 3), (4.87, 1.04, 3)], .012, iron, 5)
    # сандық, көрпе, күбі
    k.box(-3.4, .3, 2.4, .9, .55, .55, H(0x9c2b27), b=.05, ry=.9); k.box(-3.4, .62, 2.4, .92, .12, .57, gold, b=.04, ry=.9); [k.box(-3.4, .76 + i * .13, 2.4, .8, .12, .5, [H(0x2f6274), H(0xb5543a), H(0xd9a441)][i], b=.05, ry=.9) for i in range(3)]; k.lathe([(0, 0), (.24, 0), (.2, .5), (.17, .95), (.2, 1), (.15, 1), (0, .97)], grain(wd2, 1), 14, 2.2, 0, 3.25); k.cyl((2.2, .9, 3.25), (2.24, 1.45, 3.25), .025, .02, wd1, 6)
    save(k, 'yurt', aod=1.3); em(e, 'yurtE')
def hut():
    k, e = Kit(53), Kit(54); L, D = 7.5, 5.2; lg = lambda c: (lambda p, n, q: mul(c, 1 + .3 * n3(p.x * (1.2 if True else 9), p.y * 9, p.z * 9)))
    for s in (-1, 1):
        for i in range(9):
            c = mix(wd1, wd2, k.r.random()); r = .165; k.tube([(-L / 2 - .34, .25 + i * .3, s * D / 2), (0, .25 + i * .3 + k.r.uniform(-.02, .02), s * D / 2), (L / 2 + .34, .25 + i * .3, s * D / 2)], [r, r * 1.04, r * .96], grain(c, 0), 10, jit=.2); k.tube([(s * L / 2, .4 + i * .3, -D / 2 - .34), (s * L / 2, .4 + i * .3, 0), (s * L / 2, .4 + i * .3, D / 2 + .34)], [r, r * 1.03, r], grain(mix(wd1, wd2, k.r.random())), 10, jit=.2)
            for x in (-1, 1): k.cyl((x * (L / 2 + .335), .25 + i * .3, s * D / 2), (x * (L / 2 + .35), .25 + i * .3, s * D / 2), .125, .12, hx(0xb58a5a), 8)
        for r in range(6):  # тақтайша шатыр
            k.push(0, 3.58, s * 1.55, 0 if s > 0 else math.pi, .5); z = -2 + (r + .5) * 4.1 / 6
            for i in range(17): k.box(-4.4 + i * .55 + (.2 if r % 2 else 0), .06 + .02 * k.r.random(), z, .52, .05, .84, grain(mix(wd1, H(0x77695c), k.r.random())), b=.012, seg=1, jit=.35, rx=.05, rz=k.r.uniform(-.02, .02))
            k.pop()
        k.poly([(s * (L / 2 - .02), 2.95, D / 2), (s * (L / 2 - .02), 2.95, -D / 2), (s * (L / 2 - .02), 4.35, 0)], [(0, 1, 2) if s > 0 else (0, 2, 1)], wd3); [k.box(s * L / 2, 3.6 - abs(i) * .15, i * .42, .1, 1.35 - abs(i) * .26, .39, grain(wd2, 1), b=.02, jit=.3) for i in range(-4, 5)]
    k.tube([(-4.6, 4.62, 0), (4.6, 4.62, 0)], .13, wd3, 8)
    for i in range(3): k.box(1.15 + i * .36, 1.25, D / 2 + .16, .35, 2.1, .09, grain(H(0x5a3d27), 1), b=.015, jit=.2)
    for y in (.6, 1.9): k.box(1.5, y, D / 2 + .22, 1.05, .12, .05, wd3)
    k.tube([(1.9, 1.25, D / 2 + .22), (1.9, 1.25, D / 2 + .3), (1.9, 1.05, D / 2 + .3), (1.9, 1.05, D / 2 + .22)], .018, iron, 5)
    e.box(-1.6, 1.6, D / 2 + .16, 1.05, .85, .05, (2.8, 1.35, .4), b=.01); [k.box(-1.6 + s * .58, 1.6, D / 2 + .2, .13, 1.15, .12, wd3, b=.02) for s in (-1, 1)]; [k.box(-1.6, 1.6 + s * .5, D / 2 + .2, 1.4, .13, .16, wd3, b=.02) for s in (-1, 1)]; k.box(-1.6, 1.6, D / 2 + .21, .06, .9, .05, wd3); k.box(-1.6, 1.6, D / 2 + .21, 1.05, .06, .05, wd3)
    for i in range(9): k.box(-3.9 + i * .97, .12, D / 2 + 1.0, .94, .1, 1.95, grain(wd2), b=.02, jit=.3)
    for x in (-3.7, -.2, 3.7): k.tube([(x, 0, D / 2 + 1.8), (x, 2.62, D / 2 + 1.8)], [.12, .1], grain(wd1, 1), 9); 
    k.tube([(-4.3, 2.6, D / 2 + 1.8), (4.3, 2.6, D / 2 + 1.8)], .1, wd1, 8); k.push(0, 2.82, D / 2 + 1.05, 0, .2)
    for i in range(17): k.box(-4.3 + i * .54, 0, 0, .51, .05, 2.4, grain(mix(wd1, H(0x77695c), k.r.random())), b=.012, seg=1, jit=.3)
    k.pop(); brick(k, -2, 4.6, -.8, .8, 1.7, .8, H(0x7f6a62)); k.box(-2, 5.5, -.8, 1, .1, 1, iron)
    # отын жиыны, балта, фонарь
    for r in range(4):
        for i in range(8 - r): z = D / 2 + .35; k.cyl((2.75 + i * .2 + r * .1, .27 + r * .18, z), (2.75 + i * .2 + r * .1, .27 + r * .18, z + .55), .095, .095, wd1, 7, jit=.3); k.cyl((2.75 + i * .2 + r * .1, .27 + r * .18, z + .55), (2.75 + i * .2 + r * .1, .27 + r * .18, z + .56), .08, .08, hx(0xc49a68), 7, jit=.2)
    k.cyl((-3, .15, D / 2 + 2.7), (-3, .55, D / 2 + 2.7), .3, .27, wd2, 12); k.tube([(-3, .55, D / 2 + 2.7), (-2.8, 1.15, D / 2 + 2.7)], .025, hx(0xb58a5a), 6); k.box(-2.98, .62, D / 2 + 2.7, .05, .22, .16, hx(0x8f98a2), rz=-.3, b=.01)
    k.tube([(3.2, 2.55, D / 2 + 1.6), (3.2, 2.36, D / 2 + 1.6)], .01, iron, 4); k.lathe([(0, .16), (.1, .13), (.12, .1)], iron, 10, 3.2, 2.2, D / 2 + 1.6); k.lathe([(0, -.16), (.1, -.15), (.1, -.11), (0, -.11)], iron, 10, 3.2, 2.2, D / 2 + 1.6); e.blob(3.2, 2.2, D / 2 + 1.6, .08, .11, .08, (6, 3, .9), d=2, a=0)
    save(k, 'hut', aod=1.2); em(e, 'hutE')
def mill():
    k = Kit(63); h = 9
    for x, z in ((-1, -1), (1, -1), (1, 1), (-1, 1)): k.tube([(x * 1.75, -.2, z * 1.75), (x * .55, h, z * .55)], [.17, .11], grain(wd1, 1), 8); k.stone(x * 1.75, .05, z * 1.75, .4, .22, .4, stone, d=2)
    for i in range(6):
        t = (i + .5) / 6.4; r = lerp(1.7, .55, t); y = h * t; r2 = lerp(1.7, .55, min(1, t + 1 / 6.4)); y2 = h * (t + 1 / 6.4)
        for s in range(4):
            k.push(0, 0, 0, s * math.pi / 2); k.box(0, y, r, r * 2.15, .12, .1, grain(wd2, 0), b=.02, jit=.2)
            if i < 5: k.tube([(-r, y, r + .05), (r2, y2, r2 + .05)], .04, wd1, 6); k.tube([(r, y, r + .02), (-r2, y2, r2 + .02)], .04, wd1, 6)
            k.pop()
    for i in range(7): k.box(-1.15 + i * .385, h * .74, 0, .37, .08, 2.7, grain(wd2), b=.015, jit=.3)
    for s in range(4): k.push(0, h * .74, 0, s * math.pi / 2); k.box(0, .75, 1.32, 2.7, .07, .07, wd1); [k.box(x, .38, 1.32, .07, .8, .07, wd1) for x in (-1.3, 0, 1.3)]; k.pop()
    k.box(0, h + .12, 0, 1.5, .24, 1.5, wd1); k.box(0, h + .85, -.1, 1.0, 1.1, 1.5, grain(wd2, 1), b=.05); 
    for s in (1, -1): k.push(s * .36, h + 1.6, -.1, math.pi / 2 * s, .75); [k.box(-.75 + i * .3, 0, 0, .29, .05, .95, grain(wd1), b=.01, jit=.3) for i in range(6)]; k.pop()
    k.tube([(0, h + .9, -.8), (0, h + .95, -2.4)], [.07, .05], wd1, 6); k.box(0, h + 1.0, -2.5, .05, 1.1, 1.3, grain(H(0xa6432f), 1), b=.02); [k.box(-1.0 + 0, .4 + i * .42, 1.72 - i * .085, .5, .05, .06, wd2, b=.01) for i in range(15)]; save(k, 'mill', aod=1)
    f = Kit(64); f.cyl((0, 0, -.4), (0, 0, .45), .15, .1, iron, 12, bev=.03)
    for i in range(6):
        f.push(0, 0, .2, 0, 0, i * TAU / 6); f.box(0, 1.6, 0, .09, 3, .07, grain(wd1, 1), b=.015); 
        for j in range(3): f.box(.13 + j * .19, 1.95, .03 - j * .03, .175, 1.95, .03, grain(wd2, 1), b=.01, ry=.35, jit=.3)
        for y in (1.15, 2.7): f.box(.3, y, -.03, .66, .06, .05, wd1, b=.01, ry=.35)
        f.pop()
    save(f, 'millF', aod=.5, ground=False)
def mazar():
    k = Kit(73); cl = H(0xb98f62); br = lambda p, n, q: mul(cl, .92 + .16 * n3(q.x * 2, q.y * 2, q.z * 2) - (.3 if (q.y * 5.2) % 1 < .12 else 0) * (1 if abs(n.y) < .5 else 0) - .2 * sm(.7, 0, q.y)); Kbox = lambda *a, **o: k.box(*a, br, **o)
    k.box(0, .12, 0, 6, .5, 6, spk(mul(stone, .85), .4, 2), b=.08); k.box(0, 1.75, 0, 5, 3, 5, br, b=.08, cuts=9, wob=.04, wf=1.5); k.box(0, 3.3, 0, 5.24, .2, 5.24, mul(cl, .8), b=.05)
    for x in (-2.45, 2.45):
        for z in (-2.45, 2.45):
            k.lathe([(.52, 0), (.5, .4), (.42, .55), (.4, 3.6), (.5, 3.75), (.5, 3.95), (.4, 4.0), (.42, 4.2), (.36, 4.55), (.18, 4.85), (.05, 5.0), (.03, 5.3), (0, 5.32)], br, 14, x, 0, z)
    for i in range(12): a = i / 12 * TAU; k.push(0, 0, 0, a); k.box(0, 3.75, 1.86, .8, .7, .22, br, b=.04); k.box(0, 3.75, 1.96, .32, .46, .06, H(0x2a1a12), b=.1); k.pop()
    k.lathe([(1.9, 3.4), (1.92, 4.1), (2.06, 4.15), (2.06, 4.28), (1.92, 4.32), (1.96, 4.7), (1.86, 5.2), (1.58, 5.75), (1.12, 6.2), (.55, 6.52), (.12, 6.75), (.08, 6.8)], lambda p, n, q: mul(mix(cl, H(0x3f8a94), .75 if q.y > 4.32 else 0), 1 + .16 * n3(q.x * 2.5, q.y * 2.5, q.z * 2.5) - (.14 if (math.atan2(q.x, q.z) * 16 / TAU) % 1 < .1 else 0)), 48)
    k.lathe([(.06, 6.75), (.14, 6.86), (.05, 6.98), (.1, 7.08), (.03, 7.2), (.02, 7.5), (0, 7.5)], H(0xc9a24a), 10); k.tube([(-.1, 7.72, 0), (-.13, 7.58, 0), (-.05, 7.49, 0), (.05, 7.49, 0), (.13, 7.58, 0), (.1, 7.72, 0)], [.005, .022, .03, .03, .022, .005], H(0xc9a24a), 6)
    # пештақ
    k.box(0, 1.95, 2.55, 2.7, 3.7, .34, br, b=.06); k.box(0, 3.85, 2.55, 2.9, .2, .44, mul(cl, .8)); V = [(-.72, .3, 0), (-.72, 1.75, 0), (-.6, 2.25, 0), (-.32, 2.68, 0), (0, 2.95, 0), (.32, 2.68, 0), (.6, 2.25, 0), (.72, 1.75, 0), (.72, .3, 0)]; k.push(0, 0, 2.73); k.poly(V[::-1], [tuple(range(9))], H(0x140d0a)); k.tube(V, .06, H(0x3f8a94), 6); k.pop()
    for s in (-1, 1): [k.push(s * 1.08, .8 + i * .52, 2.74) or k.tube([(0, -.16, 0), (0, .03, 0), (.08, .12, 0), (.13, .05, 0)], .018, H(0x3f8a94), 5) or k.tube([(0, .03, 0), (-.08, .12, 0), (-.13, .05, 0)], .018, H(0x3f8a94), 5) or k.pop() for i in range(5)]
    save(k, 'mazar', aod=1.4)
def cave():  # жартас үңгір: аузы +z жаққа ашық, іші биік
    import bmesh as B
    k = Kit(83); rk = H(0x7c7a80); col = lambda p, n, q: mul(rk, .8 + .24 * n.y + .22 * n3(q.x * .5, q.y * 1.9 + n3(q.x * .4, 0, q.z * .4), q.z * .5) + .12 * n3(q.x * 3, q.y * 3, q.z * 3))
    bm = B.new(); B.ops.create_icosphere(bm, subdivisions=7, radius=1); R = k.r; cuts = [(Vector((R.gauss(0, 1), R.gauss(.25, .6), R.gauss(0, 1))).normalized(), .74 + R.random() * .2) for _ in range(26)]
    for v in bm.verts:
        d = v.co.normalized(); p = d.copy()
        for n, h in cuts:
            e = p.dot(n) - h
            if e > 0: p -= n * e * .9
        p *= 1 + .07 * n3(d.x * 3, d.y * 3, d.z * 3); p = Vector((p.x * 8.4, p.y * 7.4, p.z * 7.4 - 1.4))
        # іші: эллипсоид қуыс, аузы алға
        v.co = p
    # қуысты boolean-мен ойып аламыз
    me = bpy.data.meshes.new('t'); bm.to_mesh(me); bm.free(); a = bpy.data.objects.new('t', me); bpy.context.scene.collection.objects.link(a)
    b2 = B.new(); B.ops.create_icosphere(b2, subdivisions=5, radius=1)
    for v in b2.verts:
        d = v.co.normalized(); w = 1 + .1 * n3(d.x * 2.4 + 7, d.y * 2.4, d.z * 2.4) + .05 * n3(d.x * 6, d.y * 6, d.z * 6); z = d.z; v.co = Vector((d.x * 5.6 * w * (1 + .12 * max(0, z)), d.y * 4.5 * w * (1 + .1 * max(0, z)), z * 7.6 * w + 1.6 if z > 0 else z * 5.6 * w + 1.6 * (1 + z)))
        if v.co.y > 0: v.co.y = v.co.y * (1 - .1 * abs(d.x))
        else: v.co.y = max(v.co.y, -1.5)
    me2 = bpy.data.meshes.new('t2'); b2.to_mesh(me2); b2.free(); c = bpy.data.objects.new('t2', me2); bpy.context.scene.collection.objects.link(c)
    md = a.modifiers.new('b', 'BOOLEAN'); md.object = c; md.operation = 'DIFFERENCE'; md.solver = 'EXACT'; bake(a); bpy.data.objects.remove(c)
    md = a.modifiers.new('d', 'DECIMATE'); md.ratio = min(1, 7000 / max(1, len(a.data.polygons))); bake(a); bm = B.new(); bm.from_mesh(a.data); bpy.data.objects.remove(a)
    B.ops.delete(bm, geom=[v for v in bm.verts if v.co.y < -1.2], context='VERTS'); k.add(bm, col)
    for (x, z, r) in ((-6.9, 3.4, 1.5), (6.8, 3.9, 1.3), (7.8, 1, 1.5), (-8.2, .2, 1.6), (4.9, 6.2, .55), (-5.4, 5.9, .7), (-3.9, -3.2, .6), (3.6, -3.3, .5)): k.stone(x, r * .25, z, r, r * .85, r * .9, col, d=3, cuts=12)
    for i in range(16): a = i / 16 * TAU; k.stone(math.cos(a) * .72, .06, .6 + math.sin(a) * .72, .16, .14, .15, H(0x5c5a5e), d=1, cuts=5) if i % 2 == 0 else None
    # жартас сурет: еліктер мен қойшы
    for i, (x, y) in enumerate(((-1.6, 1.9), (-.3, 2.15), (1.1, 1.85))): pass
    k.tube([(-3.4, .1, -1.9), (-2.2, .14, -2.4)], .13, grain(wd1, 0), 8); k.tube([(2.4, .12, -2.2), (3.3, .1, -1.3)], .14, grain(wd1, 0), 8)
    o = save(k, 'cave', aod=4.5, ao=.85, angle=34)
def small():
    k = Kit(93)
    for i in range(11): t = i / 11 * TAU; k.stone(math.cos(t) * .66, .08, math.sin(t) * .66, .2, .17, .19, H(0x6c6c74), d=2, cuts=7)
    k.lathe([(0, .05), (.4, .04), (.58, 0)], H(0x1d1917), 14); [k.tube([(math.cos(t) * .5, .05, math.sin(t) * .5), (math.cos(t + 2.9) * .1, .5, math.sin(t + 2.9) * .1)], [.065, .045], lambda p, n, q: mix(H(0x1a1513), mul(wd1, 1 + .3 * n3(p.x * 9, p.y * 9, p.z * 9)), sm(.42, .1, q.y)), 7) for t in (i / 7 * TAU for i in range(7))]
    save(k, 'camp', aod=.5)  # жағылатын от
    for (x, z, r) in ((0, 1.7, 1.57), (1.7, -.6, .4)): k.tube([(x - math.sin(r) * .85, .24, z - math.cos(r) * .85), (x + math.sin(r) * .85, .24, z + math.cos(r) * .85)], [.23, .2], grain(wd2, 0), 11); 
    save(k, 'camp2', aod=.6)
    k = Kit(94)
    for i in range(9): a = i * 2.4; r = .035 * math.sqrt(i); k.tube([(-.26, math.sin(a) * r * 1.3, math.cos(a) * r * 1.3), (0, math.sin(a + .3) * r, math.cos(a + .3) * r), (.27, math.sin(a) * r * 1.3, math.cos(a) * r * 1.4)], [.022, .02, .016], grain(mix(wd1, wd2, k.r.random()), 0), 6, jit=.3)
    for x in (-.12, .12): k.lathe([(.12, 0), (.128, .012), (.12, .024)], hx(0xc9b27a), 12) if False else k.tube([(x, math.sin(i / 10 * TAU) * .115, math.cos(i / 10 * TAU) * .115) for i in range(11)], .009, hx(0xc9b27a), 5, cap=False)
    save(k, 'wood', ao=.6, aod=.1, ground=False)
    k = Kit(95); h = 0
    for i in range(8): r = .78 - i * .085; k.stone(k.r.uniform(-.07, .07), h + r * .26, k.r.uniform(-.07, .07), r, r * .34, r * .9, mix(H(0x6d6e78), H(0x9a9088), k.r.random()), d=3, cuts=10); h += r * .5
    k.tube([(0, h - .2, 0), (.08, h + 1.5, 0)], [.045, .03], wd1, 6)
    for i in range(6): V = [(.07, h + 1.35 - i * .16, .03), (.07, h + 1.22 - i * .16, .03), (.16, h + 1.05 - i * .16, .3), (.12, h + .86 - i * .16, .52), (.12, h + .99 - i * .16, .54), (.16, h + 1.2 - i * .16, .3)]; k.poly(V, [(0, 1, 2, 5), (5, 2, 3, 4)], [H(0xc23b30), H(0xe8e2d2), H(0x2f74b5)][i % 3], smooth=True, thick=.012)
    save(k, 'cairn', aod=.6)
    k = Kit(96); cartB(k); straw(k, 0, 1.35, 0, .82, .48, 1.3, 110); save(k, 'cart', aod=.8)
    k = Kit(97); straw(k, 0, .95, 0, 2.1, 1.8, 1.9, 320, .5); k.tube([(-.1, 0, .1), (0, 3.2, 0)], [.06, .04], wd1, 6); save(k, 'hay', aod=1); 
    k = Kit(98); k.push(0, .55, 0, 0, 0, math.pi / 2); k.lathe([(0, -.6), (.45, -.62), (.6, -.55), (.62, 0), (.6, .55), (.45, .62), (0, .6)], lambda p, n, q: mul(hayc, .8 + .3 * n3(p.x * 3, p.y * 16, p.z * 3) + (.18 * math.sin(math.hypot(p.x, p.z) * 60) if abs(n.x) > .7 else 0)), 22, wob=.03, wf=4); [k.lathe([(.625, y), (.635, y + .015), (.625, y + .03)], hx(0xd9c79a), 22) for y in (-.3, 0, .3)]; k.pop(); save(k, 'bale', aod=.6)
def pen():  # қоршаудың бір буыны (ұзындығы 1, z бойымен), бағана, қақпа, бастырма
    k = Kit(103); k.box(0, .74, 0, .2, 1.62, .2, grain(wd1, 1), b=.035, cuts=3, wob=.03, wf=3, taper=.9); k.lathe([(.115, 1.5), (.1, 1.58), (0, 1.62)], wd2, 7); save(k, 'post', aod=.4)
    k = Kit(104)
    for y in (.42, .85, 1.24): k.box(0, y + k.r.uniform(-.03, .03), 0, .075, .16, 1.09, grain(mix(wd1, wd2, k.r.random())), b=.02, cuts=4, wob=.035, wf=2.4, rx=k.r.uniform(-.03, .03), jit=.3)
    save(k, 'rail', aod=.4)
    k = Kit(105)
    for y in (.3, .62, .94, 1.26): k.box(2.05, y, 0, 4.1, .14, .06, grain(wd2, 0), b=.02, jit=.2)
    for x in (.1, 2.05, 4): k.box(x, .8, .05, .13, 1.25, .06, grain(wd1, 1), b=.02)
    k.box(1.08, .8, .055, 2.15, .12, .045, wd1, rz=.44, b=.015); k.box(3.03, .8, .055, 2.15, .12, .045, wd1, rz=-.44, b=.015); [k.box(.25, y, .1, .5, .05, .02, iron, b=.005) for y in (.4, 1.2)]; save(k, 'gate', aod=.4)
    k = Kit(106)
    for x in (-7.6, -2.6, 2.6, 7.6): k.tube([(x, -.1, 2), (x, 2.9, 2)], [.14, .12], grain(wd1, 1), 9); k.box(x, 1.2, -1.8, .22, 2.4, .22, wd1); k.box(x, 2.45, 1.7, .1, .8, .1, wd1, rx=.7)
    k.box(0, 2.88, 2, 15.8, .18, .18, grain(wd1, 0)); [k.box(-7.6 + i * .4, 1.25, -1.9, .385, 2.4 + k.r.uniform(-.06, .06), .06, grain(mix(wd1, wd2, k.r.random()), 1), b=.015, jit=.3, rz=k.r.uniform(-.015, .015)) for i in range(39)]
    k.push(0, 2.85, .1, 0, .13); roofT(k, 16.4, 4.9, H(0x646a74), 6, .5); k.pop()
    for s in (-1, 1): k.box(0, .42, -1 + s * .32, 11, .3, .06, grain(wd2, 0), b=.02, rx=-s * .35); 
    [k.box(x, .22, -1, .1, .5, .7, wd1) for x in (-5.4, -2.7, 0, 2.7, 5.4)]; [straw(k, -4 + i * 2, .58, -1, 1.05, .2, .27, 26, .22) for i in range(5)]; save(k, 'shed', aod=1.2)
    k = Kit(107); k.box(0, .52, 0, .07, 1.05, .045, H(0x9fb4bc), b=.012, seg=1); k.poly([(-.035, 1.045, -.022), (.035, 1.045, -.022), (.035, 1.045, .022), (-.035, 1.045, .022), (0, 1.12, -.022), (0, 1.12, .022)], [(0, 1, 4), (3, 5, 2), (0, 4, 5, 3), (1, 2, 5, 4)], H(0x9fb4bc)); save(k, 'pick', ao=.3, aod=.3)
    k = Kit(108); k.tube([(0, -.5, 0), (0, 3.8, 0), (0, 7.7, 0)], [.17, .14, .1], grain(hx(0x5b4636), 1), 9); k.box(0, 7.1, 0, 2, .13, .12, wd1); [k.tube([(s * .8, 7.05, .08), (0, 6.4, .1)], .025, iron, 5) for s in (-1, 1)]; [k.lathe([(.03, 0), (.055, .04), (.04, .08), (.055, .12), (.03, .17), (0, .18)], hx(0xcfd6d8), 8, x, 7.16, 0) for x in (-.8, 0, .8)]; k.box(.17, 5.2, 0, .1, .42, .3, hx(0x8a929a), b=.02); save(k, 'pole', aod=.5)
if __name__ == '__main__':
    todo = sys.argv[1].split(',') if len(sys.argv) > 1 else []
    al = dict(house=house, nhouse=nhouse, car=lambda: car('car', H(0x5d7c62)), wreck=lambda: car('wreck', H(0x8a4a30), True), well=well, yurt=yurt, hut=hut, mill=mill, mazar=mazar, cave=cave, small=small, pen=pen)
    for n in (todo or al): al[n]()
