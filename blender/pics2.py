exec(open('/home/user/bl/pics.py').read())
R = random.Random(5)
def flock(h, P, posef=False, ry=0):
    for i, (x, z) in enumerate(P): A('sheep', x, z, ry + R.uniform(-.5, .5), R.uniform(.92, 1.12), h, [(1, 1, 1), (1, 1, 1), (.95, .85, .68), (.62, .42, .3)][i % 4])
def mats(fc, near, far, mx=.95, nz=0, E=9): return {'*': fog('f', fc, near, far, mx), 'land': fog('g', fc, near, far, mx, nz or 1.3), 'E': glow('e', (1, .55, .2), E)}
def winter(m):
    for n in ('hut', 'mill'): m[n] = snowy(fog('s' + n, (.23, .2, .42), 26, 210, .96), *(.45, .85))
    m['spruce'] = snowy(fog('ssp', (.23, .2, .42), 26, 210, .96), .5, .85, ab=1)
    return m
def dala():
    palset(0x6b4a35, 0x5c9468, (0x4a7d3a, 0x5f9440, 0x7cab4a), (0x4d6e37, 0x66853f, 0x3f5e33), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0x7d7a84, 0xd5e0f2)
    h = lambda x, z: .5 * fbm(x, z, .03) * 3 + sm(-55, -190, z) * (32 + 46 * abs(fbm(x, 3, .013, 5))) + 1.6 * sm(6, 30, abs(x + 9)) * fbm(x, z, .06)
    def col(x, z, y, n): s = sm(.7, .93, n.y + fbm(x, z, .3) * .08); return mix((.17, .17, .27), (.78, .84, 1), s)
    land(h, col); sky((.012, .018, .09), (.05, .06, .24), (.42, .24, .42), 1.05, 1.2); ball((62, 74, -190), 9, glow('m', (1, .94, .8), 5)); sun((.35, .55, -.55), (.62, .72, 1), 2.6)
    A('hut', -6, -16, .5, 1, h); A('hutE', -6, -16, .5, 1, h); light((-5, h(-5, -12) + 1.6, -11.4), (1, .5, .16), 420); A('mill', 15, -30, -.4, 1.15, h); scatter(h, ['spruce'], 26, (-60, 60, -75, -26), R, (.8, 1.6), lambda x, z: abs(x + 2) < 12 and z > -50); A('spruce', -15, -9, 1, 1.35, h); A('spruce', 12, -12, 2, 1.1, h); A('spruce', 16, -7, 3, .8, h); A('rockA', 7.5, -4, 1, 1.1, h); A('cairn', 5.4, -7.5, 0, 1.1, h)
    flock(h, [(-3.2, -3), (-1.6, -4.2), (-.2, -2.6), (1.4, -4), (.3, -5.6), (-2.4, -6), (2.8, -5.4), (-4.6, -5)], ry=2.6); posed('ride', 1.5, .6, 2.9, h(1.5, .6)); A('dog', -4.6, -.4, 2.4, .95, h)
    grass(h, 420, (-14, 14, -14, 5), ((.55, .36, .12), (.75, .56, .25)), R, .5, lambda x, z: n3(x * .3, z * .3, 1) < .08); flakes(420, (-12, 12, 0, 9, -14, 6), R, .022); shoot('map_dala', (.6, 2.1, 9.2), (-.2, 2.7, -8), 30, winter(mats((.23, .2, .42), 26, 210, .96)), exp=.35)
