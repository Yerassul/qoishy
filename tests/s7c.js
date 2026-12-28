// мінгесу, иыққа қой, пышақ, ұйқы, серік кейіпкері
const {run}=require('./h');
run(0,{mode:'duo',gun:'rifle',m:1,storm:0,n:10,diff:2,hero:'aibek',ally:'auto',night:0},async(p,shot)=>{
const a=await p.evaluate(()=>{const G=__G,P=G.player,o={};G.nextPack=1e9;G.director=()=>{};S(40);const A=G.allies[0],h=G.horse;
 G.mount(true);S(40);A.pos.set(h.pos.x+2,h.pos.y,h.pos.z);S(2);o.acts=G.acts.map(x=>x.t);
 const run=(n)=>{h.st=100;h.tg=17;G.ui.move=()=>({x:0,y:1,run:false});for(let i=0;i<n;i++){h.tg=17;S(1)}const r=[+h.sp.toFixed(1),+(100-h.st).toFixed(1)];G.ui.move=()=>({x:0,y:0});h.tg=0;S(60);return r};
 o.solo=run(45);A.pos.set(h.pos.x+2,h.pos.y,h.pos.z);S(2);const act=G.acts.find(x=>/мінгіз/.test(x.t));act&&act.f();S(30);o.on=!!A.mounted;o.acts2=G.acts.map(x=>x.t);o.two=run(45);
 const s=G.sheep[0];s.carried=true;h.load=s;o.both=run(45);return o});
console.log(JSON.stringify(a));
await shot('/tmp/s7_pill.jpg',20);
await p.evaluate(()=>{const G=__G;G.camYaw=G.horse.yaw+1.5;G.lookT=0;});await shot('/tmp/s7_side.jpg',20);
const b=await p.evaluate(()=>{const G=__G,P=G.player,o={},h=G.horse,A=G.allies[0];h.load.carried=false;h.load=null;G.mount(false);S(30);o.off=[!!P.mounted,!!A.mounted];A.update=()=>{};A.pos.set(P.pos.x+8,P.pos.y,P.pos.z+8);h.pos.set(P.pos.x+12,h.pos.y,P.pos.z);h.update=()=>{};
 const s=G.sheep[1];s.pos.set(P.pos.x+1,P.pos.y,P.pos.z);S(2);o.acts=G.acts.map(x=>x.t);
 const walk=()=>{G.ui.move=()=>({x:0,y:1,run:true});P.st=G.stam=100;S(60);const r=[+P.speed.toFixed(2),+(100-P.st).toFixed(1)];G.ui.move=()=>({x:0,y:0});S(40);return r};
 o.free=walk();s.pos.set(P.pos.x+1,P.pos.y,P.pos.z);G.lift(s);o.carry=walk();o.sheep=!!P.sheep;G.save();o.saved=JSON.parse(localStorage.getItem('qoishy.run0')||'null')?.s.map(q=>q[4]).join('');return o});
console.log(JSON.stringify(b));
await p.evaluate(()=>{const G=__G;G.camYaw=G.player.yaw+2.6;G.camP=.1;G.lookT=0});await shot('/tmp/s7_carry.jpg',20);
await p.evaluate(()=>{const G=__G;G.camYaw=G.player.yaw;});await shot('/tmp/s7_carry2.jpg',20);
});
