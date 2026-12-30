const L=require('./lib.js'),S=L.sleep;
(async()=>{const T=await L.start();try{
 const {h,g:[g]}=await L.pair(T);
 let s=await h.evaluate(()=>{const s=G.sheep[3];return [s.pos.x,s.pos.z]});
 await g.evaluate(([x,z])=>{const P=G.player;P.pos.set(x+.8,G.world.ground(x+.8,z),z);P.vx=P.vz=0},s);await S(900);
 console.log(await g.evaluate(()=>({sp:G.player.speed,fl:!!G.player.fl,dead:G.player.dead,m:G.player.mounted,near:G.sheep.map(s=>+Math.hypot(s.pos.x-G.player.pos.x,s.pos.z-G.player.pos.z).toFixed(1)),free:G.sheep.filter(s=>s.free).length,acts:(G.acts||[]).map(a=>a.t),over:G.over,mode:G.mode})));
}catch(e){console.log('FAIL',e.message.slice(0,500))}finally{await T.b.close()}})();
