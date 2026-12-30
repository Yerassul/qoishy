const L=require('./lib.js'),S=L.sleep;
(async()=>{const T=await L.start();try{
 const {h,g:[g],code}=await L.pair(T,{before:async h=>h.evaluate(()=>{G.cfg.m=0})});
 const H=f=>h.evaluate(f),G_=f=>g.evaluate(f),ok=(n,v)=>console.log(v?'ok  ':'BAD ',n);
 const tp=(p,x,z)=>p.evaluate(([x,z])=>{const P=G.player;P.pos.set(x,G.world.ground(x,z),z);P.vx=P.vz=0},[x,z]);
 const act=(p,re)=>p.evaluate(re=>{const i=(G.acts||[]).findIndex(a=>new RegExp(re).test(a.t));if(i<0)return (G.acts||[]).map(a=>a.t).join(';');G.interact(i);return 'ok'},re);
 /* от */
 await G_(()=>{G.player.inv.wood=6;G.useItem('wood')});await S(1500);ok('guest fire on host',await H(()=>G.world.fires.some(f=>f.own&&f.lit>0))&&await G_(()=>G.world.fires.filter(f=>f.own&&f.lit>0).length===1));
 /* ұйқы: біреу ұйықтаса уақыт жүрмейді */
 let fp=await H(()=>{const f=G.world.fires.find(f=>f.own);return [f.x,f.z]});await tp(h,fp[0]+1.5,fp[1]);await tp(g,fp[0]-1.5,fp[1]);await S(900);
 await G_(()=>{G.askSleep();G.sleep('long')});let t0=await H(()=>G.time);await S(4000);let t1=await H(()=>G.time),tip=await G_(()=>document.querySelector('#tip').textContent);ok('one sleeper: time normal +'+(t1-t0).toFixed(1)+' | '+tip,t1-t0<8);console.log('host tip',await H(()=>document.querySelector('#tip').textContent));await T.shot(h,'s1');await T.shot(g,'s2');
 await H(()=>{G.askSleep();G.sleep('long')});t0=await H(()=>G.time);await S(5000);t1=await H(()=>G.time);ok('both sleep: time fast +'+(t1-t0).toFixed(0),t1-t0>40);await H(()=>G.wake());await G_(()=>G.wake());await S(800);
 /* кідіріс: әлем тоқтамайды */
 await H(()=>G.pause());await G_(()=>G.pause());t0=await H(()=>G.time);await S(2000);ok('host pause keeps time running',await H(()=>G.time)-t0>1);ok('who2 hidden',await H(()=>document.querySelector('#who2').hidden));await H(()=>G.resume());await G_(()=>G.resume());
 /* жыртқыш */
 await H(()=>{G.nextPack=-1;G.pa=G.player.yaw;G.nj=false});await S(2500);let n=await H(()=>G.wolves.length),m=await G_(()=>G.wolves.length);ok('wolves mirrored '+n+'/'+m,n>0&&n===m);
 let hp0=await H(()=>G.wolves[0].hp);await G_(()=>G.wolves[0].hit(30,.01));await S(900);ok('guest hit reaches host '+hp0,await H(()=>G.wolves[0].hp)===hp0-30&&await G_(()=>G.wolves[0].hp)===hp0-30);
 /* мылтықпен ату */
 await H(()=>{for(const w of G.wolves){w.pack.watch=99}});await G_(()=>G.useItem('gun'));await S(3500);
 let r=await G_(async()=>{const p=G.player,w=G.wolves.find(w=>w.alive);const x=w.pos.x-12,z=w.pos.z;p.pos.set(x,G.world.ground(x,z),z);const before=p.mag[p.weapon];await new Promise(r=>setTimeout(r,900));for(let i=0;i<3;i++){G.camYaw=Math.atan2(w.pos.x-p.pos.x,w.pos.z-p.pos.z);G.ui.in.fire=1;await new Promise(r=>setTimeout(r,1500));G.ui.in.fire=0;await new Promise(r=>setTimeout(r,700))}return [p.weapon,before,p.mag[p.weapon],w.hp]});console.log('guest shooting weapon,mag before,after,target hp',JSON.stringify(r));await T.shot(h,'s3');await T.shot(g,'s4');
 /* қонаққа тиген жара, құлау, тұрғызу */
 await H(()=>{for(const w of G.wolves)w.hit(999)});await H(()=>G.net.mates.get(1).hurt(10));await S(600);ok('guest takes damage',await G_(()=>G.player.hp<G.hpM));
 await H(()=>G.net.mates.get(1).hurt(999));await S(900);ok('guest down, game goes on',await G_(()=>G.player.dead)&&await H(()=>G.net.mates.get(1).down===1&&!G.over));await T.shot(h,'s5');
 let gp=await G_(()=>[G.player.pos.x,G.player.pos.z]);await tp(h,gp[0]+1,gp[1]);await S(900);console.log('help',await act(h,'көмектесу'));await S(900);ok('guest revived',await G_(()=>!G.player.dead&&G.player.hp>20));
 await H(()=>G.hurt(9999));await S(900);ok('host down, not over',await H(()=>G.player.dead&&!G.over)&&await G_(()=>G.net.mates.get(0).down===1));await tp(g,gp[0]+1,gp[1]);let hp=await H(()=>[G.player.pos.x,G.player.pos.z]);await tp(g,hp[0]+1,hp[1]);await S(900);console.log('ghelp',await act(g,'көмектесу'));await S(900);ok('host revived',await H(()=>!G.player.dead));
 /* бәрі құласа: ойын аяқталады */
 await H(()=>{G.net.mates.get(1).hurt(999)});await S(600);await H(()=>G.hurt(9999));await S(5000);ok('all down -> end on both',await H(()=>G.mode==='end')&&await G_(()=>G.mode==='end'));await T.shot(h,'s6');await T.shot(g,'s7');
 /* қайта бастау */
 ok('guest has no restart',await G_(()=>document.getElementById('again').hidden));await h.click('#again');for(const p of [h,g])await p.waitForFunction("G.mode==='play'&&G.net&&G.net.on&&!G.player.dead&&G.time<60",null,{timeout:60000});await S(1500);ok('restart together',await H(()=>G.net.mates.size===1)&&await G_(()=>G.net.mates.size===1&&G.player.hp===G.hpM));
 /* қонақ шығып кетеді */
 await G_(()=>G.toMenu());await S(2500);ok('host notices leave',await H(()=>G.net.mates.size===0&&G.allies.length===0&&G.mode==='play'));ok('guest at menu, cfg restored',await G_(()=>!G.net&&G.mode==='menu'));
 /* кейін қосылу */
 await g.click('#coop');await g.click('#cjoin');for(const d of code)await g.click(`[data-a="key"][data-v="${d}"]`);await g.click('#dojoin');await g.waitForFunction("G.mode==='play'&&G.net&&G.net.on",null,{timeout:60000});await S(1500);ok('late join by keypad',await H(()=>G.net.mates.size===1)&&await G_(()=>G.net.mates.size===1));
 /* иесі шығып кетеді */
 await H(()=>G.toMenu());await S(5000);ok('guest told host left',await G_(()=>!G.net&&G.mode==='menu'&&/үзілді/.test(document.querySelector('#menu').textContent)));await T.shot(g,'s8');
 console.log('errs',h.errs.length,g.errs.length);
}catch(e){console.log('FAIL',e.message.slice(0,700))}finally{await T.b.close()}})();
