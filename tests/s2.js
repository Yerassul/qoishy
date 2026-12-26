const {go}=require('./sheet');const S=Math.PI/2;(async()=>{const a=process.argv[2];
if(a=='1')await go(0,0,[['idle',[2.4,3.8,1.4],'',10,4],['walk',[S,4.2,1.1],'G.mv={x:0,y:1};run(40)',2],['run',[S,4.2,1.1],'G.mv={x:0,y:1,run:true};run(50)',2],['runb',[2.6,4.4,1.5],'',3,4],['jogg',[S,4.2,1.1],'G.mv={x:0,y:1};G.equip("rifle",true);run(50)',3,4]]);
if(a=='2')await go(0,1,[['trot',[S,7,1.6,1.2],'run(20);G.mv={x:0,y:1};run(80)',2,4],['gal',[S,7,1.6,1.2],'G.mv={x:0,y:1,run:true};run(170);return G.horse.sp',2],['bst',[S,7,1.6,1.2],'G.whip();run(50);return G.horse.sp',2,4],['galc',null,'',4,3]]);
if(a=='3')await go(0,0,[['draw',[2.5,3.6,1.4,1.1],'G.swap()',3,8],['aim',[2.3,3.2,1.5,1.2],'G.mv={x:0,y:0,aim:true};run(25)',2,4],['aimf',[.6,3.2,1.5,1.2],'',2,4],['fire',[-S,3.2,1.5,1.2],'G.mv={x:0,y:0,aim:true};G.attack();',1,4],['rel',[-S*.7,3,1.5,1.25],'',5,8]]);
if(a=='4')await go(0,0,[['aimc',null,'G.equip("rifle",true);G.mv={x:0,y:0,aim:true};run(25)',2,2],['sg',[-S*.7,3,1.5,1.25],'G.equip("shotgun",true);P.mag.shotgun=0;run(3)',6,12]]);
if(a=='5')await go(0,1,[['mnt',[S*.9,6,1.7,1.2],'P.time=5;G.time=9;run(10);G.mount(false);',4,8],['mnt2',[S*.9,6,1.7,1.2],'run(20);G.mount(true)',3,8],['rear',[S,6.5,1.7,1.4],'G.horse.rt=1.3',5,8]]);
})()
