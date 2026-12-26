const {open,save}=require('./b');(async()=>{const {b,p}=await open('index.html?test',{width:1280,height:720});await p.waitForFunction('window.ready',{timeout:240000});
const shot=async(n)=>{await p.evaluate(()=>{__G.render()});await p.screenshot({path:n,type:'jpeg',quality:85,timeout:120000})};
console.log(await p.evaluate(()=>{const t=performance.now();for(let i=0;i<40;i++)__G.step(.033);return performance.now()-t}));await shot('s_menu.jpg');
for(const i of [0]){await p.evaluate(i=>__G.begin(i,0),i);console.log(await p.evaluate(()=>{const t=performance.now();for(let i=0;i<60;i++)__G.step(.033);return (performance.now()-t)/60}));await shot('s_start.jpg');
await p.evaluate(()=>{__G.time=300;for(let i=0;i<30;i++)__G.step(.033)});await shot('s_night.jpg');}
await b.close()})()
