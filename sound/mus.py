import json,glob,subprocess,os,base64,numpy as np,re
P={'zi3S7bxntQm3IKma62wC':'song','Teau3JAETTOgNU8CyN33':'m0','s8RvqewkjVM1ZU4WKWfc':'m1','Og5Rn1ebldM8CYNZarx9':'m2','KbmOJs7pJA6cYdEaGMXK':'chase','RbzsdGENozER97BufejE':'win'}
u={}
for f in glob.glob('/tmp/claude-tool-results/*/*.txt'):
    s=open(f).read()
    for g in P:
        m=re.search(r'https://storage\.googleapis\.com/[^"\\ ]*/'+g+r'/content\.mp3\?[^"\\ ]*',s)
        if m:u[g]=m[0]
for g,n in P.items():
    o=f'mus/{n}.mp3'
    if g in u and not os.path.exists(o): subprocess.run(['curl','-sSf','-m','50','-o',o,u[g]])
    print(n,g in u,os.path.exists(o) and os.path.getsize(o))
    if os.path.exists(o):
        x=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',o,'-f','f32le','-ac','1','-ar','16000','-'],capture_output=True).stdout,np.float32)
        k=len(x)//40;r=[np.sqrt((x[i*k:(i+1)*k]**2).mean()) for i in range(40)];print('  ',round(len(x)/16000,1),'pk',round(abs(x).max(),2),' '.join(str(int(v*100)) for v in r))
