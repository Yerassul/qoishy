# out/ ішіндегі дайын файлдарды Blender-де қайта ашып, суретке түсіру
import sys; sys.path.insert(0, '/home/user/bl')
from kit import *
import numpy as np
def load(name, x=0, z=0, ry=0, tint=None):
    d = open('/home/user/bl/out/' + name, 'rb').read(); j = d.index(b'\n'); h = json.loads(d[:j]); b = d[j + 1:]; n = h['n']; p = np.frombuffer(b, '<i2', n * 3).reshape(-1, 3) / 32767 * h['e'] + np.array(h['c']); o = n * 6 + (2 if n % 2 else 0); N = np.frombuffer(b, 'i1', n * 4, o).reshape(-1, 4)[:, :3] / 127; o += n * 4; C = (np.frombuffer(b, 'u1', n * 4, o).reshape(-1, 4)[:, :3] / 255) ** 2 * h['m']; o += n * 4 + (n * 8 if h['k'] else 0); I = np.frombuffer(b, '<u4' if h['b'] else '<u2', h['i'], o).reshape(-1, 3)
    me = bpy.data.meshes.new(name); me.from_pydata([(q[0], -q[2], q[1]) for q in p.tolist()], [], I.tolist()); at = me.color_attributes.new('Col', 'FLOAT_COLOR', 'POINT'); at.data.foreach_set('color', [v for c in C.tolist() for v in (*(np.minimum(c, 1) * (tint or 1)), 1)]); me.polygons.foreach_set('use_smooth', [True] * len(I)); me.normals_split_custom_set_from_vertices([(q[0], -q[2], q[1]) for q in N.tolist()]); ob = bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(ob); ob.location = (x, -z, 0); ob.rotation_euler = (0, 0, ry); return ob
if __name__ == '__main__':
    clear(); load('house'); load('houseE'); load('car', -10, 4, .6); load('yurt', 13, 0); load('yurtE', 13, 0); load('cart', -13, 9, .4); load('well', 9, 8); load('hay', -17, 3); shot('/home/user/bl/v1.png', cam=(3, 5, 26), at=(0, 2.5, 0), lens=30, size=(1500, 640))
    clear(); load('hut'); load('hutE'); load('mill', -12, -2); load('mazar', 12, 0); load('cave', 27, 0); load('camp2', 27, 1); load('cairn', 6, 6); load('wreck', 18.5, 7, .7); load('camp', -7, 6); shot('/home/user/bl/v2.png', cam=(8, 6, 32), at=(8, 3, 0), lens=28, size=(1600, 640))
