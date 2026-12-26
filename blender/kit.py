# Blender-де (bpy) модель құрастыру жинағы. Ойын координаты: x оңға, y жоғары, z алға. Blender: (x, -z, y)
import bpy, bmesh, math, random, struct, base64, json, os
from mathutils import Vector, Matrix, Euler, noise, bvhtree
TAU = math.tau
def hx(c):
    r = [((c >> s) & 255) / 255 for s in (16, 8, 0)]
    return tuple(v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4 for v in r)
def mix(a, b, t): t = max(0, min(1, t)); return tuple(x + (y - x) * t for x, y in zip(a, b))
def mul(c, k): return tuple(v * k for v in c)
def sm(a, b, x): t = max(0, min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t)
def n3(x, y, z): return noise.noise(Vector((x, y, z)))
def lerp(a, b, t): return a + (b - a) * t
class Kit:
    def __init__(s, seed=1): s.V = []; s.F = []; s.C = []; s.S = []; s.M = Matrix(); s.st = []; s.r = random.Random(seed)
    def push(s, x=0, y=0, z=0, ry=0, rx=0, rz=0): s.st.append(s.M.copy()); s.M = s.M @ Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz), 'ZXY').to_matrix().to_4x4(); return s
    def pop(s): s.M = s.st.pop()
    def add(s, bm, col, m=None, smooth=True, jit=.0, wob=0, wf=2, ao=None):
        m = s.M @ m if m else s.M; b = len(s.V); k = 1 + (s.r.random() - .5) * jit; bm.normal_update(); bm.verts.index_update(); sd = s.r.random() * 50
        nm = m.to_3x3().inverted_safe().transposed()
        for v in bm.verts:
            p = v.co.copy()
            if wob: p += Vector((n3(p.x * wf + sd, p.y * wf, p.z * wf), n3(p.y * wf, p.z * wf + sd, p.x * wf), n3(p.z * wf, p.x * wf, p.y * wf + sd))) * wob
            q = m @ p; s.V.append(q)
            c = col(p, (nm @ v.normal).normalized(), q) if callable(col) else col
            s.C.append(tuple(max(0, x * k) for x in c))
        fl = m.determinant() < 0
        for f in bm.faces:
            ix = [b + v.index for v in f.verts]; s.F.append(ix[::-1] if fl else ix); s.S.append(smooth)
        bm.free()
    def box(s, x, y, z, sx, sy, sz, col, b=.03, ry=0, rx=0, rz=0, seg=2, jit=.12, wob=0, wf=2, cuts=0, taper=1):
        bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1); 
        for v in bm.verts: v.co = Vector((v.co.x * sx * (taper if v.co.y > 0 else 1), v.co.y * sy, v.co.z * sz * (taper if v.co.y > 0 else 1)))
        b = min(b, sx * .45, sy * .45, sz * .45)
        if cuts:
            ax = max(range(3), key=lambda i: (sx, sy, sz)[i]); es = [e for e in bm.edges if abs((e.verts[0].co - e.verts[1].co)[ax]) > .5 * (sx, sy, sz)[ax]]; bmesh.ops.subdivide_edges(bm, edges=es, cuts=cuts)
        if b > .002: bmesh.ops.bevel(bm, geom=[e for e in bm.edges if e.calc_face_angle(0) > .5], offset=b, segments=seg, profile=.6, affect='EDGES')
        s.add(bm, col, Matrix.Translation((x, y, z)) @ Euler((rx, ry, rz), 'ZXY').to_matrix().to_4x4(), jit=jit, wob=wob, wf=wf)
    def tube(s, pts, rad, col, seg=10, cap=True, jit=.0, ov=1, smooth=True):
        P = [Vector(p) for p in pts]; n = len(P); R = rad if isinstance(rad, (list, tuple)) else [rad] * n
        bm = bmesh.new(); prev = None; T0 = (P[1] - P[0]).normalized(); u = T0.orthogonal().normalized(); rings = []
        for i in range(n):
            T = (P[min(i + 1, n - 1)] - P[max(i - 1, 0)]).normalized(); u = (u - T * u.dot(T)).normalized(); w = T.cross(u)
            rings.append([bm.verts.new(P[i] + (u * math.cos(k / seg * TAU) + w * math.sin(k / seg * TAU) * ov) * R[i]) for k in range(seg)])
        for a, b in zip(rings, rings[1:]):
            for k in range(seg): bm.faces.new((a[k], a[(k + 1) % seg], b[(k + 1) % seg], b[k]))
        if cap: bm.faces.new(rings[0][::-1]); bm.faces.new(rings[-1])
        s.add(bm, col, jit=jit, smooth=smooth)
    def cyl(s, a, b, r1, r2, col, seg=12, cap=True, jit=.0, bev=0):
        if bev:
            A, B = Vector(a), Vector(b); d = (B - A).normalized(); return s.tube([A, A + d * bev * .3, A + d * bev, B - d * bev, B - d * bev * .3, B], [r1 - bev, r1 - bev * .3, r1, r2, r2 - bev * .3, r2 - bev], col, seg, cap, jit)
        s.tube([a, b], [r1, r2], col, seg, cap, jit)
    def lathe(s, prof, col, seg=24, x=0, y=0, z=0, wob=0, wf=2, jit=0, sx=1, sz=1, a0=0, a1=TAU):
        bm = bmesh.new(); full = abs(a1 - a0 - TAU) < 1e-6; rings = []
        for r, h in prof: rings.append([bm.verts.new((math.sin(a0 + k / seg * (a1 - a0)) * r * sx, h, math.cos(a0 + k / seg * (a1 - a0)) * r * sz)) for k in range(seg if full else seg + 1)])
        for a, b in zip(rings, rings[1:]):
            for k in range(seg): j = (k + 1) % len(a); bm.faces.new((a[k], a[j], b[j], b[k]))
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4); s.add(bm, col, Matrix.Translation((x, y, z)), wob=wob, wf=wf, jit=jit)
    def blob(s, x, y, z, rx, ry, rz, col, d=2, a=.12, f=1.7, ry_=0, jit=0, floor=None, oct=2):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=d + 1 if d < 6 else 6, radius=1); sd = s.r.random() * 99
        for v in bm.verts:
            p = v.co.normalized(); k = 1 + sum(a * .5 ** o * n3(p.x * f * 2.2 ** o + sd, p.y * f * 2.2 ** o, p.z * f * 2.2 ** o) for o in range(oct)); v.co = Vector((p.x * rx * k, p.y * ry * k, p.z * rz * k))
            if floor is not None and v.co.y < floor: v.co.y = floor
        s.add(bm, col, Matrix.Translation((x, y, z)) @ Matrix.Rotation(ry_, 4, 'Y'), jit=jit)
    def poly(s, verts, faces, col, smooth=False, jit=0, thick=0):
        bm = bmesh.new(); V = [bm.verts.new(v) for v in verts]
        for f in faces: bm.faces.new([V[i] for i in f])
        if thick: bmesh.ops.solidify(bm, geom=bm.faces[:], thickness=thick)
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:]) if thick else None
        s.add(bm, col, smooth=smooth, jit=jit)
    def stone(s, x, y, z, rx, ry, rz, col, d=2, cuts=9, jit=.25, ry_=None):
        bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=d + 1, radius=1); R = s.r; sd = R.random() * 99
        for v in bm.verts: v.co *= 1 + .16 * n3(v.co.x * 1.4 + sd, v.co.y * 1.4, v.co.z * 1.4)
        for _ in range(cuts):
            n = Vector((R.gauss(0, 1), R.gauss(0, .8), R.gauss(0, 1))).normalized(); h = .72 + R.random() * .2
            for v in bm.verts:
                e = v.co.dot(n) - h
                if e > 0: v.co -= n * e * .985
        for v in bm.verts: v.co = Vector((v.co.x * rx, v.co.y * ry, v.co.z * rz))
        s.add(bm, col, Matrix.Translation((x, y, z)) @ Matrix.Rotation(R.random() * TAU if ry_ is None else ry_, 4, 'Y'), jit=jit)
    # ---- Blender нысанына айналдыру
    def obj(s, name, angle=40, tris=0, ao=.75, aod=1.2, ground=True, nrm=None, keep_uv=None):
        me = bpy.data.meshes.new(name); me.from_pydata([(v.x, -v.z, v.y) for v in s.V], [], s.F); me.update()
        at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [x for c in s.C for x in (*c, 1)])
        for p, k in zip(me.polygons, s.S): p.use_smooth = k
        o = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
        if tris:
            me.calc_loop_triangles(); n = len(me.loop_triangles)
            if n > tris: md = o.modifiers.new('dec', 'DECIMATE'); md.ratio = tris / n; md.use_collapse_triangulate = True; bake(o)
        o.data.set_sharp_from_angle(angle=math.radians(angle))
        if ao: AO(o, ao, aod, ground)
        o['nrm'] = 0; return o
