const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await p.waitForFunction(()=>!!__ds.world.current.stage,null,{timeout:20000});await wait(400);
 await p.evaluate(()=>{const g=__ds.game,c=__ds.ops.call;g.data.position={x:c.x,z:c.z+1};});await wait(300);await p.keyboard.press('KeyE');await wait(900);
 await p.evaluate(r=>{const s=__ds.ops.stage;s.enter(r,{upgrades:[],rank:2,fixed:false,look:0,wall:0xf4ecdc},{client:'marisol'});},'kitchen');await wait(1000);
 console.log(await p.evaluate(()=>{const s=__ds.ops.stage,o=[];s.set.group.traverse(m=>{if(m.isMesh&&Math.abs(m.position.y-.0185)<1e-4){const t=m.material.map,d=t.image.data;let mx=0,n=0,sum=0;for(let i=3;i<d.length;i+=4){mx=Math.max(mx,d[i]);sum+=d[i];if(d[i]>60)n++;}o.push({w:t.image.width,h:t.image.height,mx,n,sum,vis:m.visible,op:m.material.opacity,pos:m.position.toArray(),fmt:t.format,type:t.type,parent:!!m.parent});}});return JSON.stringify(o);}));
 console.log(await p.evaluate(()=>{const s=__ds.ops.stage;let out='';s.set.group.traverse(m=>{if(m.isMesh&&Math.abs(m.position.y-.0185)<1e-4){const t=m.material.map,d=t.image.data,W=t.image.width,H=t.image.height;for(let j=H-1;j>=0;j-=3){let l='';for(let i=0;i<W;i+=2)l+=' .:+#'[Math.min(4,Math.floor(d[(i+j*W)*4+3]/42))];out+=l+'|\n';}}});return out;}));
 await shot('a');await p.evaluate(()=>{const s=__ds.ops.stage;s.set.group.traverse(m=>{if(m.isMesh&&Math.abs(m.position.y-.0185)<1e-4){m.material.color.set(0xff00ff);m.material.map=null;m.material.needsUpdate=true;}});});await wait(300);await shot('b');
};
