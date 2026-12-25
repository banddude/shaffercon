// Runs one of the Playwright scenarios inside the page itself, so it also works in the simulated iPhone.
(()=>{
 const q=new URLSearchParams(location.search);if(!q.get('robot'))return;const say=m=>window.__say(m),wait=ms=>new Promise(d=>setTimeout(d,ms));
 if(!sessionStorage.getItem('robot')){sessionStorage.setItem('robot','1');if(!q.get('keep')){const s=localStorage.getItem('robot-save');localStorage.clear();}localStorage.setItem('shaffer-day-shift-sound','off');location.reload();return;}
 let held=null;const fire=(el,type,x,y,on)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,composed:true,pointerId:1,isPrimary:true,pointerType:'touch',clientX:x,clientY:y,button:type==='pointermove'?-1:0,buttons:on?1:0}));
 const slide=(el,x)=>{const r=el.getBoundingClientRect(),k=Math.max(0,Math.min(1,(x-r.x-10)/(r.width-20))),set=Object.getOwnPropertyDescriptor(HTMLInputElement.prototype,'value').set;set.call(el,String(+el.min+k*(+el.max-+el.min)));el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}));};
 const touch=(type,pts)=>{const p=pts[0];
  if(type==='touchStart'){const el=document.elementFromPoint(p.x,p.y);held=el?{el,x:p.x,y:p.y}:null;if(el){fire(el,'pointerdown',p.x,p.y,true);if(el.matches('input[type=range]'))slide(el,p.x);}}
  else if(type==='touchMove'&&held){held.x=p.x;held.y=p.y;fire(held.el,'pointermove',p.x,p.y,true);if(held.el.matches('input[type=range]'))slide(held.el,p.x);}
  else if(type==='touchEnd'&&held){const {el,x,y}=held;held=null;fire(el,'pointerup',x,y,false);if(el.isConnected&&!el.matches('input[type=range]'))el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true,composed:true,clientX:x,clientY:y,button:0}));}};
 const p={evaluate:async(f,a)=>f(a),goto:async()=>{},reload:async()=>{},context:()=>({newCDPSession:async()=>({send:async(m,a)=>touch(a.type,a.touchPoints)})})};
 const env={LIMIT:q.get('limit')||'1500',SNAP:q.get('full')?'0':''};
 addEventListener('load',async()=>{await wait(1500);
  const code=await(await fetch('/scen/'+(q.get('scenario')||'career')+'.cjs')).text(),module={exports:null};
  new Function('module','process','require','console',code)(module,{env},n=>({readFileSync:()=>'',writeFileSync:()=>{},existsSync:()=>false}),{log:(...a)=>say('ROBOT '+a.join(' ').slice(0,260))});
  say('robot starts '+innerWidth+'x'+innerHeight);const t=performance.now();
  try{await module.exports({p,url:location.href,wait,shot:async n=>say('ROBOT shot '+n),W:innerWidth,H:innerHeight});}catch(e){say('ROBOT FAILED '+e.message+' '+(e.stack||'').split('\n').slice(0,4).join(' < '));}
  say('robot done in '+((performance.now()-t)/1000).toFixed(0)+' s');
 });
})();
