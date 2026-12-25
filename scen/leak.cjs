// Save and exit, then Continue, over and over. Does every round give back what it took?
module.exports=async({p,url,wait})=>{
 const S=(f,a)=>p.evaluate(f,a),cdp=await p.context().newCDPSession(p),late=require('fs').readFileSync(__dirname+'/save-late.json','utf8');
 await p.goto(url);await S(s=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},late);await p.reload();await wait(700);
 const mem=async()=>{await cdp.send('HeapProfiler.enable');for(let i=0;i<3;i++){await cdp.send('HeapProfiler.collectGarbage');await wait(250);}const m=await cdp.send('Runtime.getHeapUsage');const {metrics}=await cdp.send('Performance.getMetrics').catch(()=>({metrics:[]}));const g=k=>metrics.find(q=>q.name===k)?.value;return {heap:(m.usedSize/1e6).toFixed(1)+' MB',buffers:((m.backingStorageSize??0)/1e6).toFixed(1)+' MB',nodes:g('Nodes'),listeners:g('JSEventListeners')};};
 await cdp.send('Performance.enable');console.log('title',JSON.stringify(await mem()));
 for(let i=0;i<+(process.env.ROUNDS||7);i++){
  await p.getByRole('button',{name:i?/Continue/:/Continue|Play now/}).first().click();await p.waitForFunction(()=>window.__ds?.world.current&&!document.querySelector('[role=status][class*=loading]'),null,{timeout:60000});await wait(3500);
  if(i%2){await S(()=>{__ds.ops.c.active=null;});await S(()=>new Promise(d=>{const t=setInterval(()=>{if(__ds.ops.stage){clearInterval(t);d();}},100);}));await S(()=>{__ds.ops.hq();__ds.show('site');});await wait(2000);}
  const a=await mem();await p.keyboard.press('Escape');await wait(400);let b=p.getByRole('button',{name:/Save and exit|Back to title/});if(!await b.count()){await p.getByRole('button',{name:/Pause/}).first().click();await wait(400);}await b.first().click();await wait(1500);
  console.log('round',i+1,i%2?'(from the garage)':'','playing',JSON.stringify(a),'title',JSON.stringify(await mem()));
 }
};