def jailau():
    palset(0x6b4a35, 0x5c9468, (0x4a7d3a, 0x5f9440, 0x7cab4a), (0x4d6e37, 0x66853f, 0x3f5e33), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0x7d7a84)
    h = lambda x, z: 1.6 * fbm(x, z, .035) + sm(8, 40, abs(x - 4)) * 5 + sm(-45, -170, z) * (30 + 62 * abs(fbm(x, 9, .014, 5))) - 1.5 * sm(5, 1.5, abs(x - 5 - 4 * math.sin(z * .07)))
    def col(x, z, y, n): r = sm(.86, .66, n.y); g = mix((.075, .2, .05), (.2, .36, .08), .5 + fbm(x, z, .16)); c = mix(g, (.23, .22, .24), r); return mix(c, (.8, .86, 1), sm(44, 58, y + 5 * fbm(x, z, .06)) * sm(.45, .75, n.y))
    land(h, col); sky((.02, .05, .17), (.1, .19, .4), (.62, .5, .48), 1.0, .5); ball((-70, 78, -200), 8.5, glow('m', (1, .95, .82), 5)); sun((-.45, .6, -.35), (.7, .82, 1), 3)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(5, 60, -1.0)); w = bpy.context.object; w.scale = (26, 200, 1); m = bpy.data.materials.new('wa'); m.use_nodes = True; b = [n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED'][0]; b.inputs['Base Color'].default_value = (.03, .1, .16, 1); b.inputs['Roughness'].default_value = .09; w.data.materials.append(m)
    A('yurt', -8, -13, .4, 1, h); A('yurtE', -8, -13, .4, 1, h); light((-6.4, h(-6, -9) + 1.4, -8.6), (1, .5, .17), 380); A('yurt', -17, -22, .9, .95, h); A('yurtE', -17, -22, .9, .95, h)
    scatter(h, ['spruce'], 70, (-60, 60, -95, -16), R, (.8, 1.7), lambda x, z: abs(x - 5 - 4 * math.sin(z * .07)) < 6 or -24 < x < 0 and z > -30); A('spruce', 13, -5, 1, 1.5, h); A('spruce', -15.5, -4, 2, 1.45, h); A('rockB', 8.3, -1.5, 0, .9, h); A('rockA', 1.2, -9, 2, .8, h); A('bush', -9.5, -3, 0, 1, h)
    flock(h, [(-4.8, -2.6), (-3.2, -3.8), (-1.9, -2.2), (-.6, -4), (-2.6, -5.6), (-5.2, -5.4)], ry=1.2); A('horse', -.2, -.8, -.9, 1, h); A('dog', -6.6, -.6, 1.4, .95, h)
    grass(h, 2600, (-14, 12, -14, 5), ((.1, .24, .05), (.32, .42, .1)), R, .34, lambda x, z: abs(x - 5 - 4 * math.sin(z * .07)) < 3.6); shoot('map_jailau', (-1.4, 2.3, 8.6), (-1.6, 2.8, -8), 29, mats((.3, .33, .46), 28, 220, .95), exp=.5)
def shatqal():
    palset(0x6b4a35, 0x5f7a3c, (0xd98a2b, 0xc4602a, 0xe3ad3f), (0xb0702f, 0x9b5a32, 0xc4913f), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0xa8603c)
    q = lambda v, s: math.floor(v / s) * s + s * sm(.72, 1, (v / s) % 1)
    def h(x, z): c = abs(x - 6 * math.sin(z * .045)) - 9 + 5 * fbm(x, z, .05); return q(max(0, c) * 1.55, 5.5) * min(1, c / 6 if c > 0 else 0) + .5 * fbm(x, z, .08) + sm(-90, -200, z) * 34 * abs(fbm(x, 2, .02))
    def col(x, z, y, n): r = sm(.9, .6, n.y); b = .5 + .5 * math.sin(y * 2.3 + 2 * fbm(x, z, .05)); return mix(mix((.5, .27, .12), (.62, .38, .18), .5 + fbm(x, z, .2)), mix((.42, .1, .035), (.72, .28, .1), b), r)
    land(h, col, N=380); sky((.06, .05, .2), (.4, .19, .3), (1, .46, .2), 1.05); ball((3, 52, -210), 12, glow('m', (1, .62, .3), 6)); sun((.12, .75, -.6), (1, .62, .36), 4.8); sun((-.3, .7, .7), (.75, .55, .8), 1.5)
    scatter(h, ['bare', 'bush', 'rockA', 'rockB'], 26, (-9, 12, -60, -4), R, (.5, 1), lambda x, z: abs(x - 6 * math.sin(z * .045)) < 5.5 or h(x, z) > 1.5); A('cairn', 4.2, -3.2, 0, 1.25, h); A('rockB', 8.4, 0, 1, 1.5, h); A('bare', -8.6, -3, 1, 1.1, h)
    flock(h, [(-1.8, -6), (-.2, -7.4), (1, -5.6), (-3, -8), (-1.2, -9.4), (.8, -9.6), (-2.4, -4.6), (2.2, -7.8)], ry=3); posed('ride', .4, -.6, 3.05, h(.4, -.6)); A('dog', -3.4, -1.6, 2.9, .95, h)
    grass(h, 380, (-9, 10, -18, 5), ((.6, .32, .08), (.8, .52, .2)), R, .42, lambda x, z: n3(x * .3, z * .3, 1) < .06); shoot('map_shatqal', (-1.2, 2.3, 8.2), (.2, 3.6, -10), 27, mats((.75, .33, .2), 45, 280, .88), exp=.55)
def tree(x, z, s, h, t): A('leafA' if t[1] < .6 else 'leafB', x, z, s * 9 + x, s, h)
def kol():
    palset(0xd9d3c8, 0x5c8a55, (0xd9962a, 0xe8b93f, 0xc9742a), (0xb5682c, 0xc98f35, 0x7f8a3c), (0x9d8a4a, 0xb89a55, 0x9d9a4c), 0x8a8078)
    h = lambda x, z: .9 * fbm(x, z, .05) - 3.2 * sm(-7, -13, z) + sm(-78, -100, z) * 7 + sm(-95, -190, z) * (22 + 48 * abs(fbm(x, 5, .013, 5))) + .35
    def col(x, z, y, n): return mix(mix((.42, .24, .05), (.62, .4, .1), .5 + fbm(x, z, .18)), (.32, .24, .2), sm(.88, .66, n.y))
    land(h, col); sky((.05, .07, .22), (.34, .23, .4), (1, .56, .3), 1.05, .2); ball((6, 33, -230), 12, glow('m', (1, .72, .4), 6)); sun((-.3, .42, -.6), (1, .7, .42), 4.6)
    bpy.ops.mesh.primitive_plane_add(size=1, location=(0, 60, -.95)); w = bpy.context.object; w.scale = (400, 104, 1); m = bpy.data.materials.new('wa'); m.use_nodes = True; nt = m.node_tree; b = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]; b.inputs['Base Color'].default_value = (.02, .05, .1, 1); b.inputs['Roughness'].default_value = .05; t = nt.nodes.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = 1.4; bp = nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .09; g = nt.nodes.new('ShaderNodeNewGeometry'); nt.links.new(g.outputs['Position'], t.inputs['Vector']); nt.links.new(t.outputs[0], bp.inputs['Height']); nt.links.new(bp.outputs[0], b.inputs['Normal']); w.data.materials.append(m)
    Y = [(1, .62, .1), (1, .45, .08), (.95, .75, .18)]
    for i, (x, z, s) in enumerate([(-7.6, -5, .95), (-11, -7, 1), (8, -6.4, .95), (11.4, -3, 1), (-13, -1, 1.05)]): tree(x, z, s, h, Y[i % 3])
    for i in range(46): x = -75 + i * 3.3 + R.uniform(-1.5, 1.5); z = R.uniform(-106, -98); tree(x, z, R.uniform(1.2, 1.9), h, Y[i % 3]) if i % 3 else A('spruce', x, z, 0, R.uniform(1.4, 2), h)
    for i in range(16): A('reed', R.uniform(-13, 13), R.uniform(-9.8, -8.4), R.random() * 6, R.uniform(.8, 1.2), h)
    flock(h, [(-3.6, -4.2), (-2, -5.2), (-.4, -4.4), (1.2, -5.6), (-1.2, -2.8), (2.6, -4.4)], ry=1.8); A('horse', 4.4, -2.4, -1.1, 1, h); posed('walk', 2.4, -.6, 2.8, h(2.4, -.6)); A('dog', .4, -1, 2.6, .95, h)
    grass(h, 1500, (-14, 14, -8, 5), ((.5, .28, .05), (.75, .5, .14)), R, .4); shoot('map_kol', (-.6, 2.2, 8.4), (.1, 2.6, -8), 28, mats((.62, .33, .36), 80, 420, .8), exp=.3)
