// a pretend controller on the board: X pushes, the right stick crouches, pops, flips and grabs
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e).slice(0,300)));
 await p.addInitScript(()=>{const b=()=>({pressed:false,value:0,touched:false});window.__pad={connected:true,mapping:'standard',id:'Pretend Pad',index:0,axes:[0,0,0,0],buttons:Array.from({length:17},b),timestamp:0};navigator.getGamepads=()=>[window.__pad];});
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,{ride:'skate',position:{x:-14,z:24},angle:Math.PI/2});
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','on');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('[aria-label="Skating gestures"]'),null,{timeout:60000});await wait(900);
 const st=async n=>console.log(n.padEnd(16),await p.evaluate(()=>{const g=__ds.game,s=g.skate;return JSON.stringify({x:+g.player.x.toFixed(1),z:+g.player.z.toFixed(1),v:+g.speed.toFixed(1),ride:g.data.ride,air:s.airborne,title:s.airborne?s.title:'',crouch:s.charging,grab:s.grabbing,manual:s.manual,names:s.names,panel:document.querySelector('[role=dialog][aria-modal=true] h2')?.textContent||''});}));
 const place=v=>p.evaluate(v=>{const g=__ds.game;g.stop();g.skate.clear();g.jump=0;g.data.position={x:-14,z:24};g.data.angle=Math.PI/2;g.look=Math.PI/2;g.speed=v;},v);
 const ax=(...a)=>p.evaluate(a=>{window.__pad.axes=a;},a),tap=async(i,ms=90)=>{await p.evaluate(i=>{const b=window.__pad.buttons[i];b.pressed=true;b.value=1;},i);await wait(ms);await p.evaluate(i=>{const b=window.__pad.buttons[i];b.pressed=false;b.value=0;},i);await wait(60);};
 const land=()=>p.waitForFunction(()=>!__ds.game.skate.airborne,null,{polling:'raf',timeout:5000}).catch(()=>{});
 await place(0);await tap(2);await wait(700);await st('X push');
 await place(5);await ax(0,0,0,1);await wait(420);await st('stick down');await ax(0,0,0,0);await wait(16);await ax(0,0,0,-1);await wait(120);await st('flick up');await ax(0,0,0,0);await land();await st('landed');
 await place(5);await ax(0,0,0,1);await wait(420);await ax(0,0,-1,0);await wait(100);await st('down, left');await ax(0,0,0,0);await land();await st('landed');
 await place(5);await tap(0,380);await wait(80);await st('A held');await ax(0,0,1,0);await wait(320);await st('stick right');await ax(0,0,0,0);await land();await st('landed');
 await place(5);await tap(0,380);await wait(60);await p.evaluate(()=>{const b=window.__pad.buttons[7];b.pressed=true;b.value=1;});await wait(300);await st('RT grab');await p.evaluate(()=>{const b=window.__pad.buttons[7];b.pressed=false;b.value=0;});await land();await st('landed');
 await place(6);await tap(4);await wait(200);await st('LB manual');await tap(4);await wait(100);await st('LB again');
 await tap(5);await wait(400);await st('RB off');await tap(5);await wait(400);await st('RB on');
 console.log('bad',JSON.stringify(bad));
};
