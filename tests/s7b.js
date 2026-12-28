// жетінші нұсқа: оқ, шақал тістеуі, артына мінгесу, иыққа қой, пышақ, ұйқы, серік
const {run}=require('./h');
run(0,{mode:'duo',gun:'rifle',m:1,storm:0,n:10,diff:2,hero:'aibek',ally:'auto'},async(p,shot)=>{
const r=await p.evaluate(()=>{const G=__G,P=G.player,out={};G.nextPack=1e9;S(40);
 out.ammo=[P.inv.ammo,P.mag.rifle,P.inv.knife];const A=G.allies[0];out.ally=A.id;
 // шақал
 const Pack=null;return out;});
console.log(JSON.stringify(r));
const q=await p.evaluate(async()=>{const G=__G,P=G.player,out={};const {Pack}=await import('/js/ai.js');
 const s=G.sheep[0];G.packs.push(new Pack(G,'jackal',4,s.pos.x+8,s.pos.z+8,{watch:0}));const ws=G.wolves.slice(-4);
 const A=G.allies[0];A.update=()=>{};G.dog.update=()=>{};G.hurt=()=>{};
 const times=[],log=[];let t=0;const oh=s.hit.bind(s);s.hit=(d,f)=>{const b=s.hp;oh(d,f);log.push([+t.toFixed(1),Math.round(b),Math.round(s.hp)])};
 ws.forEach(w=>{w.st='lunge';w.tg=s;w.t=20;w.pos.set(s.pos.x+1,s.pos.y,s.pos.z+Math.random());});
 let start=null;for(let i=0;i<150&&s.alive;i++){G.step(1/30);t+=1/30;if(start===null&&ws.some(w=>w.st==='bite'))start=+t.toFixed(2);if(i===20){out.bitingNow=ws.filter(w=>w.st==='bite').length;out.hpMid=s.hp;out.bar=document.querySelectorAll('.hpb.s').length}}
 out.start=start;out.log=log;out.alive=s.alive;
 // атып үзу
 const s2=G.sheep[1],w=ws[0];w.st='lunge';w.tg=s2;w.t=20;w.cour=9;w.pos.set(s2.pos.x+.8,s2.pos.y,s2.pos.z);for(let i=0;i<10;i++)G.step(1/30);const st=w.st;w.hit(5,0);for(let i=0;i<60;i++)G.step(1/30);out.interrupt=[st,s2.hp];
 for(const x of G.wolves){x.alive=false;x.gone()}G.wolves=[];G.packs=[];return out;});
console.log(JSON.stringify(q));
});