def qum():
    palset(0x8a7058, 0x7f8a4e, (0x7f8a4e, 0x97995a, 0x6d7a45), (0x8f8f55, 0xa89a5c, 0x7a7d48), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0xb08058)
    def h(x, z): u = x * .8 + z * .55 + 9 * fbm(x, z, .016); p = (u / 26) % 1; k = p / .72 if p < .72 else (1 - p) / .28; return 6.2 * k ** 1.5 * (.55 + .6 * abs(fbm(x + 40, z, .02))) * sm(1, 24, math.hypot(x, z - 1)) + .25 * fbm(x, z, .1) + sm(-90, -210, z) * 24 * abs(fbm(x, 4, .016)) + .035 * math.sin(u * 7 + 3 * fbm(x, z, .15))
    col = lambda x, z, y, n: mix(mix((.74, .43, .17), (.9, .6, .28), .5 + fbm(x, z, .1)), (.6, .3, .12), sm(.95, .75, n.y))
    land(h, col, N=380); sky((.05, .06, .24), (.36, .22, .42), (1, .55, .32), 1.05, .4); ball((44, 40, -210), 10, glow('m', (1, .8, .55), 5)); sun((.55, .34, -.5), (1, .66, .38), 4.4); sun((-.5, .6, .5), (.42, .42, 1), .6)
    scatter(h, ['sax', 'sax', 'bush'], 24, (-30, 30, -52, -5), R, (.8, 1.4), lambda x, z: abs(x) < 5 and z > -16); A('sax', -7, -2.5, 1, 1.4, h); A('sax', 9, -4, 2, 1.5, h); A('yurt', 11, -21, -.5, 1, h); A('yurtE', 11, -21, -.5, 1, h); light((9.4, h(9.4, -17) + 1.5, -17), (1, .5, .17), 300); A('well', 4.4, -11, 0, 1, h)
    flock(h, [(-2.8, -5), (-1.4, -6.4), (.2, -5.2), (-3.8, -7), (-.6, -8), (1.6, -7)], ry=2.5); posed('ride', 1.6, -1, 2.75, h(1.6, -1)); A('dog', -2.6, -1.2, 2.6, .95, h)
    grass(h, 170, (-12, 12, -16, 4), ((.55, .42, .14), (.7, .55, .25)), R, .4, lambda x, z: n3(x * .3, z * .3, 1) < .1); shoot('map_qum', (-1, 2.2, 8.4), (.4, 2.9, -9), 28, mats((.75, .42, .36), 40, 240, .92), exp=.2)
