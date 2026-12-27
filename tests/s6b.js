// боран логикасы
const {run}=require('./h');run(+process.argv[2]||0,{mode:'road',gun:'rifle',m:0,storm:0,n:12,diff:1,hero:'aibek'},async p=>{console.log(await p.evaluate(()=>{const G=__G,out=[],P=G.player;S(30);G.nextPack=1e9;G.ui.move=()=>({x:0,y:0});const D=o=>Math.hypot(o.pos.x-P.pos.x,o.pos.z-P.pos.z);G.atmos.stT=999;G.atmos.on=1;G.atmos.storm=1;const lk=()=>{G.atmos.stT=999};const s=G.sheep[0],put=(o,d,a)=>{o.pos.set(P.pos.x+Math.sin(a)*d,0,P.pos.z+Math.cos(a)*d);o.pos.y=G.world.ground(o.pos.x,o.pos.z)};
const F=G.camYaw;put(s,70,F);S(60);out.push('storm',G.atmos.storm.toFixed(2),'blind',G.blind,'out',s.out);S(150);out.push('sl after 5s',s.sl,'dog sl',G.dog.sl);
// 20 м жарықсыз
s.sl=1;s.lx=s.pos.x;put(s,20,F);s.lx=s.pos.x;s.lz=s.pos.z;const hold=(o,d,a,n)=>{let k=0;for(let i=0;i<n&&o.sl;i++){put(o,d,a);S(1);k++}return o.sl?'lost':'FOUND@'+(k/30).toFixed(1)};out.push('20m no lamp',hold(s,20,F,90));P.lamp=1;P.inv.torch=100;out.push('25m lamp behind',hold(s,25,F+3,60));out.push('26m lamp ahead',hold(s,26,F,90),'come',s.come);let d0=D(s);S(180);out.push('comes',d0.toFixed(0)+'>'+D(s).toFixed(0));P.lamp=0;s.come=0;s.sl=1;out.push('7m',hold(s,7,F+3,30));s.sl=1;s.come=0;out.push('40m lamp',(P.lamp=1,hold(s,40,F,60)));P.lamp=0;
// ит
G.dog.sl=1;out.push('dog 26 lamp',(P.lamp=1,hold(G.dog,26,F,90)));P.lamp=0;
// от жақса да келмейді
s.sl=1;s.come=0;put(s,30,F+2);s.lx=s.pos.x;s.lz=s.pos.z;G.whistle();S(120);out.push('whistle 30m',s.sl?'lost':'found');const f=G.world.fires[0];f.x;f.lit=100;S(60);out.push('fire',s.sl?'lost':'found');
G.atmos.on=0;G.atmos.storm=0;S(200);out.push('after storm sl',s.sl,'blind',G.blind);return out.join(' | ')}))})
