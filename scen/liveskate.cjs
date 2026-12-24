// the real site: load it like a phone on its side, get on the board, push, pop, flip. Anything missing or broken?
module.exports=async({p,shot,wait,W,H})=>{
 const bad=[];p.on('response',r=>{if(r.status()>=400)bad.push(r.status()+' '+r.url().slice(0,140));});p.on('pageerror',e=>bad.push('PAGE '+String(e).slice(0,200)));p.on('console',m=>{if(m.type()==='error')bad.push('console '+m.text().slice(0,160));});
 const t=Date.now();await p.goto('https://shaffercon.com/games/day-shift/');await p.evaluate(()=>{localStorage.clear();localStorage.setItem('shaffer-day-shift-sound','on');});await p.reload();console.log('page',Date.now()-t,'ms');await wait(500);
 const t1=Date.now();await p.getByRole('button',{name:'Free roam'}).click();const drop=p.getByRole('button',{name:'Drop in'}),map=p.locator('[aria-label="City map"]');await Promise.race([drop.waitFor({timeout:40000}),map.waitFor({timeout:40000})]).catch(()=>{});if(await drop.count())await drop.click();await map.waitFor({timeout:40000});console.log('city',Date.now()-t1,'ms');await wait(1500);
 await p.keyboard.press('KeyB');await p.locator('button[aria-label="Push"]').waitFor({timeout:8000});await wait(500);await shot('v0');
 const b=await p.locator('[aria-label="Skating gestures"] > div').boundingBox(),q=await p.locator('button[aria-label="Push"]').boundingBox();
 const cdp=await p.context().newCDPSession(p),tap=async(x,y,ms,dx=0,dy=0)=>{await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y,id:1}]});await wait(ms);if(dx||dy)for(const k of [.4,.8,1.2])await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+dx*k,y:y+dy*k,id:1}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});};
 await tap(q.x+q.width/2,q.y+q.height/2,60);await wait(420);await shot('v1');await wait(500);await tap(q.x+q.width/2,q.y+q.height/2,60);await wait(700);
 await tap(b.x+b.width/2,b.y+b.height*.75,380,-46,0);await wait(230);await shot('v2');await wait(1200);await shot('v3');
 console.log(await p.evaluate(()=>{const s=JSON.parse(localStorage.getItem('shaffer-day-shift-v1'));return JSON.stringify({pos:s.position,book:s.dispatch.trickBook,goals:s.dispatch.goals,coach:s.dispatch.coach});}));console.log('bad',JSON.stringify([...new Set(bad)],null,1));
};
