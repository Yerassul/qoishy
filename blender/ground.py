# Жер текстуралары: Blender-де нақты геометриядан (шөп, қиыршық, жарық тас, қар) жоғарыдан түсіріледі.
# R,G = нормаль, B = реңк. Плитка шеті жалғасады: әр зат көрші көшірмелерімен қойылады.
import bpy, sys, math, random, numpy as np
from mathutils import noise, Vector
TAU=math.tau; O='/home/user/bl/gt/'; R=512
import os; os.makedirs(O,exist_ok=True)
def per(x,y,f,s=0):  # периодты шу (тор 4Д шеңберде)
    a,b=x*TAU,y*TAU; r=f/TAU
    return noise.noise(Vector((math.cos(a)*r+s,math.sin(a)*r+math.cos(b)*r*1.3,math.sin(b)*r*1.3+s*2)))
class M:
    def __init__(s): s.v=[]; s.f=[]; s.c=[]
    def add(s,v,f,c):
        b=len(s.v); s.v+=v; s.f+=[tuple(i+b for i in q) for q in f]; s.c+=c if isinstance(c,list) else [c]*len(v)
    def wrap(s,v,f,c,m=.0):
        xs=[p[0] for p in v]; ys=[p[1] for p in v]
        for dx in (-1,0,1):
            for dy in (-1,0,1):
                if max(xs)+dx<-.02 or min(xs)+dx>1.02 or max(ys)+dy<-.02 or min(ys)+dy>1.02: continue
                s.add([(p[0]+dx,p[1]+dy,p[2]) for p in v],f,c)
def base(m,h,c,n=220):
    v=[];cc=[];f=[]
    for j in range(-6,n+7):
        for i in range(-6,n+7): x,y=i/n,j/n; v.append((x,y,h(x%1,y%1))); cc.append(c(x%1,y%1))
    w=n+13
    for j in range(w-1):
        for i in range(w-1): a=j*w+i; f.append((a,a+1,a+w+1,a+w))
    m.add(v,f,cc)
def stone(m,x,y,z,r,c,rg,fl=.6,seg=9):
    s=rg.random()*99; a0=rg.random()*TAU; ex=rg.uniform(.7,1); v=[];f=[];cc=[]
    P=[(1,-.3),(1,.1),(.82,.5),(.45,.85),(0,1)]
    for q,(pr,ph) in enumerate(P):
        for k in range(seg if pr else 1):
            a=k/seg*TAU; d=1+.22*noise.noise(Vector((math.cos(a)*1.4+s,math.sin(a)*1.4,ph*1.5))); X=math.cos(a)*pr*r*d; Y=math.sin(a)*pr*r*d*ex; v.append((x+X*math.cos(a0)-Y*math.sin(a0),y+X*math.sin(a0)+Y*math.cos(a0),z+ph*r*fl)); cc.append(c)
    for q in range(3):
        for k in range(seg): a,b=q*seg+k,q*seg+(k+1)%seg; f.append((a,b,b+seg,a+seg))
    for k in range(seg): f.append((3*seg+k,3*seg+(k+1)%seg,4*seg))
    m.wrap(v,f,cc)
def blade(m,x,y,z,l,w,a,b,c,rg):
    dx,dy=math.cos(a),math.sin(a); v=[];cc=[]
    for t in (0,.35,.7,1):
        g=l*b*t*t+l*.15*t; h=z+l*(t-.35*t*t)*(1-.35*b); ww=w*(1-t*t)*.5+.0006; X,Y=x+dx*g,y+dy*g
        v+=[(X-dy*ww,Y+dx*ww,h),(X+dy*ww,Y-dx*ww,h)]; cc+=[c*(.45+.65*t)]*2
    m.wrap(v,[(0,1,3,2),(2,3,5,4),(4,5,7,6)],cc)
