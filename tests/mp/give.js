const L=require('./lib.js'),S=L.sleep;
(async()=>{const T=await L.start();const ok=(c,t)=>console.log(c?'ok  ':'BAD ',t);try{
 const {h,g:[g]}=await L.pair(T);await S(2000);
 const near=async()=>{const pos=await h.evaluate(()=>[G.player.pos.x,G.player.pos.z]);await g.evaluate(([x,z])=>{const P=G.player;P.pos.set(x+1.5,G.world.ground(x+1.5,z),z)},pos);await S(1500)};await near();
 ok(await g.evaluate(()=>{G.findAction();return G.acts.some(a=>a.t.includes('зат беру'))}),'guest sees give action');ok(await h.evaluate(()=>{G.findAction();return G.acts.some(a=>a.t.includes('зат беру'))}),'host sees give action');
 const inv=p=>p.evaluate(()=>({...G.player.inv,mag:G.player.gun}));let a=await inv(h),b=await inv(g);
 await g.evaluate(()=>{G.give(G.pals()[0],'ammo');G.give(G.pals()[0],'med')});await S(1000);let c=await inv(h),d=await inv(g);const t=x=>x.mag==='bow'?x.arrow:x.mag==='sniper'?x.snip:x.ammo;
 ok(t(c)>t(a)&&c.med===a.med+1&&t(d)<t(b)&&d.med===b.med-1,'guest to host '+[t(a),t(c),t(b),t(d),a.med,c.med]);
 await h.evaluate(()=>{G.give(G.pals()[0],'flare');G.give(G.pals()[0],'ammo')});await S(1000);let e=await inv(g),f=await inv(h);ok(e.flare===d.flare+1&&t(e)>t(d)&&f.flare===c.flare-1,'host to guest '+[t(d),t(e),d.flare,e.flare]);
 console.log('toasts',await g.evaluate(()=>[...document.querySelectorAll('#toast div')].map(x=>x.textContent).join(' / ')));
 console.log('errs',h.errs.length,g.errs.length);
}catch(e){console.log('FAIL',e.message.slice(0,400))}finally{await T.b.close()}})();
