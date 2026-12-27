from kit import *
exec(open('/home/user/bl/weapons.py').read())
import sys
O='/home/user/bl/out/'; x=0
clear()
for i,(n,f) in enumerate(WEAPONS.items()):
    k=Kit(200+i); f(k); b=k.obj(n,ao=.5,aod=.06,ground=False,angle=42); pack(b,O+n); print(n,len(k.F)); b.rotation_euler=(0,0,math.pi/2) if n in('w_rifle','w_sniper','w_arrow') else (0,0,math.pi/2 if n=='w_bow' else 0); b.location={'w_rifle':(-.75,0,.95),'w_sniper':(-.75,0,.6),'w_bow':(.62,0,.75),'w_arrow':(-.6,0,.3),'w_quiver':(.95,0,.72)}[n]
shot('/home/user/bl/wp.png',cam=(0,.75,3.2),at=(0,.72,0),lens=50,size=(1500,900))
