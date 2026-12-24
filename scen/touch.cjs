// Bench steps with real touch events on real pixels. JOB=garage
const P=require('./play.js');
module.exports=async({p,shot,url,wait,W,H})=>{
 const S=async(f,arg)=>p.evaluate(f,arg);
 await p.goto(url);await wait(300);await p.getByRole('button',{name:'Play now'}).tap();await wait(5000);await P.install(p);await S(()=>__res(.3));
 const cdp=await p.context().newCDPSession(p);const T=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{x:pt.x,y:pt.y,id:1}]:[]});
 const [job,client]=(process.env.JOB||'garage,jo').split(',');
 await S(([job,client])=>{const o=__ds.ops;o.talk=null;o.card=null;o.panel=null;o.script=[];o.then=null;o.toast='';if(o.mode!=='city')o.leave();o.c={...o.c,rank:3,crew:[],best:{},day:6,worked:false,seen:['me','intro','walked','tut-find','tut-load','tut-out'],active:null,calls:[{job,twist:'none',client,at:-1,story:true}]};o.take(0);o.talk=null;o.script=[];o.then=null;o.c={...o.c,active:{...o.c.active,beat:'work',step:0,found:[]}};o.enter();__ds.show('site');},[job,client]);
 const n=await S(()=>__ds.ops.job.steps.length);
 for(let i=0;i<n;i++){
  const kind=await S(i=>{const o=__ds.ops;if(!o.c.active||o.c.active.beat!=='work')return '';o.talk=null;o.busy=false;o.c={...o.c,active:{...o.c.active,step:i,back:undefined}};if(o.mode==='bench'){o.bench.clear();o.mode='site';}o.panel=null;o.work();return o.step.kind;},i);if(!kind)break;if(['loadcalc','demand'].includes(kind)){console.log(kind,'skipped');continue;}
  await wait(500);const box=await S(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};});
  const px=async pt=>S(pt=>__ds.ops.bench.screen(pt),pt).then(q=>({x:box.x+q.x*box.w,y:box.y+q.y*box.h}));let moves=0,t0=Date.now(),ok=false;
  while(Date.now()-t0<45000){
   const st=await S(()=>{const o=__ds.ops,b=o.bench;if(o.mode!=='bench'||!b.run)return {done:true};return {over:b.run.over,cue:b.run.over?null:b.run.cue(),btn:b.run.button?.label,parts:b.run.parts,hint:b.run.hint};});
   if(st.done||st.over){ok=true;break;}
   if(st.btn&&(!st.cue||/Looks right/.test(st.btn))){await p.getByRole('button',{name:st.btn}).tap().catch(()=>{});await wait(300);continue;}
   if(!st.cue){await wait(120);continue;}
   if(kind==='mount'){const a=await px({x:1.3,y:-.75});moves++;await T('Start',a);for(let i=0;i<70;i++){const u=await S(()=>{const b=__ds.ops.bench;return b.run&&!b.run.over?b.run.cue()?.to:null;});if(!u)break;await T('Move',await px({x:1.3,y:u.y}));}await T('End');continue;}
   // Wait for the right moment on timing steps.
   const c=st.cue,a=await px(c.from);moves++;
   if(kind==='pull'&&!c.via&&/line/.test(st.hint)){await p.waitForFunction(()=>{const b=__ds.ops.bench,m=b.root.children.find(o=>o.geometry?.type==='CircleGeometry'&&o.renderOrder===7);return !m||Math.abs(m.position.y)<.3;},null,{polling:'raf',timeout:4000}).catch(()=>{});}
   if(kind==='hammer'){await p.waitForFunction(()=>{const b=__ds.ops.bench,m=b.root.children.find(o=>o.geometry?.type==='RingGeometry'&&o.geometry.parameters.innerRadius===.92);return !m||m.scale.x>.4&&m.scale.x<.62;},null,{polling:'raf',timeout:4000}).catch(()=>{});}
   await T('Start',a);
   if(kind==='attic'){const need=.3+1.5*c.hold;await p.waitForFunction(n=>(__ds.ops.bench.run?.gauge?.()??9)>=n-.03,need,{polling:'raf',timeout:5000}).catch(()=>{});await T('End');await wait(900);continue;}
   if(c.hold&&(kind==='pull'||kind==='tuck')){const t1=Date.now();while(Date.now()-t1<(kind==='pull'?1500:480))await wait(40);await T('End');await wait(260);continue;}
   if(c.hold){const s=Date.now();while(Date.now()-s<3000){const k=await S(()=>{const b=__ds.ops.bench;const g=b.root.children.find(o=>o.visible&&o.type==='Group'&&o.children.length===3&&o.children.every(m=>m.renderOrder>=21));return g?-g.children[2].rotation.z/(2*Math.PI):null;});if(k!==null&&k>.6)break;}await T('End');await wait(200);continue;}
   const path=c.via??(c.to?[c.to]:[]);let q=c.from;for(const z of path){const d=Math.hypot(z.x-q.x,z.y-q.y),m=Math.max(2,Math.ceil(d/.22));for(let j=1;j<=m;j++){await T('Move',await px({x:q.x+(z.x-q.x)*j/m,y:q.y+(z.y-q.y)*j/m}));if(c.slow)await wait(22);}q=z;}
   if(kind==='probe')await wait(1300);await T('End');await wait(200);
  }
  console.log(kind,ok?'ok':'STUCK',moves+' touches',Math.round((Date.now()-t0)/1000)+' s');if(!ok){await S(()=>__res(1));await wait(200);await shot('stuck-'+kind);await S(()=>__res(.3));}
  await wait(400);
 }
 console.log('DONE');setTimeout(()=>process.exit(0),300);
};
