from view import *
clear(); x=-3.6
for n,s,g in (('horse',1,2.3),('dog',1,1.6),('wolf',1.1,1.6),('jackal',.74,1.4),('sheep',1.12,1.5),('hare',.5,.9)):
    o=load(n,x,0,math.pi*.36); o.scale=(s,)*3; x+=g
shot('/home/user/bl/an1.png',cam=(-.2,1.6,8.5),at=(-.2,.95,0),lens=42,size=(1700,620))
clear()
for i,n in enumerate(('aibek','aru','ata','mergen')): load('h_'+n,i*.62-.93,0,0)
shot('/home/user/bl/an2.png',cam=(0,1.5,5.2),at=(0,1.02,0),lens=50,size=(1300,620))
shot('/home/user/bl/an3.png',cam=(0,1.72,2.9),at=(0,1.62,0),lens=42,size=(1500,420))
