const L=require('./lib.js'),S=L.sleep;
(async()=>{const T=await L.start();try{
 const {h,g:[g]}=await L.pair(T,{before:async h=>h.evaluate(()=>{G.cfg.m=0})});
 const ok=(n,v)=>console.log(v?'ok  ':'BAD ',n);
 await h.evaluate(()=>{G.nextPack=-1;G.pa=G.player.yaw;G.nj=false;window.heard=[]});await S(2500);
 await g.evaluate(()=>{window.heard=[];const pl=G.audio.play;const f=G.audio.play.bind(G.audio);G.audio.play=(n,...a)=>{heard.push(n);return f(n,...a)}});
 await h.evaluate(()=>{for(const w of G.wolves)w.pack.watch=999});await g.evaluate(()=>G.useItem('gun'));await S(3000);
 const r=await g.evaluate(async()=>{const S=ms=>new Promise(r=>setTimeout(r,ms)),p=G.player;let w=G.wolves.find(w=>w.alive);const x=w.pos.x-14,z=w.pos.z;p.pos.set(x,G.world.ground(x,z),z);await S(600);const res=[];for(let i=0;i<3;i++){w=G.wolves.filter(w=>w.alive).sort((a,b)=>a.pos.distanceTo(p.pos)-b.pos.distanceTo(p.pos))[0];const aimIt=()=>{const c=G.cam.position,dx=w.pos.x-c.x,dz=w.pos.z-c.z;G.camYaw=Math.atan2(dx,dz);G.camP=-Math.atan2(w.pos.y+.6-c.y,Math.hypot(dx,dz))};G.ui.in.fire=1;for(let k=0;k<25;k++){aimIt();await S(60)}const hp=w.hp,d=+w.pos.distanceTo(p.pos).toFixed(0);G.ui.in.fire=0;for(let k=0;k<10;k++){aimIt();await S(60)}await S(900);res.push([d,hp,w.hp,p.mag[p.weapon]])}return res});
 console.log('shots [dist, hp before, after, mag]',JSON.stringify(r));ok('guest rifle damages wolves',r.some(a=>a[2]<a[1]));
 ok('host heard guest shot and applied',await h.evaluate(()=>G.wolves.some(w=>w.hp<w.hp0)));
 /* иесінің оғымен өлген жыртқыш: қонақ та тәжірибе алады */
 const x0=await g.evaluate(()=>G.xpG),k0=await g.evaluate(()=>G.kills);await h.evaluate(()=>{const w=G.wolves.find(w=>w.alive);w.hit(999)});await S(800);ok('host kill gives guest xp '+x0+'->'+await g.evaluate(()=>G.xpG),await g.evaluate(()=>G.xpG)>x0);ok('guest hears yelp',await g.evaluate(()=>heard.includes('yelp')));
 /* жеңіс: қойды қораға */
 const gx=await g.evaluate(()=>G.xpG),gem=await g.evaluate(()=>G.gems());await h.evaluate(()=>{for(const w of G.wolves)if(w.alive)w.hit(999);for(const s of G.sheep){s.penned=true;const c=G.penPoint((Math.random()-.5)*3,-3.5);s.pos.set(c.x,G.world.ground(c.x,c.z),c.z)}});for(const p of [h,g])await p.waitForFunction("G.mode==='end'",null,{timeout:40000});await S(500);
 ok('win on both, guest gems '+gem+'->'+await g.evaluate(()=>G.gems())+' xp '+gx+'->'+await g.evaluate(()=>G.xpG),await g.evaluate(()=>G.gems())>gem&&await g.evaluate(()=>G.xpG)>gx);await T.shot(g,'w1');
 console.log('errs',h.errs.length,g.errs.length);
}catch(e){console.log('FAIL',e.message.slice(0,700))}finally{await T.b.close()}})();
