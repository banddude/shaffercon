// a look at N snowmen (or any junk kind, K=gnome) where they stand
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:29,z:-6};save.angle=1.2;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(700);
 const S=+(process.env.FROM||0),N=+(process.env.N||16),K=process.env.K||'snowman';
 const list=await p.evaluate(k=>{const g=__ds.game;Object.defineProperty(g,'rain',{get:()=>0,configurable:true});g.hour=15;let all=null;__ds.world.current.rig.scene.traverse(o=>{if(o.userData.all)all=o.userData.all;});return all.filter(t=>t.k===k).map(t=>[t.x,t.z,t.yaw]);},K);
 console.log(list.length);await p.addStyleTag({content:'[class*=hud],[class*=stick],[class*=touch],nav,header{opacity:0!important}'});
 for(let i=0;i<N&&S+i<list.length;i++){const [x,z,a]=list[S+i];await p.evaluate(([x,z,a])=>{const g=__ds.game,q=g.where?0:0;g.data.position={x:x+Math.sin(a+.75)*2.1,z:z+Math.cos(a+.75)*2.1};g.data.angle=a+Math.PI+.75;g.look=-a+.1;g.tilt=-.02;g.zoom=.85;g.swung=0;},[x,z,a]);await wait(850);await shot('n'+String(i).padStart(2,'0'));}
 console.log('bad',JSON.stringify(bad));
};
