// just the cable step, with everything it thinks written down. SPEED = ms between moves
const P=require('./play.js');
module.exports=async({p,shot,url,wait,W,H})=>{
 const S=async(f,arg)=>p.evaluate(f,arg);
 await p.goto(url);await wait(300);await p.getByRole('button',{name:'Play now'}).tap();await wait(5000);await P.install(p);
 const cdp=await p.context().newCDPSession(p);const T=(type,pt)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints:pt?[{x:pt.x,y:pt.y,id:1}]:[]});
 const [job,client]=(process.env.JOB||'hall,nana').split(',');
 await S(([job,client])=>{const o=__ds.ops;o.talk=null;o.card=null;o.panel=null;o.script=[];o.then=null;o.toast='';if(o.mode!=='city')o.leave();o.c={...o.c,rank:3,crew:[],best:{},day:6,worked:false,seen:['me','intro','walked','tut-find','tut-load','tut-out'],active:null,calls:[{job,twist:'none',client,at:-1,story:true}]};o.take(0);o.talk=null;o.script=[];o.then=null;o.c={...o.c,active:{...o.c.active,beat:'work',step:0,found:[]}};o.enter();__ds.show('site');},[job,client]);
 const i=await S(()=>__ds.ops.job.steps.findIndex(s=>s.kind==='fish'));
 await S(i=>{const o=__ds.ops;o.talk=null;o.busy=false;o.c={...o.c,active:{...o.c.active,step:i,back:undefined}};o.panel=null;o.work();},i);await wait(600);
 const box=await S(()=>{const r=document.querySelector('canvas').getBoundingClientRect();return {x:r.x,y:r.y,w:r.width,h:r.height};});const px=async pt=>S(pt=>__ds.ops.bench.screen(pt),pt).then(q=>({x:box.x+q.x*box.w,y:box.y+q.y*box.h}));
 const st=()=>S(()=>{const b=__ds.ops.bench,r=b.run;return r?{hint:r.hint,parts:r.parts,over:!!r.over,f:[+r.focus.x.toFixed(2),+r.focus.y.toFixed(2)],cue:r.cue()}:null;});
 let n=0;const t0=Date.now();while(Date.now()-t0<30000&&n<14){n++;const q=await st();if(!q||q.over){console.log('OVER',Date.now()-t0,'ms');break;}
  console.log(n,((Date.now()-t0)/1000).toFixed(1),q.hint,'tip',q.f.join(','),'via',JSON.stringify(q.cue?.via?.map(v=>[+v.x.toFixed(2),+v.y.toFixed(2)])));if(!q.cue){await wait(300);continue;}
  const c=q.cue;await T('Start',await px(c.from));let g=c.from;for(const z of c.via){const d=Math.hypot(z.x-g.x,z.y-g.y),m=Math.max(2,Math.ceil(d/.12));for(let j=1;j<=m;j++){await T('Move',await px({x:g.x+(z.x-g.x)*j/m,y:g.y+(z.y-g.y)*j/m}));await wait(+(process.env.SPEED||24));}g=z;const s=await st();if(s)console.log('   at',g.x.toFixed(2),g.y.toFixed(2),'tip',s.f.join(','),s.hint);}
  await wait(250);await T('End');await wait(200);if(n<7)await shot('f'+n);
 }
 console.log('DONE');setTimeout(()=>process.exit(0),300);
};
