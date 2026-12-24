// The camera: open it, pose, drag, change the light, take one, look at the print. SPOT="x,z,a" MODE=foot|air|van|boat
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8')),[x,z,a]=(process.env.SPOT||'22,-8,0').split(',').map(Number),MODE=process.env.MODE||'foot';
 save.ride=MODE==='van'?'van':'foot';save.position={x,z};save.angle=a;if(MODE==='van')save.van={x,z,angle:a};
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);
 await p.evaluate(h=>{__ds.game.hour=h;},+(process.env.HOUR||16.5));
 if(MODE==='air'){await p.getByRole('button',{name:'Skate'}).click();await wait(500);await p.evaluate(()=>{const g=__ds.game;g.speed=9;});
  await p.keyboard.down('KeyW');await wait(1300);await p.keyboard.press('KeyK');await wait(+(process.env.WAITAIR||330));await p.keyboard.press('KeyP');await p.keyboard.up('KeyW');await wait(300);console.log('air',await p.evaluate(()=>[__ds.game.jump,__ds.game.skate.airborne,__ds.game.data.ride]));}
 else await p.keyboard.press('KeyP');
 await wait(350);await shot('a0');await p.getByRole('button',{name:/^Camera/}).click();await wait(1500);await shot('a1');
 const chip=n=>p.getByRole('button',{name:n,exact:true}).click({timeout:1500}).catch(()=>console.log('no pose',n));
 if(MODE==='foot')await chip('Full send');
 const drag=async(dx,dy)=>{await p.mouse.move(W/2,H*.42);await p.mouse.down();for(let i=1;i<=8;i++){await p.mouse.move(W/2+dx*i/8,H*.42+dy*i/8);await wait(16);}await p.mouse.up();};
 await drag(+(process.env.DX||120),+(process.env.DY||-26));await wait(900);await shot('a2');
 if(process.env.SUN){await p.evaluate(h=>{const i=document.querySelector('input[type=range]');i.value=h;i.dispatchEvent(new Event('input',{bubbles:true}));},process.env.SUN);await wait(1300);await shot('a3');}
 console.log(JSON.stringify(await p.evaluate(()=>__ds.game.camera)));
 await p.getByRole('button',{name:'Take the picture'}).click();await wait(160);await shot('a4');await wait(1200);await shot('a5');
 const b=await p.evaluate(async()=>{const i=document.querySelector('img[alt^=Postcard]');if(!i)return null;const r=await(await fetch(i.src)).arrayBuffer(),u=new Uint8Array(r);let s='';for(let k=0;k<u.length;k+=8192)s+=String.fromCharCode(...u.subarray(k,k+8192));return {b:btoa(s),w:i.naturalWidth,h:i.naturalHeight};});
 if(b){fs.writeFileSync((process.env.OUT||'out')+'/print.jpg',Buffer.from(b.b,'base64'));console.log('print',b.w,b.h,Math.round(b.b.length*.75/1024)+'KB');}else console.log('NO PRINT');
 await p.getByRole('button',{name:'Done'}).click();await wait(1200);await shot('a6');console.log('after',await p.evaluate(()=>[__ds.game.camera,__ds.world.current.rig.camera.view?.enabled,__ds.game.jump,__ds.game.speed]));
};
