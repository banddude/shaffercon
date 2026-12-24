// node prof.cjs ROOT [throttle] [button] : where the time goes between the tap and standing in the city
const {chromium}=require('playwright-core');const cp=require('child_process');
(async()=>{
 const root=process.argv[2]||'wwwprof',slow=+(process.argv[3]||1),name=process.argv[4]||'Free roam',port=8350;const srv=cp.spawn(process.execPath,['server.cjs',''+port,root],{stdio:'ignore'});await new Promise(r=>setTimeout(r,400));
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:[...(process.env.FAST?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]),'--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 setTimeout(()=>{console.log('TIMEOUT');process.exit(1);},100000);
 const ctx=await b.newContext({viewport:{width:390,height:700},deviceScaleFactor:2,hasTouch:true,isMobile:true}),p=await ctx.newPage(),c=await ctx.newCDPSession(p);
 await c.send('Profiler.enable');await c.send('Profiler.setSamplingInterval',{interval:500});if(slow>1)await c.send('Emulation.setCPUThrottlingRate',{rate:slow});
 await p.addInitScript(()=>{window.__at={};const m=n=>window.__at[n]??=Math.round(performance.now());for(const e of ['day-shift-built','day-shift-playing','day-shift-ready'])addEventListener(e,()=>m(e));document.addEventListener('click',()=>m('tap'),true);new PerformanceObserver(l=>{for(const e of l.getEntries())(window.__long??=[]).push([Math.round(e.startTime),Math.round(e.duration)]);}).observe({type:'longtask',buffered:true});});
 await c.send('Profiler.start');await p.goto('http://127.0.0.1:'+port+'/games/day-shift/');await p.getByRole('button',{name}).click();
 await p.waitForFunction(()=>window.__at['day-shift-built']||window.__at['day-shift-playing'],null,{timeout:90000,polling:50});const {profile}=await c.send('Profiler.stop');
 const drop=p.getByRole('button',{name:'Drop in'});if(await drop.count())await drop.click().catch(()=>{});
 await p.waitForFunction(()=>window.__at['day-shift-playing'],null,{timeout:30000}).catch(()=>{});
 console.log(await p.evaluate(()=>JSON.stringify({at:window.__at,long:window.__long,marks:performance.getEntriesByType('mark').map(m=>[m.name,Math.round(m.startTime)])})));
 const by=new Map(profile.nodes.map(n=>[n.id,n])),self=new Map();const dts=profile.timeDeltas;profile.samples.forEach((s,i)=>self.set(s,(self.get(s)||0)+dts[i]/1000));
 const parent=new Map();for(const n of profile.nodes)for(const k of n.children||[])parent.set(k,n.id);
 const selfBy={},incl={};const label=n=>n.callFrame.functionName+' '+n.callFrame.url.split('/').pop().slice(0,16)+':'+n.callFrame.lineNumber;
 for(const [id,ms] of self){const n=by.get(id);selfBy[label(n)]=(selfBy[label(n)]||0)+ms;const seen=new Set();for(let q=id;q;q=parent.get(q)){const l=label(by.get(q));if(!seen.has(l)){seen.add(l);incl[l]=(incl[l]||0)+ms;}}}
 const top=(o,k)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).slice(0,k).map(([n,v])=>v.toFixed(0).padStart(6)+' '+n).join('\n');
 // top down, merged by function
 const min=+(process.env.MIN||30),merge=ids=>{const m=new Map();for(const id of ids){const n=by.get(id),l=label(n);if(!m.has(l))m.set(l,{ms:0,kids:[]});const e=m.get(l);e.ms+=total(id);e.kids.push(...(n.children||[]));}return m;};
 const memo=new Map(),total=id=>{if(memo.has(id))return memo.get(id);let t=self.get(id)||0;for(const k of by.get(id).children||[])t+=total(k);memo.set(id,t);return t;};
 const show=(ids,d)=>{for(const [l,e] of [...merge(ids)].sort((a,b)=>b[1].ms-a[1].ms))if(e.ms>=min&&d<14){console.log(e.ms.toFixed(0).padStart(6)+' '+' '.repeat(d)+l);show(e.kids,d+1);}};
 if(process.env.TREE){show(profile.nodes[0].children,0);await b.close();srv.kill();process.exit(0);}
 console.log('SELF\n'+top(selfBy,34)+'\nWITH CHILDREN\n'+top(incl,70));
 await b.close();srv.kill();process.exit(0);
})();