def poisson(rg,n,d):
    A=[]
    for _ in range(n):
        p=(rg.random(),rg.random())
        if all(min(abs(p[0]-q[0]),1-abs(p[0]-q[0]))**2+min(abs(p[1]-q[1]),1-abs(p[1]-q[1]))**2>d*d for q in A): A.append(p)
    return A
def vor(P,x,y):
    D=sorted((min(abs(x-q[0]),1-abs(x-q[0]))**2+min(abs(y-q[1]),1-abs(y-q[1]))**2,i) for i,q in enumerate(P))[:2]; return math.sqrt(D[0][0]),math.sqrt(D[1][0]),D[0][1]
def grass(m,rg):
    H=lambda x,y:.03*per(x,y,9)+.012*per(x,y,26,3)
    base(m,H,lambda x,y:.42+.12*per(x,y,20,5))
    for x,y in poisson(rg,60,.09): stone(m,x,y,H(x,y),rg.uniform(.008,.017),rg.uniform(.6,.85),rg)
    for x,y in poisson(rg,2600,.0215):
        k=per(x,y,7,8); n=int(5+k*6)
        for i in range(max(1,n)): a=rg.random()*TAU; blade(m,x+math.cos(a)*.006,y+math.sin(a)*.006,H(x,y)-.004,rg.uniform(.035,.07)*(1+k*.5),rg.uniform(.0045,.0075),a+rg.gauss(0,.4),rg.uniform(.4,1.0),rg.uniform(.62,1.0)*(1+k*.25),rg)
def sand(m,rg):
    def H(x,y): u=per(x,y,6)*.16; r=math.sin((y*13+u*13+.25*per(x,y,12,4))*TAU); return .0065*(r+.35*(1-abs(r)))*(.7+.5*per(x,y,5,9))+.018*per(x,y,6,2)
    base(m,H,lambda x,y:.68+.12*per(x,y,60,5)+H(x,y)*5)
    for x,y in poisson(rg,90,.05):
        if rg.random()<.75: stone(m,x,y,H(x,y),rg.uniform(.003,.011),rg.uniform(.5,.95),rg)
    for x,y in poisson(rg,40,.12):
        for i in range(4): blade(m,x,y,H(x,y),rg.uniform(.03,.06),.004,rg.random()*TAU,rg.uniform(.6,1),.8,rg)
def rock(m,rg):
    P=poisson(rg,40,.17); h={i:rg.uniform(0,.05) for i in range(len(P))}; t={i:(rg.gauss(0,.12),rg.gauss(0,.12)) for i in range(len(P))}; c={i:rg.uniform(.6,.86) for i in range(len(P))}
    def G(x,y):
        a,b=x+.035*per(x,y,14,1),y+.035*per(x,y,14,6); d,e,i=vor(P,a%1,b%1); k=min(1,(e-d)/.022+.12); return d,k*k*(3-2*k),i,a,b
    W=lambda u:(u+.5)%1-.5
    def H(x,y): d,k,i,a,b=G(x,y); L=.012*abs(per(x,y,26,3))+.004*per(x,y,60,7); return (h[i]+W(a-P[i][0])*t[i][0]+W(b-P[i][1])*t[i][1]+.03)*k-L
    base(m,H,lambda x,y:(lambda g:c[g[2]]*(.5+.5*g[1])*(1+.25*per(x,y,30,2)))(G(x,y)),260)
    for x,y in poisson(rg,120,.04): d,k,i,_,_=G(x,y); (k<.6) and stone(m,x,y,H(x,y)+.002,rg.uniform(.006,.014),rg.uniform(.55,.8),rg)
def road(m,rg):
    H=lambda x,y:.016*per(x,y,8)+.006*per(x,y,40,3)
    base(m,H,lambda x,y:.62+.16*per(x,y,24,5)+.08*per(x,y,70,5))
    for n,d,a,b in ((60,.11,.018,.03),(900,.03,.006,.012),(5000,.0125,.0028,.0055)):
        for x,y in poisson(rg,n,d):
            if per(x,y,6,11)>-.25: r=rg.uniform(a,b); stone(m,x,y,H(x,y)-r*.12,r,rg.uniform(.5,.84),rg,.55,10 if r>.01 else 7)
