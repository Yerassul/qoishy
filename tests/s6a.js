// 6-нұсқа: үйір, тістеу, қашу
const {run}=require('./h');run(0,{mode:'road',gun:'rifle',m:0,storm:0,n:12,diff:+process.argv[2]||0,hero:'aibek'},async p=>{console.log(await p.evaluate(async d=>{const G=__G,{Pack}=await import('./js/ai.js'),out=[];const pl=G.player.pos;S(30);
// күту: алыста тұрып бақылайды
G.nextPack=1e9;const n=G.dif.w;out.push('dif '+JSON.stringify({w:G.dif.w,wb:G.dif.wb,jn:G.dif.jn,jb:G.dif.jb,blk:G.dif.blk,atk:G.dif.atk}));
G.player.hp=1e6;G.ui.move=()=>({x:0,y:0});
for(const kind of ['wolf','jackal']){const N=kind==='wolf'?Math.round((G.dif.w[0]+G.dif.w[1])/2):Math.round((G.dif.jn[0]+G.dif.jn[1])/2);const P=new Pack(G,kind,N,pl.x+45,pl.z+30,{alpha:1});G.packs.push(P);let t=0,md=99;while(P.watch>0&&t<40){S(3);t+=.1;for(const w of P.m)md=Math.min(md,Math.hypot(w.pos.x-pl.x,w.pos.z-pl.z))}const st={};P.m.forEach(w=>st[w.st]=(st[w.st]||0)+1);out.push(kind,N,'watch end t',t.toFixed(1),'minDist while watching',md.toFixed(1),'need',P.need,'black',P.m.filter(w=>w.black).length);
let k=0,fl=[];while(k<N){S(15);const w=P.m.find(w=>w.alive&&w.st!=='flee');if(!w)break;w.hit?w.hit(999):w.hurt(999);k++;fl.push(P.m.filter(w=>w.alive&&w.st==='flee').length)}out.push('killed before rout',k,'fleeing',fl.join());S(300);G.packs=[];for(const w of G.wolves){w.gone()}G.wolves=[]}
// 50/50 тістеу
let dead=0,wd=0,two=0,T=300;const s=G.sheep[0];for(let i=0;i<T;i++){s.alive=true;s.wound=false;s.hp=100;s.bit=0;s.hit(1,{});if(!s.alive)dead++;else{wd++;s.hit(1,{});if(!s.alive)two++}}out.push('bite1 kill',dead,'wound',wd,'bite2 kill',two);
return out.join(' | ')},+process.argv[2]||0))})
