// иықтағы қой, ұйқы, пышақ
const {run}=require('./h');
run(0,{mode:'duo',gun:'rifle',m:1,storm:0,n:10,diff:2,hero:'aibek',ally:'ata',night:0},async(p,shot)=>{
await p.evaluate(()=>{const G=__G,P=G.player,h=G.horse;G.nextPack=1e9;G.director=()=>{};S(10);G.mount(false);S(40);h.pos.set(P.pos.x+14,h.pos.y,P.pos.z+3);h.update=()=>{};const s=G.sheep[1];s.pos.set(P.pos.x+1,P.pos.y,P.pos.z);G.lift(s);S(40);G.camYaw=P.yaw+2.5;G.camP=.08;G.lookT=0;});
await shot('/tmp/s7_c3.jpg',10);
const s=await p.evaluate(async()=>{const G=__G,P=G.player,o={ally:G.allies[0].id};G.drop();o.dropped=!P.sheep;
 P.inv.wood=8;const W=G.world;for(let i=0;i<400;i++){const x=P.pos.x+(i%20-10)*4,z=P.pos.z+(Math.floor(i/20)-10)*4,g=W.grad(x,z);if(W.wd(x,z)>8&&Math.hypot(g.x,g.z)<.2&&!W.inWater(x,z)){tp(x,z);break}}S(20);G.lightHere();o.fires=W.fires.filter(f=>f.own&&f.lit>0).length;S(30);G.sleep('long');S(90);o.slp=!!G.slp;o.ally=[+G.allies[0].h.dead.toFixed(2),+Math.hypot(G.allies[0].pos.x-P.pos.x,G.allies[0].pos.z-P.pos.z).toFixed(1)];G.camYaw=P.yaw+1.4;G.camP=.35;return o});
console.log(JSON.stringify(s));
await shot('/tmp/s7_sleep.jpg',10);
const k=await p.evaluate(async()=>{const G=__G,P=G.player,o={};const {Pack}=await import('/js/ai.js');G.wake();S(60);o.woke=[+G.allies[0].h.dead.toFixed(2),+G.hero.dead.toFixed(2)];
 G.allies[0].update=()=>{};G.dog.update=()=>{};G.hurt=()=>{};
 const cyc=[];G.equip('none',true);for(let i=0;i<3;i++){G.swap();S(60);cyc.push(P.weapon)}o.cyc=cyc;G.swap();S(60);G.swap();S(60);o.w=P.weapon;
 G.camYaw=P.yaw;G.camP=.1;const y=P.yaw;G.packs.push(new Pack(G,'jackal',1,P.pos.x+Math.sin(y)*10,P.pos.z+Math.cos(y)*10,{watch:0}));const w=G.wolves.at(-1);w.update=function(dt){this.place(dt);if(!this.alive){this.m.dead=1}return true};w.pos.set(P.pos.x+Math.sin(y)*10,0,P.pos.z+Math.cos(y)*10);w.pos.y=G.world.ground(w.pos.x,w.pos.z);S(20);
 for(let i=0;i<6;i++){G.cam.updateMatrixWorld();const c=G.cam.position,d=G.cam.getWorldDirection(c.clone()),tx=w.pos.x-c.x,ty=w.pos.y+.5-c.y,tz=w.pos.z-c.z;G.camYaw+=Math.atan2(tx,tz)-Math.atan2(d.x,d.z);G.camP-=Math.atan2(ty,Math.hypot(tx,tz))-Math.atan2(d.y,Math.hypot(d.x,d.z));G.lookT=0;S(8)}o.hot=!!G.hot;o.n0=P.inv.knife;G.attack();await new Promise(r=>setTimeout(r,300));o.n1=P.inv.knife;S(4);o.fly=G.ar.a.map(a=>[a.kn,a.on]);S(30);await new Promise(r=>setTimeout(r,50));S(30);o.jk=[w.alive,w.hp];o.gnd=G.ar.a.filter(a=>a.kn&&!a.on).length;
 const a=G.ar.a.find(a=>a.kn);if(a){o.bef=[+Math.hypot(a.m.position.x-P.pos.x,a.m.position.z-P.pos.z).toFixed(1),a.own,a.on,+a.t.toFixed(1)];P.pos.set(a.m.position.x,P.pos.y,a.m.position.z);P.vx=P.vz=0;const q0=[P.pos.x,P.pos.z].map(Math.round),a0=[a.m.position.x,a.m.position.z].map(Math.round);S(3);o.dbg=[q0,a0,[P.pos.x,P.pos.z].map(Math.round),P.mounted,!!P.fl,P.gun];o.aft=[+Math.hypot(a.m.position.x-P.pos.x,a.m.position.z-P.pos.z).toFixed(1),a.x,G.mode,P.dead];}o.n2=P.inv.knife;o.ammoTxt=document.getElementById('ammo').textContent;
 G.setHero('ata');o.ally2=G.allies[0].id;return o});
console.log(JSON.stringify(k));
await shot('/tmp/s7_knife.jpg',10);
});
