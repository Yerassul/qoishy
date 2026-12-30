const L=require('./lib.js');
(async()=>{const T=await L.start();try{
 const {h,g:[g],code}=await L.pair(T,{before:async(h,[g])=>{await T.shot(h,'lobby');await T.shot(g,'wait')}});console.log('code',code);
 const st=p=>p.evaluate(()=>({pid:G.net.pid,hero:G.cfg.hero,mates:[...G.net.mates.values()].map(m=>[m.pid,m.id,m.pos.x|0,m.pos.z|0,m.mounted]),me:[G.player.pos.x|0,G.player.pos.z|0,G.player.mounted,G.player.back||false],sheep:G.sheep.slice(0,4).map(s=>[+s.pos.x.toFixed(1),+s.pos.z.toFixed(1)]),horse:G.horse&&[G.horse.pos.x|0,G.horse.pos.z|0],dog:[G.dog.pos.x|0,G.dog.pos.z|0],slot:G.slot,acts:(G.acts||[]).map(a=>a.t),time:G.time|0}));
 console.log('H',JSON.stringify(await st(h)));console.log('G',JSON.stringify(await st(g)));
 await T.shot(h,'h1');await T.shot(g,'g1');
 console.log('errs',h.errs.length,g.errs.length);
}catch(e){console.log('FAIL',e.message.slice(0,500))}finally{await T.b.close()}})();
