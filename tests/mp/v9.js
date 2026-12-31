const {chromium}=require('playwright-core'),S=ms=>new Promise(r=>setTimeout(r,ms));
(async()=>{const b=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--use-angle=swiftshader','--use-gl=angle','--enable-unsafe-swiftshader','--ignore-gpu-blocklist']});const p=await b.newPage({viewport:{width:926,height:428},isMobile:true,hasTouch:true,deviceScaleFactor:1});p.on('pageerror',e=>console.log('[e]',e.stack.slice(0,600)));
await p.goto('http://localhost:8123/index.html?test');await p.waitForFunction('window.ready',{timeout:90000});const ok=(c,t)=>console.log(c?'ok  ':'BAD ',t);
await p.evaluate(async()=>{window.G=__G;window.st=n=>{for(let i=0;i<n;i++)G.step(1/20)};await G.begin(0,0,{...G.cfg,mode:'duo',storm:0,hero:'aibek',gun:'rifle',m:0,diff:1,n:10},0);st(40)});
const a=await p.evaluate(()=>({inv:G.player.inv.ammo,mag:G.player.mag.rifle,re:G.reTime}));ok(a.mag===5&&a.inv===44,'rifle start '+JSON.stringify(a));
// қайта оқтау уақыты
for(const [h,t] of [['aibek',2],['mergen',1],['ata',2.5],['aru',2]]){const r=await p.evaluate(h=>{G.cfg.hero=h;G.stats();const P=G.player;G.equip('rifle',true);P.mag.rifle=1;P.inv.ammo=20;P.reT=0;G.reload();let n=0;while(P.reT>0&&n<200){G.step(.05);n++}return [n*.05,P.mag.rifle,P.inv.ammo]},h);ok(Math.abs(r[0]-t)<.15&&r[1]===5&&r[2]===16,h+' reload '+r.join(' '))}
await p.evaluate(()=>{G.cfg.hero='aibek';G.stats();G.player.inv.ammo=44;const P=G.player,A=G.allies[0];A.pos.set(P.pos.x+2,P.pos.y,P.pos.z+1);st(2);G.render();G.ui.hud(G)});
await p.screenshot({path:'v9hud.jpg',type:'jpeg'});
const acts=await p.evaluate(()=>[...document.querySelectorAll('#acts button')].map(b=>b.textContent));ok(acts.some(t=>t.includes('зат беру')),'give action '+acts.join(' | '));
const i=acts.findIndex(t=>t.includes('зат беру'));await p.tap(`#acts button[data-i="${i}"]`);await p.evaluate(()=>{G.ui.hud(G)});await S(200);await p.screenshot({path:'v9give.jpg',type:'jpeg'});
const inv=()=>p.evaluate(()=>({...G.player.inv,bag:{...G.allies[0].bag}}));const x=await inv();await p.tap('#give [data-g="ammo"]');await p.tap('#give [data-g="med"]');let y=await inv();ok(y.ammo===x.ammo-5&&y.bag.ammo===x.bag.ammo+1&&y.med===x.med-1&&y.bag.med===x.bag.med+1,'gave mag and med '+JSON.stringify([y.ammo,y.bag.ammo,y.med,y.bag.med]));
await p.tap('#give [data-t="ammo"]');await p.tap('#give [data-t="meat"]');let z=await inv();ok(z.ammo===y.ammo+5&&z.meat===y.meat+1,'took mag and meat');await p.tap('#gx');ok(await p.evaluate(()=>document.getElementById('give').hidden),'panel closes');
await p.tap('#bb');await S(600);await p.screenshot({path:'v9bag.jpg',type:'jpeg'});await p.evaluate(()=>G.ui.bag(false));
// ойын ішінде графика мен кейіпкер жабық
await p.tap('#bp');await S(300);await p.tap('#pset');await S(200);await p.tap('[data-t="2"]');await S(200);await p.screenshot({path:'v9opt.jpg',type:'jpeg'});ok(await p.evaluate(()=>[...document.querySelectorAll('#oset [data-k="q"] button,#oset [data-k="sh"] button')].every(b=>b.disabled)),'graphics locked in game');await p.tap('#oback');
await p.tap('#who2');await S(400);await p.screenshot({path:'v9hero.jpg',type:'jpeg'});ok(await p.evaluate(()=>document.querySelectorAll('.hc').length===1),'only own hero in game');await p.tap('[data-a="back"]');await p.tap('#res');
await p.tap('#face');await S(400);ok(await p.evaluate(()=>G.mode==='pause'&&document.querySelectorAll('.hc').length===1),'face opens stats only');await p.tap('[data-a="back"]');
await p.evaluate(()=>G.toMenu());await p.waitForFunction("G.mode==='menu'",null,{timeout:90000});await p.tap('#who');await S(300);await p.screenshot({path:'v9menu.jpg',type:'jpeg'});ok(await p.evaluate(()=>document.querySelectorAll('.hc').length===8),'menu shows all heroes');await p.tap('[data-a="back"]');
await p.evaluate(()=>G.ui.options('menu'));await p.tap('[data-t="2"]');ok(await p.evaluate(()=>![...document.querySelectorAll('#oset [data-k="q"] button')].some(b=>b.disabled)),'graphics open in menu');
await b.close()})().catch(e=>{console.log('FAIL',e.message.slice(0,500));process.exit(1)});
