const {go}=require('./sheet');const S=Math.PI/2;(async()=>{const a=process.argv[2];
if(a=='1')await go(0,0,[['walk',[S,4.6,1.1],'G.mv={x:0,y:1};run(40)',2],['run',[S,4.6,1.1],'G.mv={x:0,y:1,run:true};run(40)',2],['aim',[2.3,3.4,1.3,1.1],'G.mv={x:0,y:0,aim:true};run(20)',4,4],['aimf',[.5,3.4,1.3,1.1],'',4,4]]);
if(a=='2')await go(0,1,[['trot',[S,7.5,1.6,1.2],'G.mv={x:0,y:1};run(80)',2],['gal',[S,7.5,1.6,1.2],'G.mv={x:0,y:1,run:true};run(150)',2],['galc',null,'',4,3]]);
})()
