// how long until you can play, a few times over
const fs=require('fs');
module.exports=async({b,url,W,H})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,{ride:'skate',position:{x:10,z:-11},angle:Math.PI/2});const rows=[];
 for(let k=0;k<+(process.env.N||4);k++){
  const ctx=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:1,hasTouch:true,isMobile:true}),p=await ctx.newPage();
  await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await p.waitForTimeout(500);
  const t0=Date.now();await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('[aria-label="Skating gestures"]'),null,{timeout:60000,polling:20});rows.push(Date.now()-t0);await p.waitForTimeout(2500);await ctx.close();
 }
 console.log((process.env.ROOT||'new').padEnd(9),'city after',rows.join(' '),'ms');
};
