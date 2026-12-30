const L=require('./lib.js'),S=L.sleep,{spawn}=require('child_process');
(async()=>{const srv=spawn('node',['-e',require('fs').readFileSync('/home/user/t/srv.js','utf8').replace('8123','8137')]);await S(800);const T=await L.start();try{
 const c=await T.b.newContext({viewport:{width:960,height:540}}),p=await c.newPage();p.on('pageerror',e=>console.log('[ERR]',e.message));
 await p.goto('http://localhost:8137/index.html?sw');await p.waitForFunction('window.ready',{timeout:90000});await p.waitForFunction('window.__G.saved',null,{timeout:90000});
 console.log('cached',await p.evaluate(async()=>{const k=await caches.keys(),c=await caches.open(k[0]);return [k,(await c.keys()).length]}));await p.screenshot({path:'p1.jpg',type:'jpeg'});
 srv.kill();await S(1000);await c.setOffline(true);let t=Date.now();await p.reload();await p.waitForFunction('window.ready',{timeout:90000});console.log('ok   opened with server gone and offline in',((Date.now()-t)/1000).toFixed(1),'s');
 await p.click('#new');for(let i=0;i<6&&!(await p.evaluate(()=>__G.mode==='play'));i++){if(await p.$('#next'))await p.click('#next');await S(500)}await p.waitForFunction("__G.mode==='play'",null,{timeout:90000});await S(3000);console.log('ok   single game runs offline');await p.screenshot({path:'p2.jpg',type:'jpeg'});
 await p.goto('http://localhost:8137/?sw&room=1234');await p.waitForFunction('window.ready',{timeout:90000});console.log(await p.evaluate(()=>__G.ui.menu.p+' '+__G.ui.menu.code));
}catch(e){console.log('FAIL',e.message.slice(0,500))}finally{await T.b.close();srv.kill()}})();
