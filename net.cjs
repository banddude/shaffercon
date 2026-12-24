// node net.cjs URL profile [clicks] : how long until you are standing in the city
const {chromium}=require('playwright-core');const cp=require('child_process');
const nets={slow3g:{latency:400,down:400},bad:{latency:300,down:1000},lte:{latency:60,down:12000}};
(async()=>{
 const url=process.argv[2],n=nets[process.argv[3]||'slow3g'],which=process.argv[4]||'any';let srv;if(url.includes('127.0.0.1'))srv=cp.spawn(process.execPath,['server.cjs','8300','wwwsite'],{stdio:'ignore'});await new Promise(r=>setTimeout(r,400));
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 setTimeout(()=>{console.log('TIMEOUT');process.exit(1);},+(process.env.MAX||170)*1000);
 const ctx=await b.newContext({viewport:{width:390,height:700},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 for(let round=1;round<=+(process.env.ROUNDS||2);round++){
  const p=await ctx.newPage(),c=await ctx.newCDPSession(p);await c.send('Network.enable');await c.send('Network.emulateNetworkConditions',{offline:false,latency:n.latency,downloadThroughput:n.down*125,uploadThroughput:n.down*60});
  let bytes=0,count=0;c.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength;count++;});const errs=[];p.on('pageerror',e=>errs.push(e.message));
  const t0=Date.now(),at=()=>((Date.now()-t0)/1000).toFixed(1);
  await p.goto(url,{waitUntil:'commit',timeout:150000});const btn=p.getByRole('button',{name:which==='roam'?'Free roam':/Play now|Continue/});await btn.waitFor({timeout:150000});const title=at();
  await btn.click({timeout:150000});const tapped=at();
  // Keep tapping until the game really answers, the way a person would.
  let open=0;while(!open){open=await p.evaluate(()=>{const c=document.querySelector('canvas');return !!c&&!document.querySelector('[role=status]')&&(document.querySelector('[role=dialog] button')||document.querySelector('[aria-label="Drag to move"]'))?1:0;}).catch(()=>0);
   if(!open){if(await p.evaluate(()=>!document.querySelector('canvas,[role=status]')).catch(()=>0))await btn.click({timeout:500}).catch(()=>{});await p.waitForTimeout(120);}}
  console.log('visit',round,process.argv[3],'title',title+'s','playing',at()+'s','| KB so far',Math.round(bytes/1024),'files',count,errs.length?errs[0]:'');
  if(process.env.WATER)console.log(await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>[Math.round(e.startTime),Math.round(e.responseStart),Math.round(e.responseEnd),Math.round(e.encodedBodySize/1024),e.name.split('/').slice(-1)[0].slice(0,44)].join('\t')).join('\n')));
  await p.waitForTimeout(+(process.env.STAY||25000));console.log('   after staying: KB',Math.round(bytes/1024),'files',count);await p.close();
 }
 await b.close();srv?.kill();process.exit(0);
})();
