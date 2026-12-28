const {run}=require('./h');
run(0,{mode:'road',gun:'rifle',m:0,storm:0,n:10,diff:2,hero:'aibek',night:0},async(p,shot)=>{
console.log(await p.evaluate(async()=>{const G=__G,P=G.player;G.nextPack=1e9;G.director=()=>{};G.hurt=()=>{};S(40);G.dog.update=()=>{};const {Pack}=await import('/js/ai.js');const s=G.sheep[0],y=P.yaw;s.pos.set(P.pos.x+Math.sin(y)*8+1.5,P.pos.y,P.pos.z+Math.cos(y)*8);s.update=function(dt){this.place(dt)};
 G.packs.push(new Pack(G,'jackal',2,s.pos.x+6,s.pos.z,{watch:0}));const ws=G.wolves.slice(-2);s.hp=75;s.jb=1;ws.forEach((w,i)=>{w.st='lunge';w.tg=s;w.t=20;w.pos.set(s.pos.x+(i?1:-1),s.pos.y,s.pos.z)});G.camP=.2;S(20);return JSON.stringify([ws.map(w=>w.st),s.hp,document.querySelectorAll('.hpb.s').length])}));
await shot('/tmp/s7_bite.jpg',4);});
