const L=require('./lib.js'),S=L.sleep;
(async()=>{const T=await L.start();try{
 /* шайқас режимі, үш ойыншы */
 const {h,g:[a,b]}=await L.pair(T,{mode:'war',guests:2});
 const ok=(n,v)=>console.log(v?'ok  ':'BAD ',n),all=[h,a,b];
 const st=await Promise.all(all.map(p=>p.evaluate(()=>({pid:G.net.pid,hero:G.cfg.hero,mates:G.net.mates.size,allies:G.allies.length,ar:[Math.round(G.arn.x),Math.round(G.arn.z)],me:[G.player.pos.x,G.player.pos.z],bots:G.allies.filter(q=>!q.net).length}))));
 console.log(JSON.stringify(st));ok('same arena for all, no bots, unique heroes',new Set(st.map(s=>s.ar.join())).size===1&&st.every(s=>s.mates===2&&s.bots===0)&&new Set(st.map(s=>s.hero)).size===3);
 await h.waitForFunction('G.wolves.length>0',null,{timeout:60000});await S(1500);const n=await Promise.all(all.map(p=>p.evaluate(()=>[G.wolves.length,G.arn.wv,document.querySelector('#wave').textContent])));ok('wave shown to all '+JSON.stringify(n),n.every(q=>q[0]===n[0][0]&&q[1]===1));
 await S(5000);await T.shot(a,'w2');await T.shot(h,'w3');
 await h.evaluate(()=>{for(const w of G.wolves)w.hit(999)});await S(3000);const x=await Promise.all(all.map(p=>p.evaluate(()=>G.xpG||0)));ok('wave xp for all '+x,x.every(v=>v>0));
 await h.evaluate(()=>{G.arn.wv=5;G.arn.clr=0;G.arn.rest=99;for(const w of G.wolves)if(w.alive)w.hit(999)});await S(8000);ok('war win on all',(await Promise.all(all.map(p=>p.evaluate(()=>G.mode==='end')))).every(v=>v));await T.shot(b,'w4');
 console.log('errs',h.errs.length,a.errs.length,b.errs.length);
}catch(e){console.log('FAIL',e.message.slice(0,700))}finally{await T.b.close()}})();
