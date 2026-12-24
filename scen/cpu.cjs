// what a frame costs in script, by function. RIDE=foot|van|skate  TREE=1 for the call tree
const fs=require('fs');
module.exports=async({p,ctx,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=60;save.position={x:22,z:-8};save.angle=1.57;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(3000);
 const ride=process.env.RIDE||'foot';await p.evaluate(r=>{const g=__ds.game;if(r==='van'){const v=g.data.van;g.data.ride='van';g.data.position={x:v.x,z:v.z};g.data.angle=v.angle;g.wheel.place(v.x,v.z,v.angle);}else g.data.ride=r;window.__n=0;const f=()=>{window.__n++;requestAnimationFrame(f);};requestAnimationFrame(f);},ride);
 const c=await ctx.newCDPSession(p);await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:200});
 await p.keyboard.down('KeyW');await wait(600);const n0=await p.evaluate(()=>window.__n);await c.send('Profiler.start');
 for(let i=0;i<8;i++){await p.keyboard.down(i%2?'KeyA':'KeyD');await wait(330);await p.keyboard.up(i%2?'KeyA':'KeyD');await wait(420);}
 const {profile}=await c.send('Profiler.stop');const n=(await p.evaluate(()=>window.__n))-n0;await p.keyboard.up('KeyW');
 const by=new Map(profile.nodes.map(q=>[q.id,q])),self=new Map();profile.samples.forEach((s,i)=>self.set(s,(self.get(s)||0)+profile.timeDeltas[i]/1000));
 const parent=new Map();for(const q of profile.nodes)for(const k of q.children||[])parent.set(k,q.id);
 const label=q=>(q.callFrame.functionName||'(anon)')+':'+q.callFrame.lineNumber,S={},I={};let idle=0,all=0;
 for(const [id,ms] of self){const q=by.get(id);if(/idle|program/.test(q.callFrame.functionName)){idle+=ms;continue;}all+=ms;S[label(q)]=(S[label(q)]||0)+ms;const seen=new Set();for(let k=id;k;k=parent.get(k)){const l=label(by.get(k));if(!seen.has(l)){seen.add(l);I[l]=(I[l]||0)+ms;}}}
 const top=(o,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k).map(([l,v])=>(v/n).toFixed(2).padStart(6)+' '+l).join('\n');
 console.log(ride,n,'frames, script ms per frame',(all/n).toFixed(2));console.log('SELF\n'+top(S,30)+'\nWITH CHILDREN\n'+top(I,46));
};
