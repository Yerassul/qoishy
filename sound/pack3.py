import subprocess,glob,os,re,json,base64,numpy as np
SR=32000
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-f','f32le','-ac','1','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).copy()
def env(x,h=160): return np.array([np.sqrt((x[i:i+h]**2).mean()) for i in range(0,len(x)-h,h)])
N=dict(squeal=4,jchor=3,meh=4,lamb=2,cry=2,chew=3,wool=4,whine=2,eat=1,fight=3,puff=3,spur=3,bump=3)
LV=dict(squeal=.7,jchor=.6,meh=.5,lamb=.45,cry=.7,chew=.4,wool=.7,whine=.6,eat=.6,fight=.85,puff=.6,spur=.6,bump=.8)
LP=dict(bump=2500)
os.makedirs('out3',exist_ok=True)
p='/home/user/qoishy/js/snd_fx.js';s=open(p).read();i=s.index('{');d=json.loads(s[i:].rstrip().rstrip(';'));hd=s[:i]
for k,n in N.items():
    c=[]
    for f in glob.glob(f'raw3/{k}[0-9]*.mp3'):
        x=load(f);e=env(x);pk=e.max();snr=20*np.log10(pk/(np.percentile(e,15)+1e-6));c.append((float(abs(x).max()),snr,f))
    c.sort(reverse=True);print(k,[(round(a,2),round(float(b))) for a,b,_ in c]);use=[q for q in c if q[0]>.035][:n];out=[]
    for a,b,f in use:
        x=load(f);e=env(x);t=e.max();ix=np.nonzero(e>t*.08)[0];x=x[max(0,ix[0]*160-int(.012*SR)):ix[-1]*160+int(.05*SR)]
        q=min(96,len(x));x[:q]*=np.linspace(0,1,q);z=min(int(.08*SR),len(x)//3);x[-z:]*=np.linspace(1,0,z)
        x=np.tanh(x/abs(x).max()*1.2)/np.tanh(1.2)*LV[k];o='out3/'+os.path.basename(f)
        subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-c:a','libmp3lame','-b:a','64k',o],input=x.astype(np.float32).tobytes(),check=True);out.append(base64.b64encode(open(o,'rb').read()).decode());print('  ',f,round(len(x)/SR,2))
    d[k]=out
open(p,'w').write(hd+json.dumps(d)+';\n')
