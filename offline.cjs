// node offline.cjs ROOT "kbps,latency" : first visit on that line, then the server goes away and the page is opened again
const {chromium}=require('playwright-core');const cp=require('child_process');
(async()=>{
 const root=process.argv[2]||'wwwsite',net=process.argv[3]||'',port=18700+Math.floor(Math.random()*200),srv=cp.spawn(process.execPath,['server.cjs',''+port,root],{stdio:'ignore',env:{...process.env,NET:net}});await new Promise(r=>setTimeout(r,500));
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 setTimeout(()=>{console.log('TIMEOUT');srv.kill();process.exit(1);},110000);
 const ctx=await b.newContext({viewport:{width:390,height:700},deviceScaleFactor:1,hasTouch:true,isMobile:true}),p=await ctx.newPage(),url='http://127.0.0.1:'+port+'/games/day-shift/';
 p.on('pageerror',e=>console.log('PAGE',e.message.slice(0,300)));p.on('console',m=>{if(m.type()==='error')console.log('console',m.text().slice(0,200));});let asked=[];ctx.on('request',r=>asked.push(r.url().split('/').pop()+(r.serviceWorker()?' (sw)':'')));
 await p.addInitScript(()=>{window.__at={};for(const e of ['day-shift-here','day-shift-built','day-shift-playing','day-shift-ready'])addEventListener(e,()=>window.__at[e]=Math.round(performance.now()));});
 const play=async()=>{await p.getByRole('button',{name:'Free roam'}).click();await p.waitForFunction(()=>window.__at['day-shift-playing']||[...document.querySelectorAll('button')].some(b=>b.textContent==='Drop in'&&(b.click(),true))&&0,null,{timeout:60000,polling:100});};
 await p.goto(url);await play();console.log('first',await p.evaluate(()=>JSON.stringify({...window.__at,tight:!!document.querySelector('style[data-day-shift]')})));
 for(let i=0;i<150;i++){if(await p.evaluate(async()=>{const r=await navigator.serviceWorker.getRegistration();return !!r?.active;}))break;await p.waitForTimeout(400);}
 console.log('kept',await p.evaluate(async()=>{const o={};for(const k of await caches.keys())o[k]=(await (await caches.open(k)).keys()).length;return JSON.stringify(o);}),'asked by worker',asked.filter(x=>x.endsWith('(sw)')).length,JSON.stringify(asked.filter(x=>x.endsWith('(sw)')).slice(0,30)));
 // once more so the page itself is in the copy, then pull the plug
 await p.reload();await p.waitForTimeout(1500);srv.kill();await new Promise(r=>setTimeout(r,400));asked=[];
 await p.reload();await play();console.log('offline',await p.evaluate(()=>JSON.stringify({...window.__at,tight:!!document.querySelector('style[data-day-shift]')})));
 await p.waitForTimeout(1200);await p.screenshot({path:'out/offline.jpg',type:'jpeg',quality:60});await b.close();process.exit(0);
})();
