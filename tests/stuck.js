// тұрып қалу сынағы: қой жолдан 15-35 м жерде, қойшы жолда; 30 с ішінде жете ала ма
const PORT=process.argv[2]||'8123';
const {chromium}=require('playwright-core');
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage();p.on('pageerror',e=>console.log('[e]',e.stack.slice(0,600)));await p.goto('http://localhost:'+PORT+'/index.html?test');await p.waitForFunction('window.ready',{timeout:90000});
 let tot=0,bad=0;for(let m=0;m<5;m++){const r=await p.evaluate(async([m,HOL])=>{const G=__G;await G.begin(m,0,{...G.cfg,mode:'road',storm:0,n:5},0);const W=G.world,P=G.player;let seed=7;const R=()=>(seed=seed*16807%2147483647)/2147483647;
   const road=W.roadPts.flat();const out=[];let n=0,fail=0,far=[];const s=G.sheep[0];const g={x:0,z:0};
   for(let t=0;n<80&&t<200000;t++){const q=road[R()*road.length|0],a=R()*6.283,r=12+R()*(HOL?50:28),x=q[0]+Math.cos(a)*r,z=q[1]+Math.sin(a)*r;if(HOL){const y=W.hAt(x,z);let ring=0;for(let k=0;k<8;k++)ring+=W.hAt(x+Math.cos(k*.785)*9,z+Math.sin(k*.785)*9);if(ring/8-y<1.6)continue}W.grad(x,z,g);if(Math.hypot(g.x,g.z)>.45||W.inWater(x,z)>.2)continue;let col=0;W.near(x,z,.6,()=>col++);if(col)continue;if(Math.hypot(q[0]-W.home.x,q[1]-W.home.z)<80)continue;n++;
     P.pos.set(q[0],W.ground(q[0],q[1]),q[1]);P.speed=0;G.wolves.length=0;G.flock=null;G.trail=[];
     Object.assign(s,{follow:40,fear:0,dt:0,rej:0,out:false,wound:false,exc:0,wh:0,come:0,fl:null,gh:0,al:0,dis:999,stuck:0,vx:0,vz:0,sp:0,nav:null,navT:0,mx:undefined,cp:null,pT:0,pl:1e9,osc:undefined,pr:undefined,bT:0,ot:0,nt:0,jt:0,bmT:0,ws:0,wt:0,edge:0,st:0,t:.5});s.pos.set(x,W.ground(x,z),z);s.yaw=R()*6.283;
     let ok=0;for(let i=0;i<1800;i++){s.follow=40;s.update(1/20,G);G.t+=1/20;if(Math.hypot(s.pos.x-q[0],s.pos.z-q[1])<8){ok=1;break}}if(!ok){fail++;far.push(Math.round(Math.hypot(s.pos.x-q[0],s.pos.z-q[1])))}}
   return {map:W.L.id,n,fail,left:far.slice(0,12).join(' ')}},[m,+(process.argv[3]||0)]);tot+=r.n;bad+=r.fail;console.log(JSON.stringify(r))}
 console.log('total',tot,'stuck',bad);await b.close()})();