def base(top=(.01, .016, .08), mid=(.035, .05, .19), hor=(.16, .16, .36), k=1.1, sc=((.09, .16, .06), (.2, .27, .1)), mk=1.9):
    h = lambda x, z: 1.1 * fbm(x, z, .045) + sm(-45, -170, z) * (26 + 44 * abs(fbm(x, 6, .014, 5))); land(h, lambda x, z, y, n: mix(mix(*sc, .5 + fbm(x, z, .16)), (.2, .19, .24), sm(.88, .68, n.y))); sky(top, mid, hor, k, 1.3); ball((40, 66, -200), 9, glow('m', (1, .95, .84), 6)); sun((.3, .6, -.5), (.56, .7, 1), mk); return h
def road():
    palset(0x6b4a35, 0x5c9468, (0x4a7d3a, 0x5f9440, 0x7cab4a), (0x4d6e37, 0x66853f, 0x3f5e33), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0x7d7a84)
    h = base(hor=(.42, .27, .42)); scatter(h, ['spruce'], 34, (-60, 60, -80, -26), R, (.8, 1.5)); A('house', 13, -27, -.35, 1, h); A('houseE', 13, -27, -.35, 1, h); light((10, h(10, -21) + 2, -20.5), (1, .5, .17), 900)
    flock(h, [(-.5, -5), (1, -6.4), (2.4, -5), (.2, -8), (3.4, -7.6), (1.8, -9.4), (-1.6, -7), (4, -5.6)], ry=2.7); posed('walk', -1.6, -.2, 2.75, h(-1.6, -.2)); posed('dogw', 2.4, -1.6, 2.6, h(2.4, -1.6)); d = (.45, -.12, -1); cone((-1.6, h(-1.6, 0) + 1.35, -.6), d, 9, 2.3, (1, .85, .5), .16); L = light((-1.3, 1.6, -1.4), (1, .85, .55), 160)
    grass(h, 2200, (-10, 10, -12, 5), ((.14, .22, .06), (.34, .38, .13)), R, .35); shoot('mode_road', (-3.6, 2.2, 5.6), (1.4, 1.6, -8), 32, mats((.13, .13, .3), 24, 170, .96), exp=.7)
