# Мәзір суреттері: ойынның өз модельдерінен Cycles-та құрылған көріністер
from view import *
import sys
def fog(name, col, near, far, mx=.92, noise=0, rough=.85, base=None):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; N, L = nt.nodes, nt.links; out = [n for n in N if n.type == 'OUTPUT_MATERIAL'][0]; b = [n for n in N if n.type == 'BSDF_PRINCIPLED'][0]; b.inputs['Roughness'].default_value = rough
    a = N.new('ShaderNodeVertexColor'); a.layer_name = 'Col'; src = a.outputs[0]
    if noise:
        t = N.new('ShaderNodeTexNoise'); t.inputs['Scale'].default_value = noise; t.inputs['Detail'].default_value = 6; g = N.new('ShaderNodeNewGeometry'); L.new(g.outputs['Position'], t.inputs['Vector']); r = N.new('ShaderNodeMapRange'); r.inputs[3].default_value = .62; r.inputs[4].default_value = 1.35; L.new(t.outputs[0], r.inputs[0]); x = N.new('ShaderNodeVectorMath'); x.operation = 'SCALE'; L.new(src, x.inputs[0]); L.new(r.outputs[0], x.inputs['Scale']); src = x.outputs[0]
        bp = N.new('ShaderNodeBump'); bp.inputs['Strength'].default_value = .35; bp.inputs['Distance'].default_value = .25; L.new(t.outputs[0], bp.inputs['Height']); L.new(bp.outputs[0], b.inputs['Normal'])
    L.new(src, b.inputs['Base Color']); c = N.new('ShaderNodeCameraData'); mr = N.new('ShaderNodeMapRange'); mr.interpolation_type = 'SMOOTHSTEP'; mr.inputs[1].default_value = near; mr.inputs[2].default_value = far; mr.inputs[4].default_value = mx; L.new(c.outputs['View Distance'], mr.inputs[0]); e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); mx_ = N.new('ShaderNodeMixShader'); L.new(mr.outputs[0], mx_.inputs[0]); L.new(b.outputs[0], mx_.inputs[1]); L.new(e.outputs[0], mx_.inputs[2]); L.new(mx_.outputs[0], out.inputs[0]); return m
def glow(name, col, k):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); e = nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = k; o = nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0], o.inputs[0]); return m
def posed(n, x=0, z=0, ry=0, y=0, s=1):
    d = json.load(open(f'/home/user/bl/pose/{n}.json')); P = np.array(d['P']).reshape(-1, 3); P[:, 1] -= P[:, 1].min(); me = bpy.data.meshes.new(n); me.from_pydata([(p[0], -p[2], p[1]) for p in P.tolist()], [], np.array(d['I']).reshape(-1, 3).tolist()); C = np.array(d['C']).reshape(-1, 3); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', np.c_[np.minimum(C, 4), np.ones(len(C))].ravel()); bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=.0004); bm.to_mesh(me); bm.free(); me.shade_smooth(); return put(n, me, x, z, ry, y, s)
def put(n, me, x, z, ry, y, s): o = bpy.data.objects.new(n, me); bpy.context.scene.collection.objects.link(o); o.location = (x, -z, y); o.rotation_euler = (0, 0, ry); o.scale = (s,) * 3; return o
_c = {}
FL = ('spruce', 'bare', 'leafA', 'leafB', 'bush', 'reed', 'log', 'sax', 'rockA', 'rockB'); PAL = {'s': None}
def lin(c): return tuple((((c >> k & 255) / 255) ** 2.2) for k in (16, 8, 0))
def palset(tr, fol, leaf, bush, reed, rk, snow=None): t, r, d = lin(tr), lin(rk), lin(0x5a3a20); H = lambda a: [lin(c) for c in a]; PAL['s'] = dict(p=[t] + [lin(fol)] * 3 + [r, d], f=[t] + H(leaf) + [r, d], b=[t] + H(bush) + [r, d], r=[t] + H(reed) + [r, d], w=lin(snow) if snow else None)
def paint(o, n):
    P = PAL['s']; pal = P['p' if n == 'spruce' else 'b' if n in ('bush', 'sax') else 'r' if n == 'reed' else 'f']; a = o.data.color_attributes['Col'].data; C = np.zeros(len(a) * 4); a.foreach_get('color', C); C = C.reshape(-1, 4); q = np.array([pal[min(5, int(round(g * 8)))] for g in C[:, 1]]) * C[:, :1] * 1.5; w = C[:, 2:3] if P['w'] else 0; C[:, :3] = q * (1 - w) + (np.array(P['w']) * w if P['w'] else 0); a.foreach_set('color', C.ravel())
