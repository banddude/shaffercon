// a pretend Xbox controller: walk, look, jump, board, van, honk, camera, menus
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e).slice(0,300)));
 await p.addInitScript(()=>{const b=()=>({pressed:false,value:0,touched:false});window.__pad={connected:true,mapping:'standard',id:'Pretend Pad',index:0,axes:[0,0,0,0],buttons:Array.from({length:17},b),timestamp:0};navigator.getGamepads=()=>[window.__pad];});
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=45;save.position={x:22,z:-8};save.angle=1.57;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 await p.evaluate(()=>{window.__log=[];for(const t of ['keydown','keyup'])window.addEventListener(t,e=>window.__log.push(t.slice(3)+' '+e.code+' j'+__ds.game.jump.toFixed(2)+' '+__ds.game.data.ride),true);});
 const st=async n=>console.log(n.padEnd(14),await p.evaluate(()=>{const g=__ds.game;return JSON.stringify({x:+g.player.x.toFixed(1),z:+g.player.z.toFixed(1),look:+g.look.toFixed(2),ride:g.data.ride,jump:+g.jump.toFixed(2),sp:+g.speed.toFixed(1),panel:document.querySelector('[role=dialog]')?.textContent.slice(0,40)||'',log:window.__log.splice(0),focus:(document.activeElement?.getAttribute('aria-label')||document.activeElement?.textContent||'').slice(0,24)});}));
 const ax=(...a)=>p.evaluate(a=>{window.__pad.axes=a;},a),tap=async(i,ms=90)=>{await p.evaluate(i=>{const b=window.__pad.buttons[i];b.pressed=true;b.value=1;},i);await wait(ms);await p.evaluate(i=>{const b=window.__pad.buttons[i];b.pressed=false;b.value=0;},i);await wait(120);};
 await st('start');await ax(0,-1,0,0);await wait(900);await st('stick up');await ax(0,0,1,0);await wait(500);await st('look right');await ax(0,0,0,0);await tap(0,60);await st('A jump');await wait(700);
 await tap(5);await wait(500);await st('RB board');await ax(0,-1,0,0);await wait(700);await ax(0,0,0,0);await tap(0,60);await wait(100);await st('A ollie');await wait(900);await tap(5);await wait(400);await st('RB off');
 await tap(3);await wait(700);await st('Y van');await p.evaluate(()=>{const g=__ds.game;if(!g.driving&&g.canBoard)g.toggleRide();});await wait(300);await ax(0,-1,0,0);await wait(900);await st('drive');await tap(6);await ax(0,0,0,0);await wait(500);await tap(3);await wait(500);await st('Y park');
 await tap(9);await wait(500);await st('Start');await tap(13);await st('down');await tap(13);await st('down');await tap(1);await wait(500);await st('B back');await tap(8);await wait(600);await st('View map');await tap(8);await wait(400);await tap(4);await wait(700);await st('LB camera');await shot('p0');await tap(1);await wait(400);await st('B out');
 console.log('bad',JSON.stringify(bad));
};
