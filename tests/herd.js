// айдау сынағы: қойшы жолмен жүреді; бөлінген қой саны мен шашырау
const PORT=process.argv[2]||'8123';
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('[e]',e.stack.slice(0,600)));await p.goto('http://localhost:'+PORT+'/index.html?test');await p.waitForFunction('window.ready',{timeout:90000});
 for(const [mode,n,diff] of [['road',10,1],['road',10,3],['duo',15,1],['duo',15,3]]){const sum={out:0,spread:0,distract:0,samples:0,lag:0};for(const m of [0,1,3]){const r=await p.evaluate(async([m,mode,n,diff])=>{const G=__G;await G.begin(m,0,{...G.cfg,mode,diff,storm:0,n,m:0,hero:'aibek',ally:'auto'},0);const W=G.world,P=G.player,road=W.roadPts[0];let dis=0;const od=G.onDistract.bind(G);G.onDistract=s=>{dis++;od(s)};let i=2,out=0,spread=0,k=0,lag=0;G.ui.move=()=>({x:0,y:0});
   for(let f=0;f<3600&&i<road.length-1;f++){G.packs=[];G.wolves.length=0;G.nextPack=1e9;const q=road[i],dx=q[0]-P.pos.x,dz=q[1]-P.pos.z,l=Math.hypot(dx,dz);if(l<1.5){i++;continue}
     const A=G.sheep.filter(s=>s.free),cx=A.reduce((a,s)=>a+s.pos.x,0)/A.length,cz=A.reduce((a,s)=>a+s.pos.z,0)/A.length;
     // қойшы үйірдің артында ары-бері жүріп айдайды
     const F=G.flock||{x:cx,z:cz},fx=q[0]-F.x,fz=q[1]-F.z,fl=Math.hypot(fx,fz)||1,ux=fx/fl,uz=fz/fl,side=Math.sin(f*.05*1.1)*3.5,bx=F.x-ux*5+uz*side,bz=F.z-uz*5-ux*side,tx=bx-P.pos.x,tz=bz-P.pos.z,tl=Math.hypot(tx,tz)||1,sp=tl>8?5.5:3;P.pos.x+=tx/tl*Math.min(sp*.05,tl);P.pos.z+=tz/tl*Math.min(sp*.05,tl);P.pos.y=W.ground(P.pos.x,P.pos.z);P.yaw=Math.atan2(ux,uz);P.speed=sp;P.hp=G.hpM;
     if(Math.hypot(q[0]-F.x,q[1]-F.z)<10)i++;
     G.step(.05);if(f%20===0&&f>100){k++;out+=A.filter(s=>s.out).length/A.length;spread+=A.reduce((a,s)=>a+Math.min(60,Math.hypot(s.pos.x-cx,s.pos.z-cz)),0)/A.length;lag+=A.filter(s=>Math.hypot(s.pos.x-cx,s.pos.z-cz)>15).length}}
   G.onDistract=od;return {out:out/k,spread:spread/k,lag:lag/k,dis,prog:i/road.length}},[m,mode,n,diff]);sum.out+=r.out/3;sum.spread+=r.spread/3;sum.lag+=r.lag/3;sum.distract+=r.dis/3;sum.prog=(sum.prog||0)+r.prog/3}
  console.log(mode,n,'diff'+diff,'out%',(sum.out*100).toFixed(1),'spread',sum.spread.toFixed(1),'far',sum.lag.toFixed(2),'distract',sum.distract.toFixed(1),'progress',(sum.prog*100).toFixed(0))}
 await b.close()})();
