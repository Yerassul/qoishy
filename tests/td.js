const {open}=require('./b');(async()=>{const {b,p}=await open('index.html?test',{width:844,height:390},{isMobile:true,hasTouch:true,deviceScaleFactor:1});await p.waitForFunction('window.ready',{timeout:240000});
await p.evaluate(()=>{__G.begin(0,1);for(let i=0;i<5;i++)__G.step(.033);window.L=[];for(const k of ['pointerdown','pointermove','pointerup','pointercancel','touchstart','click'])addEventListener(k,e=>L.push(k+' '+e.target.id+' '+e.pointerType),true)});
const c=await p.context().newCDPSession(p);const t=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts});
await t('touchStart',[{x:130,y:290,id:1}]);await t('touchMove',[{x:130,y:240,id:1}]);console.log(await p.evaluate(()=>[L,document.elementFromPoint(130,290)?.id,__G.ui.in.mx,__G.ui.in.my,__G.mode,innerWidth]));await p.waitForTimeout(1500);console.log(await p.evaluate(()=>[L,__G.ui.in.mx,__G.ui.in.my]));
await b.close()})()
