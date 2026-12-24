// every room, every coat of paint: can you walk to every spot and every person?
module.exports=async({p,url,wait})=>{
 await p.goto(url);await wait(300);await p.getByRole('button',{name:'Play now'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&__ds.ops.mode==='site',null,{timeout:90000});
 const out=await p.evaluate(()=>{
  const st=__ds.world.current.stage,bad=[],info=[];const rooms=['garage','bath','hall','laundry','kitchen','taqueria','driveway','yard','larrys','study','hq','lights','office','roof'];
  for(const room of rooms)for(const fixed of [false,true])for(const look of [0,1,2,3]){
   try{st.enter(room,{upgrades:['coffee','ramp','desk','laser','driver','meter','neon'],rank:4,fixed,look},{client:'nana',parrot:look===2});}catch(e){if(look===0&&!fixed)info.push(room+' '+e.message.slice(0,60));continue;}
   const f=st.floor,s=st.set,id=room+(fixed?'+':'')+look;
   const walk=(a,b)=>{const r=f.route(a[0],a[1],b[0],b[1],.30);const e=r[r.length-1]||a;return Math.hypot(e[0]-b[0],e[1]-b[1]);};
   const start=[st.x,st.z];if(f.at(...start)<.28)bad.push(id+' start '+f.at(...start).toFixed(2));
   for(const [k,q] of Object.entries(s.spots)){const d=walk(start,q.stand);if(d>.3)bad.push(id+' '+k+' off by '+d.toFixed(2));const l=Math.min(Math.hypot(q.stand[0]-q.look[0],q.stand[1]-q.look[2]));if(l>1.9)bad.push(id+' '+k+' stands '+l.toFixed(1)+' away');}
   const e=walk(start,s.exit);if(e>.6)bad.push(id+' exit off by '+e.toFixed(2));
   for(const a of st.cast.values()){const d=walk(start,[a.x+Math.sin(a.yaw)*.95,a.z+Math.cos(a.yaw)*.95]);if(d>.7)bad.push(id+' '+a.id+' off by '+d.toFixed(2));}
   if(look===0)info.push(id+' ok '+Object.keys(s.spots).length);
  }
  return {bad,info};});
 console.log(out.info.join(' | '));console.log('PROBLEMS',out.bad.length,'\n'+[...new Set(out.bad)].join('\n'));
};
