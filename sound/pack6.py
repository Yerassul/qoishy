exec(open('/home/user/snd/pack5.py').read().split("hd,d=rd")[0])
hd,d=rd(J+'snd_fx.js')
for k,mx in dict(bowd=1.1,bow=1.0,arrow=.9,sniper=4.5,coin=1.6).items():
    x=load(f'v6/{k}0.mp3');e=env(x);t=e.max();ix=np.nonzero(e>t*(.05 if k=='sniper' else .012))[0];x=x[max(0,ix[0]*160-200):ix[-1]*160+1600][:int(mx*SR)];z=len(x)//4;x[-z:]*=np.linspace(1,0,z);x=np.tanh(x/abs(x).max()*1.3)/.86*.8;d[k]=[enc(x,'64k')];print(k,round(len(x)/SR,2),round(float(t),3))
open(J+'snd_fx.js','w').write(hd+json.dumps(d)+';\n')
