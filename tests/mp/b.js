const L=require('./lib.js'),S=L.sleep;
(async()=>{const T=await L.start();try{
 const {h,g:[g]}=await L.pair(T);
 const H=f=>h.evaluate(f),G_=f=>g.evaluate(f),ok=(n,v)=>console.log(v?'ok  ':'BAD ',n);
 const tp=(p,x,z)=>p.evaluate(([x,z])=>{const P=G.player;P.pos.set(x,G.world.ground(x,z),z);P.vx=P.vz=0},[x,z]);
 const act=(p,re)=>p.evaluate(re=>{const i=(G.acts||[]).findIndex(a=>new RegExp(re).test(a.t));if(i<0)return (G.acts||[]).map(a=>a.t).join(';');G.interact(i);return 'ok'},re);
 console.log('tags',await G_(()=>[...document.querySelectorAll('.tag')].map(e=>e.textContent+e.style.transform)));
 /* қонақ жүреді */
 let a=await H(()=>{const m=G.net.mates.get(1);return [m.pos.x,m.pos.z]});await G_(()=>G.ui.in.my=1);await S(2500);await G_(()=>G.ui.in.my=0);await S(700);let b=await H(()=>{const m=G.net.mates.get(1);return [m.pos.x,m.pos.z]}),c=await G_(()=>[G.player.pos.x,G.player.pos.z]);
 ok('guest walk seen by host '+Math.hypot(b[0]-a[0],b[1]-a[1]).toFixed(1)+'m, diff '+Math.hypot(b[0]-c[0],b[1]-c[1]).toFixed(2),Math.hypot(b[0]-a[0],b[1]-a[1])>1&&Math.hypot(b[0]-c[0],b[1]-c[1])<.6);
 /* артқа мінгізу */
 let hp=await H(()=>[G.horse.pos.x,G.horse.pos.z]);await tp(g,hp[0]+2,hp[1]);await S(900);console.log('invite',await act(h,'артыңа'));await S(1500);
 ok('guest sits behind',await G_(()=>G.player.mounted&&G.player.back));ok('host sees passenger',await H(()=>G.net.pas===1&&G.net.mates.get(1).mounted===2&&G.pillioned()));
 await H(()=>G.ui.in.my=1);await G_(()=>G.ui.in.mx=1);await S(2500);await T.shot(h,'h2');await T.shot(g,'g2');await H(()=>G.ui.in.my=0);await G_(()=>G.ui.in.mx=0);await S(1500);
 let d=await H(()=>[G.horse.pos.x,G.horse.pos.z,G.horse.sp]),e=await G_(()=>[G.player.pos.x,G.player.pos.z]);ok('passenger moves with horse '+Math.hypot(d[0]-e[0],d[1]-e[1]).toFixed(2)+' moved '+Math.hypot(d[0]-hp[0],d[1]-hp[1]).toFixed(1),Math.hypot(d[0]-e[0],d[1]-e[1])<1&&Math.hypot(d[0]-hp[0],d[1]-hp[1])>4);
 console.log('off',await act(g,'Аттан түсу'));await S(1200);ok('passenger got off',await H(()=>G.net.pas===null&&G.net.mates.get(1).mounted===0&&G.player.mounted));
 /* қонақ тізгінде */
 console.log('hoff',await act(h,'Аттан түсу'));await S(1200);hp=await H(()=>[G.horse.pos.x,G.horse.pos.z]);await tp(g,hp[0]+1.6,hp[1]);await S(900);console.log('mount',await act(g,'Атқа міну'));await S(1500);
 ok('guest rides',await G_(()=>G.player.mounted&&!G.player.back)&&await H(()=>G.net.rider===1));ok('host cannot mount',await H(()=>!(G.acts||[]).some(a=>a.t==='Атқа міну')));
 await G_(()=>G.ui.in.my=1);await S(3000);await G_(()=>G.ui.in.my=0);await S(2000);d=await H(()=>[G.horse.pos.x,G.horse.pos.z]);e=await G_(()=>[G.horse.pos.x,G.horse.pos.z]);ok('host horse follows guest '+Math.hypot(d[0]-e[0],d[1]-e[1]).toFixed(2)+' moved '+Math.hypot(d[0]-hp[0],d[1]-hp[1]).toFixed(1),Math.hypot(d[0]-e[0],d[1]-e[1])<.8&&Math.hypot(d[0]-hp[0],d[1]-hp[1])>5);
 await tp(h,d[0]+2,d[1]);await S(900);console.log('ginvite',await act(g,'артыңа'));await S(1500);ok('host sits behind guest',await H(()=>G.player.mounted&&G.player.back&&G.net.pas===0&&G.net.rider===1));await T.shot(h,'h3');await T.shot(g,'g3');
 console.log('hoff2',await act(h,'Аттан түсу'));await S(1200);console.log('goff',await act(g,'Аттан түсу'));await S(1200);ok('both on foot',await H(()=>!G.player.mounted&&G.net.rider===null&&G.net.pas===null));
 await S(2500);d=await H(()=>[G.horse.pos.x,G.horse.pos.z]);ok('horse stays near guest',await H(()=>G.horse.pos.distanceTo(G.net.mates.get(1).pos)<9&&G.net.owner===1));
 /* қой көтеру */
 let s=await H(()=>{const s=G.sheep[2];return [s.pos.x,s.pos.z]});await tp(g,s[0]+.8,s[1]);await S(900);console.log('lift',await act(g,'иыққа'));await S(1500);
 ok('guest carries',await G_(()=>!!G.player.sheep&&G.player.sheep.sh===2)&&await H(()=>G.sheep.some(s=>s.sh===2&&s.carried&&s.pos.distanceTo(G.net.mates.get(1).pos)<1)));await T.shot(h,'h4');
 console.log('drop',await act(g,'түсіру'));await S(1500);ok('dropped',await H(()=>!G.sheep.some(s=>s.carried))&&await G_(()=>!G.player.sheep&&!G.sheep.some(s=>s.carried)));
 /* қамшы */
 await H(()=>G.sheep.forEach(s=>s.exc=0));await G_(()=>{const s=G.sheep.find(s=>s.free),p=G.player;p.yaw=G.camYaw=Math.atan2(s.pos.x-p.pos.x,s.pos.z-p.pos.z);G.whip()});await S(1800);ok('guest whip drives sheep on host',await H(()=>G.sheep.some(s=>s.exc>.2)));
 console.log('errs',h.errs.length,g.errs.length);
}catch(e){console.log('FAIL',e.message.slice(0,500))}finally{await T.b.close()}})();