def duo():
    palset(0x6b4a35, 0x5c9468, (0x4a7d3a, 0x5f9440, 0x7cab4a), (0x4d6e37, 0x66853f, 0x3f5e33), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0x7d7a84)
    h = base(hor=(.75, .42, .38), mid=(.16, .13, .34), mk=2.2); scatter(h, ['spruce', 'spruce', 'rockA'], 30, (-60, 60, -80, -24), R, (.8, 1.5)); posed('walk2', -1.7, 0, 2.95, h(-1.7, 0)); posed('walk', 1.75, -.4, 3.3, h(1.75, -.4)); flock(h, [(-1.4, -4.6), (.2, -5.4), (1.7, -4.4), (-.4, -7.2), (2.6, -6.6), (-2.6, -6.6), (1, -8.6), (3.8, -8), (-1.6, -9)], ry=3.1); posed('dogw', .2, -1.2, 3.1, h(.2, -1.2)); sun((-.6, .3, -.5), (1, .55, .32), 2.4)
    grass(h, 2200, (-10, 10, -12, 5), ((.18, .24, .06), (.42, .4, .14)), R, .35); shoot('mode_duo', (0, 1.9, 6.4), (.1, 1.35, -5), 33, mats((.42, .28, .38), 24, 180, .95), exp=.45)
def wolf(n, x, z, ry, h, t, s=1.1, ek=14):
    o = posed(n, x, z, ry, h(x, z), s); C = o.data.color_attributes['Col'].data; [setattr(c, 'color', (c.color[0] * t[0], c.color[1] * t[1], c.color[2] * t[2], 1)) for c in C]
    V = np.array([v.co[:] for v in o.data.vertices]); F = -V[:, 1]; f = F.max(); hd = V[F > f - .32]; cy, cx = np.percentile(hd[:, 2], 72), np.median(hd[:, 0]); e = bpy.data.materials.get('wey') or glow('wey', (1, .72, .18), ek)
    for q in (1, -1): b = ball((0, 0, 0), .026, e); b.parent = o; b.location = (cx + q * .062, -(f - .235), cy)
    return o
