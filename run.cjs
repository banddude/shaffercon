// node run.cjs scenario.cjs W H   (real GPU, no window, no sound)
const {chromium}=require('playwright-core');const path=require('path'),fs=require('fs'),cp=require('child_process');
(async()=>{
 const OUT=process.env.OUT||'out',PORT=process.env.PORT||'8300';fs.mkdirSync(OUT,{recursive:true});
 const srv=cp.spawn(process.execPath,['server.cjs',PORT].concat(process.env.ROOT?[process.env.ROOT]:[]),{stdio:'ignore'});
 const W=+(process.argv[3]||390),H=+(process.argv[4]||780),dpr=+(process.env.DPR||2);
 const b=await chromium.launch({executablePath:'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',headless:true,args:[...(process.env.FAST?['--disable-frame-rate-limit','--disable-gpu-vsync']:[]),'--mute-audio','--use-angle=metal','--enable-gpu','--ignore-gpu-blocklist','--autoplay-policy=no-user-gesture-required','--disable-background-timer-throttling','--disable-renderer-backgrounding']});
 const done=async c=>{try{await b.close();}catch{}srv.kill();process.exit(c);};
 setTimeout(()=>{console.log('TIMEOUT');done(1);},+(process.env.MAX||150)*1000);
 const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:dpr,hasTouch:W<900,isMobile:W<900});const p=await ctx.newPage();
 if(process.env.SLOWCHIP)await p.addInitScript(()=>{const P=WebGL2RenderingContext.prototype,li=P.linkProgram,gp=P.getProgramParameter,when=new WeakMap();let free=0;P.linkProgram=function(pr){const t=Math.max(performance.now(),free)+110;free=t;when.set(pr,t);return li.call(this,pr);};P.getProgramParameter=function(pr,k){const left=(when.get(pr)||0)-performance.now();if(k===0x91B1)return left<=0;if(left>4){const t=performance.now();while(performance.now()-t<Math.min(left,1500));}return gp.call(this,pr,k);};});
 const cov=process.env.COVER?await ctx.newCDPSession(p):null;if(cov){await cov.send('Profiler.enable');await cov.send('Profiler.startPreciseCoverage',{callCount:false,detailed:false});}
 const errs=[];p.on('pageerror',e=>errs.push('PAGE '+e.message+(e.stack||'').split('\n').slice(1,4).join(' | ')));p.on('console',m=>{if(m.type()==='error'||m.text().startsWith('LOG'))errs.push(m.type()+' '+m.text().slice(0,300));});
 await p.exposeFunction('__save',(n,b64)=>{fs.writeFileSync(OUT+'/'+n,Buffer.from(b64,'base64'));});
 const shot=n=>p.screenshot({path:OUT+'/'+n+'.jpg',type:'jpeg',quality:+(process.env.Q||86)});
 /** record the game canvas for real, then hand back a file */
 const rec=async(n,fn,fps=60)=>{
  await p.evaluate(fps=>{const c=document.querySelector('canvas'),st=c.captureStream(fps),r=new MediaRecorder(st,{mimeType:'video/webm;codecs=vp9',videoBitsPerSecond:16e6}),d=[];r.ondataavailable=e=>d.push(e.data);window.__rec={r,d};r.start(250);},fps);
  await fn();
  await p.evaluate(async n=>{const {r,d}=window.__rec;await new Promise(k=>{r.onstop=k;r.stop();});const buf=new Uint8Array(await new Blob(d).arrayBuffer());let s='';for(let i=0;i<buf.length;i+=32768)s+=String.fromCharCode(...buf.subarray(i,i+32768));await window.__save(n+'.webm',btoa(s));},n);
 };
 try{await require(path.resolve(process.argv[2]))({p,ctx,b,shot,rec,url:'http://127.0.0.1:'+PORT+'/',wait:ms=>p.waitForTimeout(ms),W,H});}
 catch(e){console.log('FAIL',e.message.slice(0,1200));try{await shot('fail');}catch{}}
 if(cov){const {result}=await cov.send('Profiler.takePreciseCoverage');const m=result.filter(r=>/main\.js/.test(r.url));const used=[];for(const r of m)for(const f of r.functions)if(f.ranges[0].count>0)used.push([f.ranges[0].startOffset,f.ranges[0].endOffset]);fs.writeFileSync('cover-'+process.env.COVER+'.json',JSON.stringify(used));}
 if(errs.length)console.log([...new Set(errs)].slice(0,10).join('\n'));
 await done(0);
})();
