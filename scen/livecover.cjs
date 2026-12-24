// the real site: the games page, and the title screen both ways up
module.exports=async({b,wait})=>{
 const fs=require('fs');
 for(const [n,u,w,h] of [['lc1','https://shaffercon.com/games/',390,844],['lc2','https://shaffercon.com/games/day-shift/',390,844],['lc3','https://shaffercon.com/games/day-shift/',844,390],['lc4','https://shaffercon.com/games/day-shift/',1280,720]]){
  const c=await b.newContext({viewport:{width:w,height:h},deviceScaleFactor:1,hasTouch:w<900,isMobile:w<900}),p=await c.newPage();const bad=[];p.on('response',r=>{if(r.status()>399)bad.push(r.status()+' '+r.url());});p.on('requestfailed',r=>bad.push('failed '+r.url().slice(0,120)));
  await p.goto(u+'?t='+Date.now(),{waitUntil:'load'});await wait(1500);const art=await p.evaluate(()=>performance.getEntriesByType('resource').map(r=>r.name).filter(n=>/covers/.test(n)));console.log(n,JSON.stringify(art.map(a=>a.split('/').pop())),JSON.stringify(bad));await p.screenshot({path:(process.env.OUT||'out')+'/'+n+'.jpg',type:'jpeg',quality:86});await c.close();
 }
};
