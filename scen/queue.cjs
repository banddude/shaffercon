// when does each shader really finish, and when is it first used
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,{ride:process.env.RIDE||'skate',position:{x:10,z:-11},angle:Math.PI/2});
 await p.addInitScript(n=>{const P=WebGL2RenderingContext.prototype;window.__P=[];const L=P.linkProgram,U=P.useProgram,S=P.shaderSource,G=P.getProgramParameter;const mark=new WeakMap();
  if(n)P.shaderSource=function(s,src){if(/pc_fragColor|gl_FragColor/.test(src)){const i=src.lastIndexOf('}');src=src.slice(0,i)+' '+(/pc_fragColor/.test(src)?'pc_fragColor':'gl_FragColor')+'.a+='+n+';\n'+src.slice(i);}return S.call(this,s,src);};
  P.linkProgram=function(p){const r=L.call(this,p);const o={p,gl:this,at:performance.now(),done:0,use:0};mark.set(p,o);__P.push(o);return r;};
  P.useProgram=function(p){const o=p&&mark.get(p);if(o&&!o.use)o.use=performance.now();return U.call(this,p);};
  const f=()=>{for(const o of __P)if(!o.done){try{if(G.call(o.gl,o.p,0x91B1))o.done=performance.now();}catch{o.done=-1;}}setTimeout(f,30);};setTimeout(f,30);window.__ext=0;},process.env.COLD?((1+Math.random())*1e-7).toExponential(8):'');
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(300);const t0=Date.now();await p.getByRole('button',{name:'Continue'}).click();
 await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]')&&document.querySelector('[class*=stick]'),null,{timeout:60000});console.log('city after',Date.now()-t0,'ms');const ready=await p.evaluate(()=>performance.now());
 await wait(+(process.env.HOLD||16000));
 const out=await p.evaluate(()=>{const list=__ds.world.current.rig.r.info.programs,ext=__P[0]?.gl.getExtension('KHR_parallel_shader_compile');return {ext:!!ext,rows:__P.map(o=>{const q=list.find(x=>x.program===o.p);return {at:Math.round(o.at),done:Math.round(o.done),use:Math.round(o.use),type:q?.type,name:q?.name,key:(q?.cacheKey||'').replace(/[^\x20-\x7e]/g,'~')};})};});
 console.log('ready',Math.round(ready),'ext',out.ext,'programs',out.rows.length);const t1=out.rows[0]?.at||0;
 for(const r of out.rows)console.log(String(r.at-t1).padStart(6),'done',String(r.done>0?r.done-r.at:r.done).padStart(6),'used',String(r.use?r.use-r.at:'-').padStart(6),(r.type||'?').slice(0,24).padEnd(24),(r.name||'').slice(0,14),r.key.length);
};
