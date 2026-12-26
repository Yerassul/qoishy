// node sheet.js L M out [camYawRel dist h] "setup" "perFrame" stepsPerFrame [frames]
const {open}=require('./b');const {execFileSync}=require('child_process');const fs=require('fs');
exports.go=async(L,M,list,vp={width:400,height:340})=>{const {b,p}=await open('index.html?test',{width:640,height:360});await p.waitForFunction('window.ready',{timeout:240000});await p.evaluate(([l,m])=>__G.begin(l,m),[L,M]);
await p.evaluate(()=>{const G=__G;document.getElementById('hud').style.opacity=0;G.tut=9;G.nextPack=1e9;G.atmos.stT=1e9;G.rules=()=>{};for(const s of G.sheep)s.penned=true,s.pos.set(G.world.penC.x,s.pos.y,G.world.penC.z);G.dog.update=()=>{};G.dog.pos.x+=500;G.dog.m.root.visible=false;G.ovr=null;const oc=G.camera.bind(G);G.camera=(d,m)=>{oc(d,m);const o=G.ovr;if(o){const a=(G.tgt||G.player).yaw+o[0],P=(G.tgt||G.player).pos,c=G.cam;c.position.set(P.x+Math.sin(a)*o[1],P.y+o[2],P.z+Math.cos(a)*o[1]);c.lookAt(P.x,P.y+(o[3]??.95),P.z);c.fov=o[4]||34;c.updateProjectionMatrix();c.updateMatrixWorld()}};G.mv={x:0,y:0};G.ui.move=()=>G.mv;window.run=(n,d=1/30)=>{for(let i=0;i<n;i++)G.step(d)}});
for(const [name,cam,setup,steps,n=8,per=''] of list){const r=await p.evaluate(([c,s])=>{__G.ovr=c;return (0,eval)(`(()=>{const G=__G,P=G.player;${s}})()`)},[cam,setup]);if(r!==undefined)console.log(name,JSON.stringify(r));const fsn=[];for(let i=0;i<n;i++){await p.evaluate(([s,q])=>{const G=__G,P=G.player;(0,eval)(`(()=>{const G=__G,P=G.player;${q}})()`);run(s);G.render()},[steps,per]);const f=`/tmp/sh_${name}_${i}.jpg`;await p.screenshot({path:f,type:'jpeg',quality:85,clip:cam?{x:170,y:0,width:300,height:360}:{x:0,y:0,width:640,height:360}});fsn.push(f)}
execFileSync('python3',['-c',`
from PIL import Image,sys
`.replace(',sys','')+`import sys
F=[Image.open(f) for f in sys.argv[2:]]
w,h=F[0].size;c=4 if w<400 else 3
W=Image.new('RGB',(w*c,h*((len(F)+c-1)//c)))
for i,f in enumerate(F): W.paste(f,(i%c*w,i//c*h))
W.save(sys.argv[1])`,`s_${name}.jpg`,...fsn])}await b.close()};
