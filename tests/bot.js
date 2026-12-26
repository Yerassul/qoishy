// автопилот: үйірді жолмен үйге айдайды, рендерсіз
const {open}=require('./b');const [,,L,M,W]=process.argv;(async()=>{const {b,p}=await open('index.html?test',{width:320,height:180});await p.waitForFunction('window.ready',{timeout:240000});
await p.evaluate(([l,m])=>__G.begin(l,m),[+L,+M]);
console.log('L'+L,'M'+M,await p.evaluate(async([noW])=>{const G=__G,w=G.world,P=G.player,road=w.roadPts[0];let wi=0,log=[],lt=0,mx={};G.world.grassAt=()=>{};G.world.veg=()=>{};
const mv={x:0,y:0};G.ui.move=()=>mv;let T=0;const end=1200;while(T<end&&G.mode==='play'){T+=1/20;if(noW==='1')G.nextPack=99;
 const fl=G.sheep.filter(s=>s.alive&&!s.penned);if(fl.length){let near=fl.filter(s=>Math.hypot(s.pos.x-P.pos.x,s.pos.z-P.pos.z)<45);let cx=0,cz=0;const u=near.length?near:fl;for(const s of u){cx+=s.pos.x;cz+=s.pos.z}cx/=u.length;cz/=u.length;
 let bd=1e9;road.forEach((q,i)=>{const d=Math.hypot(q[0]-cx,q[1]-cz);if(d<bd&&i>=wi-3){bd=d;if(d<14)wi=Math.max(wi,i)}});const g=wi>=road.length-8?[w.gate.x,w.gate.z]:road[Math.min(road.length-1,wi+5)];
 // ең артта қалғанның артына шығу
 let dx=g[0]-cx,dz=g[1]-cz,dl=Math.hypot(dx,dz)||1;dx/=dl;dz/=dl;let far=u[0],fd=1e9;for(const s of u){const t=s.pos.x*dx+s.pos.z*dz;if(t<fd){fd=t;far=s}}
 const tx=far.pos.x-dx*1,tz=far.pos.z-dz*1;let ax=tx-P.pos.x,az=tz-P.pos.z;const al=Math.hypot(ax,az)||1;const wx=ax/al,wz=az/al;const f=[Math.sin(G.camYaw),Math.cos(G.camYaw)],k=Math.min(1,al/2);mv.y=(wx*f[0]+wz*f[1])*k;mv.x=(wx*-f[1]+wz*f[0])*k;mv.run=al>9;const lo=fl.filter(s=>{const q=Math.hypot(s.pos.x-P.pos.x,s.pos.z-P.pos.z);return q>45&&q<140}).length;if(lo&&Math.random()<.01)G.whistle();if(lo>1&&(G.wt=(G.wt||0)+1)<700)mv.x=mv.y=0;else if(!lo)G.wt=0;if(Math.random()<.008)G.whip();if(Math.random()<.002)G.whistle();
 const e=G.near(16);mv.fire=!!e&&P.reT<=0;}
 G.step(1/20);for(const s of G.sheep)mx[s.state]=(mx[s.state]||0)+1;if(T-lt>100){lt=T;log.push(`${T|0}s wi${wi}/${road.length} home${G.homeD|0} hp${P.hp|0} pen${G.sheep.filter(s=>s.penned).length} al${G.sheep.filter(s=>s.alive).length} lost${G.sheep.filter(s=>s.alive&&!s.penned&&s.lost).length} k${G.kills} p${G.packN} am${P.inv.ammo}`);await new Promise(r=>setTimeout(r,0))}}
 const tot=Object.values(mx).reduce((a,b)=>a+b,0);return log.join('\n')+`\nEND ${G.mode} ${G.res} ${G.time|0}s `+JSON.stringify(Object.fromEntries(Object.entries(mx).map(([k,v])=>[k,+(v/tot).toFixed(3)])))},[W]));await b.close()})()
