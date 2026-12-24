// Plays each horn with the sound on and measures what comes out.
module.exports=async({p,shot,url,wait})=>{
 await p.addInitScript(()=>{const C=window.AudioContext||window.webkitAudioContext,old=AudioNode.prototype.connect;window.__taps=[];AudioNode.prototype.connect=function(d,...r){if(d instanceof AudioDestinationNode){const a=d.context.createAnalyser();a.fftSize=2048;old.call(this,a);window.__taps.push(a);}return old.call(this,d,...r);};});
 await p.goto(url);await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('shaffer-day-shift-v1')||'null');localStorage.setItem('shaffer-day-shift-sound','on');});await p.reload();await wait(900);
 const save=JSON.parse(require('fs').readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.position={x:22,z:-8};await p.evaluate(s=>localStorage.setItem('shaffer-day-shift-v1',s),JSON.stringify(save));await p.reload();await wait(500);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(2500);
 await p.getByRole('button',{name:/Gear and van shop/}).click();await wait(700);await p.getByRole('tab',{name:'Van'}).click();await wait(400);await p.getByRole('button',{name:/^Horn/}).click();await wait(1500);
 const listen=ms=>p.evaluate(async ms=>{const t0=performance.now();let peak=0,sum=0,n=0;const b=new Float32Array(2048);while(performance.now()-t0<ms){for(const a of window.__taps){a.getFloatTimeDomainData(b);for(const v of b){peak=Math.max(peak,Math.abs(v));sum+=v*v;n++;}}await new Promise(r=>setTimeout(r,35));}return {taps:window.__taps.length,peak:+(20*Math.log10(peak||1e-9)).toFixed(1),rms:+(10*Math.log10(sum/n||1e-12)).toFixed(1)};},ms);
 console.log('quiet '+JSON.stringify(await listen(1500)));
 for(const n of [/^Two polite/,/^Shave/,/^Angry/,/^Freight/]){await p.getByRole('button',{name:n}).click();console.log(String(n)+' '+JSON.stringify(await listen(1700)));await wait(500);}
 await shot('h0');
};
