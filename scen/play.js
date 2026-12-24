// In-page helpers that play the real game through its own controls.
module.exports.install=async p=>p.evaluate(()=>{
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));const o=()=>__ds.ops;
 window.__log=[];
 window.__talk=async()=>{let n=0;while((o().talk||o().card)&&n++<60){o().next();await sleep(30);}};
 window.__goto=async at=>{const s=o().stage;s.x=at[0];s.z=at[1];await sleep(160);};
 // Runs the bench on its own clock, so a slow renderer does not matter.
 window.__T=100;window.__run=s=>{const n=Math.max(1,Math.round(s*60));for(let i=0;i<n;i++){if(o().mode!=='bench'||!o().bench.run||o().bench.run.over)return;o().tick(1/60,window.__T+=1/60);}};
 window.__bench=async(limit=140,stop=0)=>{
  const b=o().bench;let n=0;
  while(o().mode==='bench'&&b.run&&!b.run.over&&n++<limit){
   if(stop&&n>stop)return n;if(n%6===0)await sleep(0);if(o().mode!=='bench'||!b.run||b.run.over)break;
   if(o().step?.kind==='mount'){b.press({x:1.3,y:-.75});for(let i=0;i<30&&b.run&&!b.run.over;i++){const u=b.run.cue();if(!u)break;b.drag({x:1.3,y:u.to.y});__run(1/60);}b.release({x:1.3,y:-.75});continue;}
   const c=b.run.cue(),bt=b.run.button;if(bt&&!c){bt.press();__run(.25);continue;}if(bt&&/Looks right/.test(bt.label)){bt.press();__run(.25);continue;}
   if(!c){__run(.12);continue;}
   if(o().step?.kind==='pull'&&!c.via){let g=0;while(g++<400&&b.run&&!b.run.over){const z=b.run.cue();if(!z||z.via)break;const y=b.__bitY?.();if(y===undefined||Math.abs(y)<.12)break;__run(1/60);}}
   b.press(c.from);__run(.03);
   if(c.hold&&['attic','tuck','pull'].includes(o().step?.kind)){__run(o().step.kind==='pull'?1.05:c.hold);b.release(c.from);__run(o().step?.kind==='attic'?.9:.2);continue;}
   if(c.hold){let k=0,e=0;while(e<4){__run(1/60);e+=1/60;k=window.__k?.()??e;if(k>=1.18||!b.run||b.run.over)break;}b.release(c.from);__run(.15);continue;}
   const path=c.via?c.via:c.to?[c.to]:[];let q=c.from;for(const z of path){const d=Math.hypot(z.x-q.x,z.y-q.y),m=Math.max(2,Math.ceil(d/.05));for(let i=1;i<=m;i++){b.drag({x:q.x+(z.x-q.x)*i/m,y:q.y+(z.y-q.y)*i/m});__run(1/60);}q=z;__run(c.via?.12:.05);}
   if(o().step?.kind==='probe')__run(1);b.release(q);__run(.15);
  }return n;};
 window.__res=k=>{const r=__ds.world.current.rig.r,c=r.domElement;r.setPixelRatio(k);r.setSize(c.clientWidth,c.clientHeight,false);};
 window.__sums=async()=>{let n=0;while(n++<60&&(o().panel==='loadcalc'||o().panel==='demand')){
   const root=document.querySelector('[role=dialog]');if(!root){await sleep(80);continue;}const bs=[...root.querySelectorAll('button')].filter(b=>!b.disabled);
   if(o().panel==='loadcalc'){const skip=/cat|Flashlight|gnome|Gas water|flamingo/i.test(root.querySelector('b')?.textContent||'');const b=bs.find(b=>skip?/Skip/.test(b.textContent):/Count/.test(b.textContent))||bs.find(b=>/fits|200/.test(b.textContent))||bs[0];b?.click();}
   else{const bars=[...root.querySelectorAll('[aria-label^="Day "]')].filter(b=>!b.disabled);if(bars.length){bars.sort((a,b)=>+b.ariaLabel.match(/, (\d+)/)[1]-+a.ariaLabel.match(/, (\d+)/)[1])[0].click();}else (bs.find(b=>/125|room/.test(b.textContent))||bs[0])?.click();}
   await sleep(140);}};
 window.__job=async(until)=>{let g=0;const c=()=>o().c;
  while(c().active&&g++<200){
   if(until&&until())return 'stopped';await __talk();if(!c().active)break;const s=o().stage,b=c().active.beat;
   if(o().panel==='quote'){const L=window.__L;o().price(Math.round(o().job.budget*.86));await sleep(60);if(o().panel==='quote')o().price(Math.round(o().job.budget*.78));await sleep(100);continue;}
   if(o().panel==='permit'){o().permit();await sleep(80);continue;}
   if(o().panel==='inspect'){await sleep(400);o().passed();await sleep(100);continue;}
   if(o().panel==='loadcalc'||o().panel==='demand'){await __sums();continue;}
   if(o().panel==='report')break;
   if(o().mode==='bench'){const k=o().step.kind,n=await __bench();__log.push(k+':'+n+':'+(o().bench.run?.over?JSON.stringify(o().bench.run.over):'...'));await sleep(120);if(n>=140){__log.push('STUCK '+k);return 'stuck '+k;}continue;}
   if(o().mode!=='site'){o().enter();__ds.show('site');await sleep(200);continue;}
   const A=o().actions;
   if(A.length&&!/outside|Head/.test(A[0].label)&&!(b==='find'&&/^(Talk|Explain)/.test(A[0].label)&&!__all())){A[0].run();await sleep(120);continue;}
   const spots=s.set.spots;
   if(b==='meet'||(b==='find'&&__all())||b==='quote'||b==='permit'){const a=s.cast.get(c().active.call.client);await __goto([a.x+Math.sin(a.yaw)*.9,a.z+Math.cos(a.yaw)*.9]);}
   else if(b==='find'){const f=o().job.finds.find(f=>!c().active.found.includes(f.id));await __goto(spots[f.id].stand);}
   else if(b==='load')await __goto(s.carrying?spots[o().job.steps[0].spot].stand:s.set.exit);
   else if(b==='work')await __goto(spots[o().job.steps[c().active.step].spot].stand);
   else await sleep(200);
   await sleep(60);
  }return g>=200?'gave up at '+c().active?.beat+' '+c().active?.step+' panel '+o().panel+' '+o().mode+' '+JSON.stringify(o().actions.map(a=>a.label)):'done';};
 window.__all=()=>{const a=o().c.active;return o().job.finds.every(f=>!f.bad||a.found.includes(f.id));};
});
