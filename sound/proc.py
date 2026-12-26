import glob,subprocess,numpy as np,os
from PIL import Image,ImageDraw
SR=32000
def load(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,np.float32)
T=[];fs=sorted(glob.glob('raw/*.mp3'))
for f in fs:
    x=load(f);n=os.path.basename(f)[:-4];e=np.array([np.sqrt((x[i:i+320]**2).mean()) for i in range(0,len(x)-320,320)]);pk=e.max()
    on=int(np.argmax(e>pk*.1));p=int(e.argmax())
    hits=0;last=-99
    for i in range(1,len(e)):
        if e[i]>pk*.35 and e[i]>1.6*e[max(0,i-3):i].min() and i-last>12: hits+=1;last=i
    print(f'{n:11s} {len(x)/SR:5.2f}s peakrms {pk:.3f} on {on*10}ms max@{p*10}ms hits {hits}')
    S=np.abs(np.array([np.fft.rfft(x[i:i+512]*np.hanning(512)) for i in range(0,len(x)-512,max(160,len(x)//200))]))[:200,:192]
    im=Image.fromarray((np.clip((20*np.log10(S.T[::-1]+1e-4)+50)/80,0,1)*255).astype('uint8')).resize((200,96));d=ImageDraw.Draw(im);d.text((3,2),n,fill=255);T.append(im)
W=10;s=Image.new('L',(200*W+W*4,100*((len(T)+W-1)//W)))
for i,t in enumerate(T): s.paste(t,((i%W)*204,(i//W)*100))
s.save('sheet.png')