def bake(o):
    dg = bpy.context.evaluated_depsgraph_get(); dg.update(); m = bpy.data.meshes.new_from_object(o.evaluated_get(dg)); old = o.data; o.modifiers.clear(); o.data = m; m.name = old.name; bpy.data.meshes.remove(old)
_dirs = []
for i in range(40):
    y = 1 - (i + .5) / 40; r = math.sqrt(1 - y * y); a = i * 2.39996; _dirs.append(Vector((math.cos(a) * r, math.sin(a) * r, y)))
def AO(o, k=.75, dist=1.2, ground=True, others=()):
    me = o.data; me.calc_loop_triangles(); V = [v.co.copy() for v in me.vertices]; T = [tuple(t.vertices) for t in me.loop_triangles]
    if ground: b = len(V); V += [Vector((-400, -400, 0)), Vector((400, -400, 0)), Vector((400, 400, 0)), Vector((-400, 400, 0))]; T += [(b, b + 1, b + 2), (b, b + 2, b + 3)]
    bv = bvhtree.BVHTree.FromPolygons(V, T); at = me.color_attributes['Col'].data
    for i, v in enumerate(me.vertices):
        n = v.normal
        if n.length < .1: continue
        q = Vector((0, 0, 1)).rotation_difference(n); p = v.co + n * .012; h = 0
        for d in _dirs:
            c = bv.ray_cast(p, q @ d, dist)
            if c[0]: h += (1 - c[3] / dist) ** .5 * d.z
        a = 1 - k * min(1, h / 13); c = at[i].color; at[i].color = (c[0] * a, c[1] * a, c[2] * a * (1 + (1 - a) * .12), 1)