def flame(x, y, z, k=1):
    for i, (dx, dz, H, w) in enumerate([(0, 0, 1.25, .3), (.2, .06, .85, .22), (-.2, .02, .95, .23), (.06, .2, .7, .2), (-.08, -.18, .8, .2), (.3, -.05, .5, .14), (-.3, .1, .55, .15)]):
        c, st = [((1, .13, .008), 1.1), ((1, .26, .015), 1.3), ((1, .42, .03), 1.7)][i % 3]; b = ball((x + dx * k, y + H * .42 * k, z + dz * k), 1, bpy.data.materials.get('fl%d' % (i % 3)) or glow('fl%d' % (i % 3), c, st)); b.scale = (w * k, w * k, H * .5 * k)
        for v in b.data.vertices: q = (v.co.z + 1) / 2; r = max(.02, (1 - q) ** .8 * min(1, q * 3.2 + .35)) * 1.25; v.co.x = v.co.x / max(.05, math.sqrt(max(0, 1 - v.co.z ** 2))) * r * .8 + .35 * q * q * math.sin(i * 2.1); v.co.y = v.co.y / max(.05, math.sqrt(max(0, 1 - v.co.z ** 2))) * r * .8
def eyes(o, k=1):  # көздер: басының екі жағы
    return
def war():
    palset(0x6b4a35, 0x5c9468, (0x4a7d3a, 0x5f9440, 0x7cab4a), (0x4d6e37, 0x66853f, 0x3f5e33), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0x7d7a84)
    h = base(sc=((.05, .08, .04), (.12, .14, .06)), mk=2.2); scatter(h, ['spruce', 'bare', 'rockB'], 30, (-50, 50, -70, -20), R, (.8, 1.5)); K = (.3, .3, .36); G = (1, 1, 1)
    posed('rifle', -1.15, .5, 2.75, h(-1.15, .5)); posed('bow', 1.35, .7, 3.35, h(1.35, .7))
    for n, x, z, ry, t in (('wolfrun', .1, -3.6, .05, K), ('wolfrun', -2.3, -5.6, .3, G), ('wolfrun', 2.6, -5.2, -.35, K), ('wolfstalk', -4.4, -8.4, .45, K), ('wolfstalk', .9, -7.6, -.1, G), ('wolfstalk', 4.8, -8.6, -.5, K)): wolf(n, x, z, ry, h, t)
    A('camp2', -2.9, -1.9, 0, .8, h); light((-2.9, h(-2.9, -1.9) + 1.5, -1.9), (1, .42, .12), 420); light((0, 3, 3.5), (.6, .75, 1), 140, 2)
    flame(-2.9, h(-2.9, -1.9) + .12, -1.9, .95)
    grass(h, 1500, (-10, 10, -13, 5), ((.2, .2, .08), (.4, .36, .17)), R, .38); shoot('mode_war', (.2, 2.15, 6.2), (0, 1.0, -5), 31, mats((.06, .07, .2), 14, 130, .95), exp=.6)
def guard():
    palset(0x6b4a35, 0x5c9468, (0x4a7d3a, 0x5f9440, 0x7cab4a), (0x4d6e37, 0x66853f, 0x3f5e33), (0x7d8a4a, 0xa89a55, 0x8d9a4c), 0x7d7a84)
    h0 = lambda x, z: 1.1 * fbm(x, z, .045); h = lambda x, z: h0(x, z) + 9 * sm(-3, 4, z + .6 * fbm(x, z, .2)) + sm(-65, -180, z) * (26 + 44 * abs(fbm(x, 6, .014, 5))); land(h, lambda x, z, y, n: mix(mix((.1, .16, .07), (.2, .26, .11), .5 + fbm(x, z, .16)), (.24, .22, .27), sm(.9, .7, n.y)), N=380); sky((.01, .016, .08), (.035, .05, .19), (.2, .18, .4), 1.1, 1.3); ball((44, 60, -200), 9, glow('m', (1, .95, .84), 6)); sun((.4, .55, -.45), (.56, .7, 1), 2.4)
    y = h(-1.5, 4.2); posed('sniper', -1.4, 4.4, 2.95, y); A('rockA', -5.2, 3.4, 1, .75, h); A('rockB', 1.5, 4.2, 2, .6, h); light((-3.6, y + 2.6, 7.6), (1, .74, .5), 90, .8)
    c = (5, -26); flock(h, [(c[0] + math.cos(i * 2.4) * (2.4 + i % 3), c[1] + math.sin(i * 2.4) * (2.4 + i % 3)) for i in range(12)]); A('camp2', *c, 0, 1, h); light((c[0], h(*c) + 1.6, c[1]), (1, .5, .16), 2600); A('yurt', 12, -33, -.6, 1, h); A('yurtE', 12, -33, -.6, 1, h); scatter(h, ['spruce'], 40, (-60, 60, -95, -38), R, (.8, 1.5)); e = glow('ey', (1, .75, .2), 30)
    for i in range(6): x, z = -9.5 + i * 1.6 + R.uniform(-.4, .4), -30 - R.random() * 3; wolf('wolfstalk', x, z, 1.4, h, (.3, .3, .36), 1.1, 40)
    grass(h, 900, (-6, 6, 1.5, 8), ((.14, .22, .07), (.36, .38, .15)), R, .38); shoot('mode_guard', (-3.2, y + 2.3, 8.8), (2.2, y - 2.6, -16), 30, mats((.12, .12, .28), 34, 190, .95), exp=.75)
