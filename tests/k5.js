const {run}=require('./h');const M=+process.argv[2];run(M,{m:1,storm:0,hero:['aibek','aru','ata','aibek','aru'][M]},async(p,shot)=>{const e=(f,a)=>p.evaluate(f,a);
await e(()=>{const G=__G,P=G.player,s=G.sheep[0];G.tut=9;G.nextPack=1e9;S(60);G.mount(false);S(30);G.dog.pos.x+=30;s.pos.set(P.pos.x+Math.sin(G.camYaw+.35)*4,P.pos.y,P.pos.z+Math.cos(G.camYaw+.35)*4);P.yaw=G.camYaw+.35;let h=G.haze;window.HZ=0;G.haze=function(...a){HZ++;return h.apply(this,a)};G.whip();S(18)});await shot(`k5${M}1.jpg`,3);console.log(M,'haze',await e(()=>HZ));
// ат үстінде көздеу
await e(()=>{const G=__G;if(G.horse){G.horse.pos.copy(G.player.pos);S(3);G.mount(true);S(30)}G.time=500;G.swap();S(40);G.ui.in.keys.KeyW=1;G.ui.in.aimT=true;G.camYaw+=.7;S(20)});await shot(`k5${M}2.jpg`,3);
// шабыс, фонарь түнде
await e(()=>{const G=__G;G.ui.in.aimT=false;G.swap();S(30);G.player.lamp=true;for(let k=0;k<6;k++){G.spur();S(4)}S(20)});await shot(`k5${M}3.jpg`,3);
// су жағасы
await e(()=>{const G=__G,w=G.world;G.ui.in.keys.KeyW=0;let b=null;for(let k=0;k<60000&&!b;k++){const x=(Math.random()-.5)*w.H*1.5,z=(Math.random()-.5)*w.H*1.5;if(w.wd(x,z)>14&&w.wd(x,z)<20){const g=[w.wd(x+2,z)-w.wd(x-2,z),w.wd(x,z+2)-w.wd(x,z-2)];b=[x,z,Math.atan2(-g[0],-g[1])]}}if(b){tp(...b);S(30)}});await shot(`k5${M}4.jpg`,3);
// боран
await e(()=>{const G=__G;G.player.lamp=true;G.atmos.setStorm([1,200,1]);S(110)});await shot(`k5${M}5.jpg`,3);
// таң, биік камера
await e(()=>{const G=__G,w=G.world;G.atmos.setStorm([0,200,0]);G.time=1780;const h=w.home;tp(h.x+Math.sin(w.homeF.rot)*30,h.z+Math.cos(w.homeF.rot)*30,w.homeF.rot+Math.PI);G.camP=.45;S(40)});await shot(`k5${M}6.jpg`,3)})
