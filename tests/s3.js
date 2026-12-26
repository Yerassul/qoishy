const {go}=require('./sheet');const S=Math.PI/2;(async()=>{const a=process.argv[2];
if(a=='1')await go(0,0,[['run',[S,4.2,1.1],'G.mv={x:0,y:1,run:true};run(50)',2],['runb',[2.6,4.4,1.5],'',3,4],['draw',[2.5,3.6,1.4,1.1],'G.mv={x:0,y:0};run(30);G.swap()',2,8]]);
if(a=='2')await go(0,0,[['aim',[2.3,3.2,1.5,1.2],'G.equip("rifle",true);G.mv={x:0,y:0,aim:true};run(25)',2,4],['aims',[-S,3.2,1.5,1.2],'',2,4],['aimw',[-S,4.2,1.1],'G.mv={x:0,y:1,aim:true};run(20)',4,4],['aiml',[Math.PI,4.2,1.1],'G.mv={x:1,y:0,aim:true};run(20)',4,4],['gal',null,'',1,1]]);
if(a=='3'){const {open}=require('./b');const {b,p}=await open('index.html?test',{width:1280,height:720});await p.waitForFunction('window.ready',{timeout:240000});await p.evaluate(()=>__G.begin(0,0));const sh=async(n,js)=>{const r=await p.evaluate(js);if(r)console.log(n,r);await p.evaluate(()=>__G.render());await p.screenshot({path:n+'.jpg',type:'jpeg',quality:85})};
await p.evaluate(()=>{window.run=(n,d=1/30)=>{for(let i=0;i<n;i++)__G.step(d)};__G.tut=9;__G.atmos.stT=999;__G.time=600;__G.atmos.force=1});
await sh('k1','run(40)');await sh('k2',`(()=>{const G=__G;G.nextPack=0;let n=0;while(!G.wolves.some(w=>w.st=='ring')&&n++<700)G.step(.033);run(40);G.swap();run(20);const w=G.wolves[0];return w.pos.distanceTo(G.player.pos).toFixed(1)})()`);
await sh('k3',`(()=>{const G=__G,w=G.near(60);G.camYaw=Math.atan2(w.pos.x-G.player.pos.x,w.pos.z-G.player.pos.z)+.2;G.ui.in.aim=1;run(14);return JSON.stringify([G.hot,!!G.lock,G.player.spr,w.pos.distanceTo(G.player.pos)])})()`);
await sh('k4',`(()=>{const G=__G;run(6);G.ui.in.fire=1;let n=0;while(!G.shots&&n++<30)G.step(.016);G.step(.016);G.ui.in.fire=0;return JSON.stringify([n,G.hitM,G.shots,G.kp])})()`);await b.close()}
})()
