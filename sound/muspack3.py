import subprocess,base64,json,numpy as np,re
SR=44100
def load(n): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f'raw3/{n}.mp3','-f','f32le','-ac','2','-ar',str(SR),'-'],capture_output=True).stdout,np.float32).reshape(-1,2).copy()
def enc(x,o,br,ch=2):
    if ch==1:x=x.mean(1)
    subprocess.run(['ffmpeg','-v','error','-y','-f','f32le','-ar',str(SR),'-ac',str(ch),'-i','-','-c:a','libmp3lame','-b:a',br,o],input=x.astype(np.float32).tobytes(),check=True);return base64.b64encode(open(o,'rb').read()).decode()
def norm(x,r):
    m=x.mean(1);h=SR//2;e=np.array([np.sqrt((m[i:i+h]**2).mean()) for i in range(0,len(m)-h,h)]);g=r/np.sqrt((np.sort(e)[len(e)//2:]**2).mean());y=x*g;a=abs(y);return np.where(a>.75,np.sign(y)*(.75+.23*np.tanh((a-.75)/.23)),y)
N={'road1':'road1','road2':'road2','menu':'menu'}
for n,k in N.items():
    x=norm(load(n),.16); extra=''
    if n=='chase':
        h=441;m=x.mean(1);e=np.array([np.sqrt((m[i:i+h]**2).mean()) for i in range(0,len(m)-h,h)]);d=np.maximum(np.diff(e),0);W=500;a=d[50:50+W]-d[50:50+W].mean();best=max(range(3400,4200),key=lambda l:float(np.corrcoef(a,d[50+l:50+l+W])[0,1]) if 50+l+W<len(d) else -1);print('corr',best/100,np.corrcoef(a,d[50+best:50+best+W])[0,1])
        s=int(.5*SR);L=best*h;f=int(.12*SR);y=x[s:s+L].copy();u=np.linspace(0,1,f)[:,None];y[:f]=x[s:s+f]*np.sqrt(u)+x[s+L:s+L+f]*np.sqrt(1-u);p=int(.2*SR);x=np.concatenate([y[-p:],y,y[:p]]);extra=f'export const cut = [.2, {.2+L/SR:.5f}];\n'
    else:
        a=abs(x).max(1);z=np.nonzero(a>.004)[0];x=x[max(0,z[0]-200):z[-1]+SR//4];f=SR//2;x[-f:]*=np.linspace(1,0,f)[:,None]
    b=enc(x,f'out/m_{k}.mp3','80k');open(f'/home/user/qoishy/js/mus_{k}.js','w').write('// ElevenLabs Music арқылы жасалған күй (MP3, base64)\n'+extra+f'export default "{b}";\n');print(k,round(len(x)/SR,1),round(len(b)/1e6,2),abs(x).max())
