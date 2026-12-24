// the skate list and trick book, every tab
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));Object.assign(save,{ride:'skate',position:{x:-14,z:24},angle:Math.PI/2});
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&document.querySelector('[aria-label="Skating gestures"]'),null,{timeout:60000});await wait(500);
 await p.getByRole('button',{name:'Skate list and trick book'}).click();await wait(500);await shot('k0');let i=1;
 for(const n of ['Flips','Grinds','Grabs']){await p.getByRole('button',{name:n,exact:true}).click();await wait(250);await shot('k'+i++);}
 await p.evaluate(()=>{const d=[...document.querySelectorAll('*')].filter(e=>e.scrollHeight>e.clientHeight+40&&getComputedStyle(e).overflowY!=='visible').pop();if(d)d.scrollTop=d.scrollHeight;});await wait(200);await shot('k4');
};
