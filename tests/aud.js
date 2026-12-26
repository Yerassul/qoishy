const {open}=require('./b');(async()=>{const {b,p}=await open('index.html?test',{width:844,height:475},{hasTouch:true,isMobile:true});await p.waitForFunction('window.ready',{timeout:240000});await p.tap('#mset');await p.tap('#oback');
const st=()=>p.evaluate(()=>{const A=__G.audio;return JSON.stringify({c:A.c?.state,fx:Object.keys(A.b).length,lb:Object.keys(A.lb),tk:Object.fromEntries(Object.entries(A.tk||{}).map(([k,v])=>[k,[!!v.b,!!v.s,v.v,v.b&&+v.b.duration.toFixed(1),v.cut]]))})});
const tick=async(d,m,id,n)=>{for(let i=0;i<n;i++){await p.evaluate(([d,m,id])=>__G.audio.music(d,m,id),[d,m,id]);await p.waitForTimeout(250)}};
await tick(0,true,'dala',16);console.log('menu',await st());
await tick(0,false,'dala',20);console.log('dala',await st());await tick(1,false,'dala',4);console.log('danger',await st());await tick(0,false,'dala',16);console.log('calm',await st());
await tick(0,false,'jailau',20);console.log('jailau',await st());await tick(0,false,'shatqal',16);console.log('shat',await st());await p.waitForTimeout(6000);console.log(await st());
// деңгей өлшеу
console.log(await p.evaluate(async()=>{const A=__G.audio,c=A.c,a=c.createAnalyser();a.fftSize=8192;A.m.connect(a);const d=new Float32Array(8192),o={};const lv=()=>{a.getFloatTimeDomainData(d);let s=0,m=0;for(const v of d){s+=v*v;m=Math.max(m,Math.abs(v))}return [Math.sqrt(s/8192).toFixed(3),m.toFixed(2)].join('/')};const w=t=>new Promise(r=>setTimeout(r,t));await w(400);o.music=lv();A.v.mus=0;A.vol();await w(700);o.off=lv();for(const n of ['rifle','shotgun','baa','howl','whip','hoof','step','ui','win']){A.play(n);await w(130);o[n]=lv();await w(900)}return JSON.stringify(o)}));
await b.close()})()
