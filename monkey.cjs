// node monkey.cjs W H SEED SECS [save] : a very curious toddler. Presses everything, reports crashes and broken states.
const {chromium}=require('playwright-core');const cp=require('child_process'),fs=require('fs');
(async()=>{
 const [W,H,SEED,SECS]=[390,780,1,60].map((d,i)=>+(process.argv[2+i]||d)),late=process.argv[6]==='save',port=19000+SEED*7+W%50,srv=cp.spawn(process.execPath,['server.cjs',''+port],{stdio:'ignore'});await new Promise(r=>setTimeout(r,500));
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:[...(process.env.FAST?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]),'--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:W<900||H<500,isMobile:W<900||H<500}),p=await ctx.newPage(),url='http://127.0.0.1:'+port+'/';
 const errs=new Map(),trail=[],how=new Map(),note=m=>{if(!errs.has(m))how.set(m,trail.slice(-9).join(' > '));errs.set(m,(errs.get(m)||0)+1);};p.on('pageerror',e=>note('PAGE '+e.message+' '+(e.stack||'').split('\n').slice(1,4).map(s=>s.trim().replace(/http:\S+\//,'')).join(' < ')));p.on('console',m=>{if(m.type()==='error'&&!/404/.test(m.text()))note('CONSOLE '+m.text().slice(0,300));});
 let s=SEED*7919+13;const rnd=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296;},pick=a=>a[Math.floor(rnd()*a.length)];
 await p.goto(url);await p.evaluate(([t])=>{localStorage.clear();if(t)localStorage.setItem('shaffer-day-shift-v1',t);},[late?fs.readFileSync(__dirname+'/scen/save-late.json','utf8'):'']);await p.reload();await p.waitForTimeout(500);
 const T0=Date.now();let acts=0,last='',shots=0;const seen=new Set();
 const state=()=>p.evaluate(()=>{const d=window.__ds;if(!d||!d.world.current)return {t:'loading '+document.body.innerText.slice(0,60)};const g=d.game,c=d.world.current.rig?.camera?.position;return {s:document.querySelector('[role=dialog]')?.innerText?.slice(0,50)||'',m:d.ops.mode,pn:d.ops.panel,x:g.player.x,z:g.player.z,sp:g.speed,r:g.data.ride,c:c?[c.x,c.y,c.z]:null,money:g.data.money,j:!!g.jam,rc:!!g.race};}).catch(e=>({err:e.message.slice(0,80)}));
 while(Date.now()-T0<SECS*1000){
  const r=rnd();acts++;
  try{
   if(r<.42){ // press a button that is on the screen
    const n=await p.evaluate(q=>{const l=[...document.querySelectorAll('button')].filter(b=>{const r=b.getBoundingClientRect();if(!(r.width>4&&r.bottom>0&&r.top<innerHeight&&!b.disabled)||/Erase|Start over|Delete|Load a|Copy/i.test(b.textContent+(b.getAttribute('aria-label')||'')))return false;const e=document.elementFromPoint(r.x+r.width/2,Math.min(innerHeight-2,Math.max(1,r.y+r.height/2)));return e&&(b.contains(e)||e.contains(b));});if(!l.length)return null;const b=l[Math.floor(q*l.length)],r=b.getBoundingClientRect();return {t:(b.getAttribute('aria-label')||b.textContent).trim().slice(0,40),x:r.x+r.width/2,y:Math.min(innerHeight-3,Math.max(2,r.y+r.height/2))};},rnd());
    if(n){last='button '+n.t;seen.add(n.t.replace(/[\d$,.]+/g,'#'));await p.mouse.click(n.x,n.y);}
   }else if(r<.62){ // push the stick somewhere
    last='stick';const a=rnd()*6.28,x=W*.16,y=H*.8;await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+Math.cos(a)*60,y+Math.sin(a)*60,{steps:3});await p.waitForTimeout(300+rnd()*1500);await p.mouse.up();
   }else if(r<.72){last='look';const x=W*(.55+rnd()*.35),y=H*(.3+rnd()*.3);await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+(rnd()-.5)*200,y+(rnd()-.5)*120,{steps:5});await p.mouse.up();}
   else if(r<.80){last='tap';await p.mouse.click(W*rnd(),H*(.2+.6*rnd()));}
   else{const k=pick(['KeyW','KeyA','KeyS','KeyD','Space','KeyE','KeyV','KeyB','KeyM','KeyG','KeyP','Escape','Enter','KeyH','Tab','ArrowLeft','ArrowUp']);last='key '+k;await p.keyboard.down(k);await p.waitForTimeout(rnd()<.3?900*rnd():60);await p.keyboard.up(k);}
  }catch(e){if(/closed|crash/i.test(e.message)){note('BROWSER '+e.message.slice(0,120)+' after '+last);break;}}
  trail.push(last);if(trail.length>40)trail.shift();
  await p.waitForTimeout(80+rnd()*160);
  if(process.env.WATER&&acts%22===5)await p.evaluate(i=>{const g=window.__ds?.game;if(!g||g.fishing||g.wiring||g.boating||g.race||g.jam)return;const q=[[44.93,45.1],[52.5,-34.44],[111.37,-73.96],[152.69,108.75],[14.62,9.3],[74.42,-20],[32.25,-74.95],[-111,-74.58]][i];g.data.ride='foot';g.data.position={x:q[0],z:q[1]};},Math.floor(rnd()*8)).catch(()=>{});
  if(acts%4===0){const q=await state();if(q.err){note('STATE '+q.err);continue;}if(q.t)continue;
   const lost=await p.evaluate(()=>{const o=window.__ds?.ops;return o&&o.mode!=='city'&&!o.stage?.set&&!o.favor?'IN A ROOM THAT IS NOT THERE '+o.mode:'';}).catch(()=>'');if(lost)note(lost);
   const bad=[q.x,q.z,q.sp,q.money,...(q.c||[0])].some(v=>!Number.isFinite(v));if(bad)note('NOT A NUMBER after '+last+' '+JSON.stringify(q));if(q.c&&q.c[1]<-2.5)note('camera underground after '+last+' '+JSON.stringify(q));
   const wide=await p.evaluate(()=>{const o=[];for(const e of document.querySelectorAll('[data-open=true] button,[data-open=true] h2,[data-open=true] p')){const r=e.getBoundingClientRect();if(r.width&&(r.left<-2||r.right>innerWidth+2)&&getComputedStyle(e).visibility!=='hidden'&&!e.closest('[data-scroll],[class*=scroll],[class*=map],[class*=strip],[class*=track]'))o.push((e.textContent||'').trim().slice(0,30)+' '+Math.round(r.left)+'..'+Math.round(r.right));}return o.slice(0,3);}).catch(()=>[]);
   for(const w of wide){const m='OFF SCREEN '+w.replace(/-?\d+\.\.-?\d+/,'');if(!errs.has(m)&&shots<4){shots++;await p.screenshot({path:'out/off-'+SEED+'-'+shots+'.jpg',type:'jpeg',quality:60});}note(m);}
  }
 }
 const q=await state();console.log([W+'x'+H,'seed',SEED,late?'late save':'new','acts',acts,'buttons seen',seen.size,JSON.stringify(q)].join(' '));for(const [m,n] of errs)console.log('  '+n+'x '+m+'\n      after '+how.get(m));
 await p.screenshot({path:'out/monkey-'+SEED+'.jpg',type:'jpeg',quality:60}).catch(()=>{});await b.close();srv.kill();process.exit(0);
})();
