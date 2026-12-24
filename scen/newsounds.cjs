// how loud the new sounds are: splash, clunk, catch, tester beeps, the swap
module.exports=async({p,shot,url,wait})=>{
 await p.addInitScript(()=>{const old=AudioNode.prototype.connect;window.__taps=[];AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode){const a=d.context.createAnalyser();a.fftSize=2048;old.call(this,a);window.__taps.push(a);}return old.call(this,d,...r);};});
 const save=JSON.parse(require('fs').readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:14.62,z:9.3};save.angle=-1.57;save.elapsed=60;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','on');},JSON.stringify(save));await p.reload();await wait(500);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(3000);
 const listen=ms=>p.evaluate(async ms=>{const t0=performance.now();let peak=0,sum=0,n=0;const b=new Float32Array(2048);while(performance.now()-t0<ms){for(const a of window.__taps){a.getFloatTimeDomainData(b);for(const v of b){peak=Math.max(peak,Math.abs(v));sum+=v*v;n++;}}await new Promise(r=>setTimeout(r,35));}return {taps:window.__taps.length,peak:+(20*Math.log10(peak||1e-9)).toFixed(1),rms:+(10*Math.log10(sum/n||1e-12)).toFixed(1)};},ms);
 console.log('street '+JSON.stringify(await listen(1500)));
 for(const n of ['splash','clunk','ratchet','great','cheer','bad','beep','buzz']){await p.evaluate(n=>__ds.audio.tool(n),n);console.log(n+' '+JSON.stringify(await listen(900)));await wait(250);}
 await p.getByRole('button',{name:'Fix the lights'}).click();await wait(900);await p.evaluate(()=>{const h=__ds.game.wiring;h.probe(h.dead);});await p.evaluate(()=>__ds.act&&0);await p.getByRole('button',{name:/^Bulb 1(,|$)/}).click({timeout:1500}).catch(()=>{});await wait(300);
 const sw=p.getByRole('button',{name:/^Swap/});if(await sw.count()){await sw.click();console.log('swap '+JSON.stringify(await listen(2400)));}else console.log('no swap button');
};
