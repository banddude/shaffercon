// node net.cjs ROOT|URL profile [roam|any] : title, tap answered, first thing to play, standing in the city
const {chromium}=require('playwright-core');const cp=require('child_process');
const nets={slow3g:{latency:400,down:400},bad:{latency:300,down:1000},ok3g:{latency:150,down:1600},lte:{latency:60,down:12000}};
(async()=>{
 let url=process.argv[2],srv,own=false;const n=nets[process.argv[3]||'slow3g'],which=process.argv[4]||'roam';
 if(!/^http/.test(url)){const port=18360+Math.floor(Math.random()*300);srv=cp.spawn(process.execPath,['server.cjs',''+port,url],{stdio:'ignore',env:{...process.env,NET:n.down+','+n.latency}});own=true;url='http://127.0.0.1:'+port+'/games/day-shift/';await new Promise(r=>setTimeout(r,500));}
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:['--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist']});
 setTimeout(()=>{console.log('TIMEOUT');process.exit(1);},+(process.env.MAX||170)*1000);
 const ctx=await b.newContext({viewport:{width:390,height:700},deviceScaleFactor:2,hasTouch:true,isMobile:true});
 for(let round=1;round<=+(process.env.ROUNDS||1);round++){
  const p=await ctx.newPage(),c=await ctx.newCDPSession(p);await c.send('Network.enable');if(!own)await c.send('Network.emulateNetworkConditions',{offline:false,latency:n.latency,downloadThroughput:n.down*125,uploadThroughput:n.down*60});if(process.env.CPU)await c.send('Emulation.setCPUThrottlingRate',{rate:+process.env.CPU});
  let bytes=0,count=0;c.on('Network.loadingFinished',e=>{bytes+=e.encodedDataLength;count++;});const errs=[];p.on('pageerror',e=>errs.push(e.message));if(process.env.TALK)p.on('console',m=>console.log('  console',m.type(),m.text().slice(0,300)));
  await p.addInitScript(which=>{
   const at=window.__at={},m=(k)=>{if(at[k]===undefined)at[k]=Math.round(performance.now());};let tapped=false;
   addEventListener('day-shift-playing',()=>m('city'));addEventListener('day-shift-built',()=>m('built'));
   const find=()=>[...document.querySelectorAll('button')].find(q=>(which==='roam'?/Free roam/:/Play now|Play free|Start|Continue/).test(q.textContent)&&q.getBoundingClientRect().width>0);
   setInterval(()=>{if(!document.body)return;const q=find();if(q)m('title');
    const load=document.querySelector('[class*=loading]');
    // tap like a person who keeps tapping until something happens
    if(q&&!load&&!at.answered){if(!tapped){tapped=true;m('tap');}q.click();}
    if(tapped&&(load||!find()))m('answered');
    if(document.querySelector('[data-ride] canvas'))m('ride');
    if(tapped&&!load&&!q&&[...document.querySelectorAll('canvas')].some(x=>x.width>200)&&at.answered&&!document.querySelector('[data-ride]'))m('playing');
    const d=[...document.querySelectorAll('button')].find(q=>q.textContent==='Drop in');if(d)d.click();
   },30);
  },which);
  await p.goto(url,{waitUntil:'commit',timeout:150000});await p.waitForFunction(()=>window.__at.playing,null,{timeout:160000,polling:100});
  const at=await p.evaluate(()=>window.__at);console.log(process.argv[2].replace('https://',''),process.argv[3],'round',round,JSON.stringify(at),'KB',Math.round(bytes/1024),'files',count,errs[0]||'');
  if(process.env.WATER)console.log(await p.evaluate(()=>performance.getEntriesByType('resource').map(e=>[Math.round(e.startTime),Math.round(e.responseStart),Math.round(e.responseEnd),Math.round(e.encodedBodySize/1024),e.name.split('/').slice(-1)[0].slice(0,44)].join('\t')).join('\n')));
  await p.waitForTimeout(+(process.env.STAY||300));if(process.env.PIC)await p.screenshot({path:'out/net.jpg',type:'jpeg',quality:60});await p.close();
 }
 await b.close();srv?.kill();process.exit(0);
})();
