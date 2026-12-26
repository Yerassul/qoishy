import os, base64, sys
O='/home/user/bl/out/'; anim={'sheep','horse','dog','wolf','jackal','bear','hare'}
def w(names, dst):
    s="// Blender-де жасалған модельдер (автоматты жиналған)\nexport default {\n"
    for n in names: s+=f"  {n}: '{base64.b64encode(open(O+n,'rb').read()).decode()}',\n"
    open(dst,'w').write(s+'};\n'); print(dst, os.path.getsize(dst)//1024,'KB')
N=sorted(os.listdir(O)); A=[n for n in N if n.split('_')[0].rstrip('L') in anim or n.startswith('h_')]
w([n for n in N if n not in A],'/home/user/qoishy/js/m3d_world.js')
if A: w(A,'/home/user/qoishy/js/m3d_anim.js')