def gun(n, objs, cam, at, lens):
    clear(); land(lambda x, z: -.6, lambda x, z, y, n: (.09, .05, .03), 40, 60); g = fog('wd', (.02, .02, .06), 6, 30, .9, 0, .6); sky((.02, .025, .09), (.05, .06, .18), (.2, .16, .3), .55); r = Kit(9); [r.box(0, -.03 - i % 2 * .004, -1.2 + i * .24, 4, .05, .232, lambda p, nn, q: mix((.1, .045, .018), (.3, .15, .06), .5 + .5 * math.sin(p.x * 5 + 7 * n3(p.x * 2, q.y * 11, q.z * 8))), b=.008, jit=.4) for i in range(12)]; r.obj('tbl', ao=0); A('w_' + n, *objs)
    light((-1.4, 1.5, .9), (1, .66, .36), 95, .3); light((1.3, 1.1, -1.2), (.45, .6, 1), 60, .5); light((.2, 1.8, .4), (1, .9, .8), 40, .7); shoot('gun_' + n, cam, at, lens, {'*': fog('w', (0, 0, 0), 90, 99, 0, 0, .42), 'land': fog('w2', (0, 0, 0), 90, 99, 0, 0, .9)}, sp=96, exp=.6, dof=at)
def lay(n, x, y, z, ry, tilt):  # үстелге жатқызу
    o = [o for o in bpy.data.objects if o.name.startswith(n)][-1]; o.rotation_mode = 'XYZ'; o.location = (x, -z, y); o.rotation_euler = tilt; return o
def guns():
    global shoot; S = shoot
    for n in ('rifle', 'sniper', 'bow'):
        def shoot(name, *a, **k):
            if n == 'bow': o = lay('w_bow', -.05, .035, .02, 0, (math.pi / 2, 0, 1.28)); V = [v.co for v in o.data.vertices]; p1, p2 = max(V, key=lambda v: v.z), min(V, key=lambda v: v.z); D = p1 - p2; bpy.ops.mesh.primitive_cylinder_add(radius=.0035, depth=D.length); s = bpy.context.object; s.data.materials.append(glow('str', (.85, .78, .6), .35)); s.parent = o; s.location = (p1 + p2) / 2; s.rotation_euler = D.to_track_quat('Z', 'Y').to_euler(); A('w_quiver', .5, .1); lay('w_quiver', .44, .09, .12, 0, (math.pi / 2 - .06, 0, .5)); [(A('w_arrow', 0, 0), lay('w_arrow', -.32 + i * .06, .03, .42 + i * .07, 0, (0, 0, 1.75 + i * .14))) for i in range(3)]
            else: lay('w_' + n, -.24 if n == 'rifle' else -.3, .055, .16, 0, (0, math.pi / 2 - .12, 1.75))
            S(name, *a, **k)
        gun(n, (0, 0), (-.05, .95, 1.25), (.02, .02, .06), 35)
clear(); globals()[sys.argv[1]]()