def A(n, x, z, ry=0, s=1, h=None, tint=None, sink=0):
    if (n, tint) not in _c: o = load(n, tint=tint) if tint else load(n); (paint(o, n) if n in FL and PAL['s'] else 0); _c[n, tint] = o.data; bpy.data.objects.remove(o)
    return put(n, _c[n, tint], x, z, ry, (h(x, z) if h else 0) - sink, s)
def land(h, col, S=260, N=300, z0=0):
    V, F, C = [], [], []; g = lambda i: (abs(2 * i / N - 1) ** 2.1) * (1 if i * 2 > N else -1) * S
    for j in range(N + 1):
        for i in range(N + 1): x, z = g(i), g(j) + z0; y = h(x, z); V.append((x, -z, y)); e = .5; n = Vector((h(x - e, z) - h(x + e, z), 2 * e, h(x, z - e) - h(x, z + e))).normalized(); C.append((*col(x, z, y, n), 1))
    for j in range(N):
        for i in range(N): a = j * (N + 1) + i; F.append((a, a + N + 1, a + N + 2, a + 1))
    me = bpy.data.meshes.new('land'); me.from_pydata(V, [], F); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [v for c in C for v in c]); me.shade_smooth(); o = bpy.data.objects.new('land', me); bpy.context.scene.collection.objects.link(o); return o
