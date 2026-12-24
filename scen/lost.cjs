// the phone takes the graphics away: on foot, in the van, in a room, at the bench. Everything has to come back.
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push('PAGE '+String(e.stack||e).slice(0,400)));p.on('console',m=>{if(m.type()==='error')bad.push(m.text().slice(0,300));});
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:22,z:-8};
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();const up=()=>p.waitForFunction(()=>window.__ds&&__ds.world.current&&__ds.world.current.stage&&!document.querySelector('[role=status]'),null,{timeout:40000});await up();await wait(900);
 const say=async n=>console.log(n,await p.evaluate(()=>JSON.stringify({flat:!__ds.world.current?.rig,mode:__ds.ops.mode,ride:__ds.game.data.ride,x:+__ds.game.player.x.toFixed(1),z:+__ds.game.player.z.toFixed(1),rig:__ds.game.log.rig.paint})));
 const kill=async()=>{const t=Date.now();await p.evaluate(()=>{const g=__ds.world.current.rig.r.getContext();g.getExtension('WEBGL_lose_context').loseContext();});await wait(500);await up();await wait(1300);return Date.now()-t;};
 await p.evaluate(()=>{__ds.game.log.rig.paint='purple';__ds.game.log.rig.roof='disco';});await wait(400);await say('start');await shot('l0');
 console.log('back in',await kill(),'ms');await say('on foot');await shot('l1');
 await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.position={x:v.x,z:v.z};g.data.ride='van';g.data.angle=v.angle;});await wait(600);console.log('back in',await kill(),'ms');await say('van');await shot('l2');
 // Indoors. A job on day 12, or the garage if there is none.
 await p.evaluate(()=>{const g=__ds.game;g.data.ride='foot';const c=__ds.ops.call;g.data.position={x:c.x,z:c.z+1};});await wait(300);await p.keyboard.press('e');await wait(2600);await say('door');await shot('l3');
 console.log('back in',await kill(),'ms');await say('room');await shot('l4');
 console.log('bad',JSON.stringify([...new Set(bad)].slice(0,8)));
};
