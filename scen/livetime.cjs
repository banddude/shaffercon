// the real site, a new visitor each time: how long from tapping Free roam to standing in the city
module.exports=async({b,W,H})=>{const out=[];
 for(let k=0;k<+(process.env.N||4);k++){const c=await b.newContext({viewport:{width:W,height:H},deviceScaleFactor:2,hasTouch:true,isMobile:true}),p=await c.newPage();
  const t0=Date.now();await p.goto('https://shaffercon.com/games/day-shift/');await p.evaluate(()=>localStorage.setItem('shaffer-day-shift-sound','off'));const page=Date.now()-t0;await p.waitForTimeout(+(process.env.READ||1500));
  const t1=Date.now();await p.getByRole('button',{name:'Free roam'}).click();const drop=p.getByRole('button',{name:'Drop in'}),map=p.locator('[aria-label="City map"]');await Promise.race([drop.waitFor({timeout:40000}),map.waitFor({timeout:40000})]).catch(()=>{});const built=Date.now()-t1;if(await drop.count())await drop.click();await map.waitFor({timeout:40000});out.push(page+' + '+built+' ('+(Date.now()-t1)+')');await c.close();}
 console.log('page + city',out.join(' | '),'ms');};