def data(o, sphere=None):
    """-> pos, nor, col, idx  (ойын осінде), бірдей бұрыштар біріктірілген"""
    me = o.data; me.calc_loop_triangles(); at = me.color_attributes['Col'].data; cn = me.corner_normals; P, N, C, I, K, src = [], [], [], [], {}, []
    for t in me.loop_triangles:
        for l in t.loops:
            vi = me.loops[l].vertex_index; n = cn[l].vector; k = (vi, round(n.x * 40), round(n.y * 40), round(n.z * 40)); j = K.get(k)
            if j is None: j = K[k] = len(P); v = me.vertices[vi].co; P.append((v.x, v.z, -v.y)); N.append((n.x, n.z, -n.y)); C.append(tuple(at[vi].color)[:3]); src.append(vi)
            I.append(j)
    return P, N, C, I, src
def pack(o, path, normals=None, colors=None, skin=None):
    P, N, C, I, src = data(o); N = [normals[i] for i in src] if normals else N; n = len(P)
    lo = [min(p[k] for p in P) for k in range(3)]; hi = [max(p[k] for p in P) for k in range(3)]; ce = [(a + b) / 2 for a, b in zip(lo, hi)]; ex = max((b - a) / 2 for a, b in zip(lo, hi)) or 1; mx = max(1.0, max(max(c) for c in C))
    b = bytearray()
    for p in P: b += struct.pack('<3h', *[round((p[k] - ce[k]) / ex * 32767) for k in range(3)])
    if n % 2: b += b'\0\0'
    for m in N: b += struct.pack('<4b', *[max(-127, min(127, round(v * 127))) for v in m], 0)
    for c in C: b += struct.pack('<4B', *[max(0, min(255, round(math.sqrt(max(0, v) / mx) * 255))) for v in c], 255)
    if skin:
        for i in src: b += struct.pack('<4B', *skin[0][i])
        for i in src: b += struct.pack('<4B', *skin[1][i])
    big = n > 65535; b += struct.pack('<%d%s' % (len(I), 'I' if big else 'H'), *I)
    open(path, 'wb').write(json.dumps({'n': n, 'i': len(I), 'c': [round(v, 5) for v in ce], 'e': round(ex, 6), 'm': round(mx, 4), 'b': int(big), 'k': int(bool(skin))}).encode() + b'\n' + bytes(b)); print('%-12s verts %6d  tris %6d' % (os.path.basename(path), n, len(I) // 3), flush=True); return n
def clear():
    for o in list(bpy.data.objects): bpy.data.objects.remove(o)
def shot(path, objs=None, cam=(6, 4, 8), at=(0, 1.5, 0), lens=40, size=(900, 600), night=False):
    """жылдам Workbench/Eevee емес: Cycles CPU аз үлгімен"""
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.samples = 12; sc.cycles.use_denoising = False; sc.render.resolution_x, sc.render.resolution_y = size; sc.cycles.max_bounces = 2
    m = bpy.data.materials.get('vc') or bpy.data.materials.new('vc'); m.use_nodes = True; nt = m.node_tree
    if not nt.nodes.get('A'): a = nt.nodes.new('ShaderNodeVertexColor'); a.name = 'A'; a.layer_name = 'Col'; bs = [n for n in nt.nodes if n.type == 'BSDF_PRINCIPLED'][0]; nt.links.new(a.outputs[0], bs.inputs['Base Color']); bs.inputs['Roughness'].default_value = .8
    for o in bpy.data.objects:
        if o.type == 'MESH': o.data.materials.clear(); o.data.materials.append(m); o.hide_render = objs is not None and o not in objs
    for n in ('Cam', 'Sun'):
        if n not in bpy.data.objects: d = bpy.data.cameras.new(n) if n == 'Cam' else bpy.data.lights.new(n, 'SUN'); bpy.context.scene.collection.objects.link(bpy.data.objects.new(n, d))
    g = lambda p: Vector((p[0], -p[2], p[1])); c = bpy.data.objects['Cam']; c.location = g(cam); c.rotation_euler = (g(at) - g(cam)).to_track_quat('-Z', 'Y').to_euler(); c.data.lens = lens; sc.camera = c; s = bpy.data.objects['Sun']; s.rotation_euler = (.7, .35, .6); s.data.energy = 3.2; s.data.angle = .1
    w = sc.world or bpy.data.worlds.new('W'); sc.world = w; w.use_nodes = True; w.node_tree.nodes['Background'].inputs[0].default_value = (.45, .55, .8, 1); w.node_tree.nodes['Background'].inputs[1].default_value = .7; sc.view_settings.view_transform = 'AgX' if False else 'Standard'
    sc.render.filepath = path; bpy.ops.render.render(write_still=True)