def fbm(x, z, f, o=4): return sum(.5 ** i * n3(x * f * 2.1 ** i + 7.3 * i, z * f * 2.1 ** i, i * 3.1) for i in range(o))
def ball(p, r, m): bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=16, radius=r, location=(p[0], -p[2], p[1])); o = bpy.context.object; o.data.materials.append(m); o.data.shade_smooth(); return o
def light(p, col, w, r=.3): d = bpy.data.lights.new('L', 'POINT'); d.color = col; d.energy = w; d.shadow_soft_size = r; o = bpy.data.objects.new('L', d); o.location = (p[0], -p[2], p[1]); bpy.context.scene.collection.objects.link(o); return o
def sun(dir, col, w, a=.03): d = bpy.data.lights.new('S', 'SUN'); d.color = col; d.energy = w; d.angle = a; o = bpy.data.objects.new('S', d); o.rotation_euler = Vector((dir[0], -dir[2], dir[1])).to_track_quat('Z', 'Y').to_euler(); bpy.context.scene.collection.objects.link(o)
def sky(top, mid, hor, k=1, stars=0):
    w = bpy.data.worlds.new('W'); bpy.context.scene.world = w; w.use_nodes = True; nt = w.node_tree; N, L = nt.nodes, nt.links; t = N.new('ShaderNodeTexCoord'); s = N.new('ShaderNodeSeparateXYZ'); L.new(t.outputs['Generated'], s.inputs[0]); r = N.new('ShaderNodeValToRGB'); L.new(s.outputs[2], r.inputs[0]); e = r.color_ramp.elements; e[0].position = 0; e[0].color = (*hor, 1); e[1].position = .62; e[1].color = (*top, 1); q = e.new(.2); q.color = (*mid, 1); b = [n for n in N if n.type == 'BACKGROUND'][0]; b.inputs[1].default_value = k; src = r.outputs[0]
    n = N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = 3.2; n.inputs['Detail'].default_value = 7; mp = N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value = (1, 1, 5); L.new(t.outputs['Generated'], mp.inputs[0]); L.new(mp.outputs[0], n.inputs['Vector']); cr = N.new('ShaderNodeMapRange'); cr.inputs[1].default_value = .5; cr.inputs[2].default_value = .78; cr.inputs[4].default_value = .5; L.new(n.outputs[0], cr.inputs[0]); mi = N.new('ShaderNodeMix'); mi.data_type = 'RGBA'; L.new(cr.outputs[0], mi.inputs[0]); L.new(src, mi.inputs[6]); mi.inputs[7].default_value = (*mix(hor, (1, .9, .9), .25), 1); src = mi.outputs[2]
    if stars: v = N.new('ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value = 90; L.new(t.outputs['Generated'], v.inputs['Vector']); g = N.new('ShaderNodeMapRange'); g.inputs[1].default_value = .055; g.inputs[2].default_value = .0; g.inputs[4].default_value = stars; L.new(v.outputs['Distance'], g.inputs[0]); ad = N.new('ShaderNodeMix'); ad.data_type = 'RGBA'; ad.blend_type = 'ADD'; ad.inputs[0].default_value = 1; L.new(src, ad.inputs[6]); L.new(g.outputs[0], ad.inputs[7]); src = ad.outputs[2]
    L.new(src, b.inputs[0])
def grass(h, n, area, cols, R, H=.45, skip=None):
    V, F, C = [], [], []
    for _ in range(n):
        x, z = R.uniform(area[0], area[1]), R.uniform(area[2], area[3])
        if skip and skip(x, z): continue
        c = mix(cols[0], cols[1], R.random()); y = h(x, z)
        for _ in range(7):
            a = R.random() * TAU; l = H * R.uniform(.5, 1.1); dx, dz = math.cos(a), math.sin(a); b = len(V); w = .014; X, Z = x + dx * .09 * R.random(), z + dz * .09 * R.random(); V += [(X - dz * w, -(Z + dx * w), y - .03), (X + dz * w, -(Z - dx * w), y - .03), (X + dx * l * .4, -(Z + dz * l * .4), y + l)]; F.append((b, b + 1, b + 2)); C += [mul(c, .35)] * 2 + [c]
    me = bpy.data.meshes.new('gr'); me.from_pydata(V, [], F); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [v for c in C for v in (*c, 1)]); o = bpy.data.objects.new('gr', me); bpy.context.scene.collection.objects.link(o)
def flakes(n, box, R, r=.03, col=(1, 1, 1)):
    m = glow('fl', col, .8); me = bpy.data.meshes.new('fk'); bm = bmesh.new()
    for _ in range(n): bmesh.ops.create_icosphere(bm, subdivisions=1, radius=r * R.uniform(.5, 1.3), matrix=Matrix.Translation((R.uniform(box[0], box[1]), -R.uniform(box[4], box[5]), R.uniform(box[2], box[3]))))
    bm.to_mesh(me); bm.free(); me.materials.append(m); bpy.context.scene.collection.objects.link(bpy.data.objects.new('fk', me))
def cone(o, d, L, r, col, k):  # жарық сәулесі
    me = bpy.data.meshes.new('cn'); bm = bmesh.new(); bmesh.ops.create_cone(bm, segments=40, radius1=r, radius2=.05, depth=L); bm.to_mesh(me); bm.free(); m = bpy.data.materials.new('cn'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); N = nt.nodes; e = N.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); t = N.new('ShaderNodeBsdfTransparent'); lw = N.new('ShaderNodeLayerWeight'); mr = N.new('ShaderNodeMapRange'); nt.links.new(lw.outputs['Facing'], mr.inputs[0]); mr.inputs[1].default_value = 1; mr.inputs[2].default_value = 0; mr.inputs[4].default_value = k; ms = N.new('ShaderNodeAddShader'); nt.links.new(mr.outputs[0], e.inputs[1]); nt.links.new(e.outputs[0], ms.inputs[0]); nt.links.new(t.outputs[0], ms.inputs[1]); ou = N.new('ShaderNodeOutputMaterial'); nt.links.new(ms.outputs[0], ou.inputs[0]); me.materials.append(m); D = Vector((d[0], -d[2], d[1])).normalized(); ob = bpy.data.objects.new('cn', me); bpy.context.scene.collection.objects.link(ob); ob.rotation_euler = (-D).to_track_quat('Z', 'Y').to_euler(); ob.location = Vector((o[0], -o[2], o[1])) + D * L / 2
