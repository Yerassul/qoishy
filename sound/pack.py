import re,base64,json
src=open('proc.py').read().split('T=[]')[0];exec(src)
FULL={'rl_rifle','rl_shotgun'};LEAD={'step':.05,'snow':.09,'hoof':.02,'draw':.26,'whip':.05,'bell':.01,'hit':.0};SKIP={'hoof1','step1','bell1','owl1'}
LV=dict(step=.35,snow=.35,hoof=.6,ui=.4,pick=.5,bag=.6,paper=.6,owl=.5,howl=.6,baa=.6,bell=.4,snort=.6,whistle=.55,l_calm=.6,l_chase=.6)
fx={};lp={};tot=0
for f in sorted(glob.glob('raw/*.mp3')):
    n=os.path.basename(f)[:-4];k=re.sub(r'\d$','',n)
    if n in SKIP: continue
    x=load(f).copy();L=k.startswith('l_')
    e=np.array([np.sqrt((x[i:i+160]**2).mean()) for i in range(0,len(x)-160,160)]);pk=e.max()
    if not L and k not in FULL:
        on=int(np.argmax(e>pk*.1))*160; p=int(e.argmax())*160
        s=max(0,(p-int(LEAD[k]*SR)) if k in LEAD else on-int(.015*SR)); x=x[s:]
        e=np.array([np.sqrt((x[i:i+160]**2).mean()) for i in range(0,len(x)-160,160)]); last=np.nonzero(e>e.max()*.012)[0][-1]*160+800
        x=x[:last]
        if k in('step','snow','hoof'): x=x[:int(.34*SR)]
        a=min(64,len(x));x[:a]*=np.linspace(0,1,a);b=min(int(.12*SR),len(x)//3);x[-b:]*=np.linspace(1,0,b)**1.5
    # қаттылықты теңестіру: орамасының 95-пайызы бойынша
    if L: r=np.sqrt((x**2).mean());g=.11/r;g=min(g,.97/abs(x).max()) if k in('l_calm','l_chase','l_fire') else g;x=np.tanh(x*g*1.0)
    else: x=np.tanh(x/abs(x).max()*1.25)/np.tanh(1.25)*LV.get(k,.95)
    o=f'out/{n}.mp3';subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','56k' if L else '64k',o],input=x.astype(np.float32).tobytes(),check=True)
    b=base64.b64encode(open(o,'rb').read()).decode();tot+=len(b);(lp if L else fx).setdefault(k[2:] if L else k,[]).append(b)
for n,d in(('fx',fx),('loop',lp)): open(f'/home/user/qoishy/js/snd_{n}.js','w').write('// ElevenLabs Sound Effects арқылы жасалған дыбыстар (MP3, base64)\nexport default '+json.dumps(d)+';\n')
print(tot/1e6,{k:len(v) for k,v in fx.items()},list(lp))
