const L=require('./lib.js'),S=L.sleep;
(async()=>{const T=await L.start();try{
 const mk=async tag=>{const p=await T.page(tag,'&nosrv');await p.evaluate(()=>{navigator.mediaDevices.getUserMedia=async()=>{const cv=document.createElement('canvas');cv.width=cv.height=640;const g=cv.getContext('2d');g.fillStyle='#888';g.fillRect(0,0,640,640);const iv=setInterval(async()=>{const u=await window.peerQR();if(u){const im=new Image();im.src=u;await im.decode();g.fillStyle='#fff';g.fillRect(0,0,640,640);g.drawImage(im,60,60,520,520)}else{g.fillStyle='#888';g.fillRect(0,0,640,640)}},200);const s=cv.captureStream(10);s.getTracks()[0].addEventListener('ended',()=>clearInterval(iv));window.camOpened=(window.camOpened||0)+1;return s}});return p};
 const h=await mk('H'),gs=[await mk('G1'),await mk('G2')];let cur=gs[0];
 await h.exposeFunction('peerQR',()=>cur.evaluate(()=>document.querySelector('#offqr')?.src||null));for(const g of gs)await g.exposeFunction('peerQR',()=>h.evaluate(()=>document.querySelector('#offqr')?.src||null));
 /* серверсіз: ?peer порты жоқ жерге бағытталады */
 for(const p of [h,...gs])await p.evaluate(()=>history.replaceState(0,'','?test&peer=9555'));
 const ok=(n,v)=>console.log(v?'ok  ':'BAD ',n);
 await h.click('#coop');await h.click('#chost');for(let i=0;i<6&&!(await h.$('#offinvite'));i++){await h.click('#next');await S(300)}await S(3000);
 ok('lobby works without server',await h.evaluate(()=>/QR арқылы қос/.test(document.querySelector('#menu').textContent)&&!!document.querySelector('#begin')));await T.shot(h,'o1');
 for(const [i,g] of gs.entries()){cur=g;await h.click('#offinvite');await h.waitForSelector('#offqr',{timeout:15000});if(!i)await T.shot(h,'o2');const len=await h.evaluate(()=>G.ui.menu.off.inv.code.length);if(!i)console.log('offer chars',len,await h.evaluate(()=>G.ui.menu.off.inv.code));
  await g.click('#coop');await g.click('#cjoin');await g.click('#offjoin');await g.waitForSelector('#offqr',{timeout:20000});if(!i)await T.shot(g,'o3');await h.click('#offscan');await S(150);if(!i)await T.shot(h,'o4').catch(()=>{});
  await g.waitForFunction("G.ui.menu.p==='wait'",null,{timeout:30000});await h.waitForFunction(n=>G.ui.menu.p==='lobby'&&G.lobby.players.size===n,i+2,{timeout:15000});ok('guest '+(i+1)+' paired by QR',true)}
 await T.shot(h,'o5');await h.click('#begin');for(const p of [h,...gs])await p.waitForFunction("G.net&&G.net.on&&G.mode==='play'",null,{timeout:90000});await S(2000);
 const a=await gs[0].evaluate(()=>{const P=G.player;G.ui.in.my=1;return [P.pos.x,P.pos.z]});await S(2000);await gs[0].evaluate(()=>G.ui.in.my=0);await S(700);const b=await h.evaluate(()=>{const m=G.net.mates.get(1);return [m.pos.x,m.pos.z]});ok('playing offline: host sees guest move '+Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(1),Math.hypot(b[0]-a[0],b[1]-a[1])>1);
 ok('sheep in sync',await (async()=>{const x=await h.evaluate(()=>G.sheep.map(s=>[s.pos.x,s.pos.z])),y=await gs[1].evaluate(()=>G.sheep.map(s=>[s.pos.x,s.pos.z]));return x.every((q,i)=>Math.hypot(q[0]-y[i][0],q[1]-y[i][1])<1.5)})());
 await gs[1].evaluate(()=>G.toMenu());await S(2500);ok('leave noticed',await h.evaluate(()=>G.net.mates.size===1));
 console.log('errs',h.errs.length,gs[0].errs.length,gs[1].errs.length);
}catch(e){console.log('FAIL',e.message.slice(0,700))}finally{await T.b.close()}})();