def snowy(m, lo=.25, hi=.8, col=(.72, .8, 1), ab=0):
    nt = m.node_tree; N, L = nt.nodes, nt.links; b = [n for n in N if n.type == 'BSDF_PRINCIPLED'][0]; src = b.inputs['Base Color'].links[0].from_socket; g = N.new('ShaderNodeNewGeometry'); s = N.new('ShaderNodeSeparateXYZ'); L.new(g.outputs['True Normal' if ab else 'Normal'], s.inputs[0]); r = N.new('ShaderNodeMapRange'); r.inputs[1].default_value = lo; r.inputs[2].default_value = hi; q = N.new('ShaderNodeMath'); q.operation = 'ABSOLUTE' if ab else 'ADD'; q.inputs[1].default_value = 0; L.new(s.outputs[2], q.inputs[0]); L.new(q.outputs[0], r.inputs[0]); x = N.new('ShaderNodeMix'); x.data_type = 'RGBA'; L.new(r.outputs[0], x.inputs[0]); L.new(src, x.inputs[6]); x.inputs[7].default_value = (*col, 1); L.new(x.outputs[2], b.inputs['Base Color']); return m
def shoot(name, cam, at, lens, mats, size=(960, 640), sp=40, exp=0, dof=None):
    sc = bpy.context.scene; sc.render.engine = 'CYCLES'; sc.cycles.device = 'CPU'; sc.cycles.samples = sp; sc.cycles.use_adaptive_sampling = True; sc.cycles.adaptive_threshold = .07; sc.cycles.use_denoising = True; sc.cycles.max_bounces = 3; sc.cycles.transparent_max_bounces = 6; sc.render.resolution_x, sc.render.resolution_y = size; sc.view_settings.view_transform = 'AgX'; sc.view_settings.look = 'AgX - Punchy'; sc.view_settings.exposure = exp
    for o in bpy.data.objects:
        if o.type == 'MESH' and not (o.data.materials and o.data.materials[0]): o.data.materials.append(mats.get(o.name.split('.')[0], mats['*']))
        if o.type == 'MESH' and o.name.split('.')[0].endswith('E') and o.name[:2] != 'h_': o.data.materials.clear(); o.data.materials.append(mats['E'])
    g = lambda p: Vector((p[0], -p[2], p[1])); d = bpy.data.cameras.new('C'); c = bpy.data.objects.new('C', d); sc.collection.objects.link(c); c.location = g(cam); c.rotation_euler = (g(at) - g(cam)).to_track_quat('-Z', 'Y').to_euler(); d.lens = lens; d.clip_end = 2000; sc.camera = c
    if dof: d.dof.use_dof = True; d.dof.focus_distance = (g(dof) - g(cam)).length; d.dof.aperture_fstop = 1.6
    sc.render.image_settings.file_format = 'PNG'; sc.render.filepath = f'/home/user/bl/pic/{name}.png'; bpy.ops.render.render(write_still=True)
def scatter(h, names, n, area, R, s=(.8, 1.3), skip=None, md=2.5, tint=None, sink=.1):
    P = []
    for _ in range(n * 6):
        if len(P) >= n: break
        x, z = R.uniform(area[0], area[1]), R.uniform(area[2], area[3])
        if skip and skip(x, z) or any((x - a) ** 2 + (z - b) ** 2 < md * md for a, b in P): continue
        P.append((x, z)); A(R.choice(names), x, z, R.random() * TAU, R.uniform(*s), h, tint, sink)