def snow(m,rg):
    def H(x,y): u=per(x,y,5)*.12; s=(y*5+u*6+.18*per(x,y,11,4))%1; r=s/.72 if s<.72 else (1-s)/.28; return .012*(r*r*(3-2*r))*(.55+.7*per(x,y,5,9))+.03*per(x,y,5,2)+.0016*per(x,y,60,2)
    base(m,H,lambda x,y:.86+.05*per(x,y,50,5)+H(x,y)*1.6)
    for x,y in poisson(rg,26,.14): stone(m,x,y,H(x,y)-.006,rg.uniform(.008,.02),.93,rg,.45)
def render(name,fn,seed):
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; m=M(); fn(m,random.Random(seed))
    me=bpy.data.meshes.new(name); me.from_pydata(m.v,[],m.f); ca=me.color_attributes.new('s','FLOAT_COLOR','POINT'); a=np.ones((len(m.v),4),'f'); a[:,:3]=np.clip(np.array(m.c,'f'),0,1.3)[:,None]; ca.data.foreach_set('color',a.ravel()); me.shade_smooth(); ob=bpy.data.objects.new(name,me); sc.collection.objects.link(ob)
    mt=bpy.data.materials.new('g'); N=mt.node_tree.nodes; L=mt.node_tree.links; N.clear(); nw=N.new
    geo=nw('ShaderNodeNewGeometry'); s1=nw('ShaderNodeSeparateXYZ'); L.new(geo.outputs['Normal'],s1.inputs[0]); at=nw('ShaderNodeVertexColor'); at.layer_name='s'; ao=nw('ShaderNodeAmbientOcclusion'); ao.samples=12; ao.inputs['Distance'].default_value=.05
    sp=nw('ShaderNodeSeparateColor'); L.new(at.outputs[0],sp.inputs[0]); mul=nw('ShaderNodeMath'); mul.operation='MULTIPLY'; ad=nw('ShaderNodeMath'); ad.operation='MULTIPLY_ADD'; ad.inputs[1].default_value=.75; ad.inputs[2].default_value=.25; L.new(ao.outputs['AO'],ad.inputs[0]); L.new(ad.outputs[0],mul.inputs[0]); L.new(sp.outputs[0],mul.inputs[1])
    cb=nw('ShaderNodeCombineColor')
    for i in (0,1): q=nw('ShaderNodeMath'); q.operation='MULTIPLY_ADD'; q.inputs[1].default_value=.5; q.inputs[2].default_value=.5; L.new(s1.outputs[i],q.inputs[0]); L.new(q.outputs[0],cb.inputs[i])
    L.new(mul.outputs[0],cb.inputs[2]); em=nw('ShaderNodeEmission'); L.new(cb.outputs[0],em.inputs[0]); out=nw('ShaderNodeOutputMaterial'); L.new(em.outputs[0],out.inputs[0]); me.materials.append(mt)
    cam=bpy.data.cameras.new('c'); cam.type='ORTHO'; cam.ortho_scale=1; co=bpy.data.objects.new('c',cam); co.location=(.5,.5,2); sc.collection.objects.link(co); sc.camera=co
    sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False; sc.cycles.max_bounces=0; sc.render.resolution_x=sc.render.resolution_y=R; sc.view_settings.view_transform='Raw'; sc.render.image_settings.file_format='PNG'; sc.render.filepath=O+name+'.png'; bpy.ops.render.render(write_still=True); print(name,len(m.f))
T={'grass':grass,'sand':sand,'rock':rock,'road':road,'snow':snow}
if __name__=='__main__':
    for n in sys.argv[1:]: render(n,T[n],7)
