// every kind of game inside the game, one or two pictures of each
const fs=require('fs');
module.exports=async({p,shot,url,wait,W,H})=>{
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=0;save.position={x:22,z:-8};save.angle=0;
 const open=async()=>{await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(900);await p.evaluate(()=>{__ds.game.hour=15;});};
 const press=async(re,ms=2500)=>{try{await p.getByRole('button',{name:re}).first().click({timeout:ms});return true;}catch{console.log('no button',String(re));return false;}};
 const want=(process.env.ONLY||'rally,jam,swan,tacos,lake,shop,downtown,lab,call').split(',');await open();
 for(const m of want){
  if(m==='swan'){await p.evaluate(()=>{const g=__ds.game,c=[...document.querySelectorAll('x')];g.accept('echo');});await wait(200);await p.evaluate(()=>__ds.show('play'));await wait(1500);await shot('m-swan0');await p.keyboard.down('KeyW');await wait(2200);await shot('m-swan1');await p.keyboard.up('KeyW');await p.evaluate(()=>{__ds.game.dock();});await wait(500);continue;}
  await p.evaluate(()=>__ds.show('dispatch'));await wait(500);if(m===want[0])await shot('m-menu');
  if(m==='rally'){if(await press(/rally|Race|Drive/i)){await wait(5200);await shot('m-rally0');await p.keyboard.press('ArrowRight');await wait(900);await p.keyboard.press('ArrowLeft');await wait(1200);await shot('m-rally1');await p.keyboard.press('Escape');await wait(500);await shot('m-rally2');await press(/Leave|Quit|End/i);await wait(500);}}
  else if(m==='jam'){if(await press(/session|jam|Street skate/i)){await wait(2500);await shot('m-jam0');await p.keyboard.down('KeyW');await wait(900);await p.keyboard.press('KeyJ');await wait(260);await shot('m-jam1');await p.keyboard.up('KeyW');await p.keyboard.press('Escape');await wait(500);await press(/Leave|Quit|End/i);await wait(500);}}
  else{const names={tacos:/Taco/i,lake:/Charge/i,shop:/Bend/i,downtown:/Blackout/i,lab:/Lab/i,call:/Trouble/i};if(await press(names[m])){await wait(1800);await shot('m-'+m);await p.keyboard.press('Escape');await wait(300);await press(/Leave|Exit|Close|Back|Pause/i,900);await wait(400);}}
  if(await p.evaluate(()=>!!document.querySelector('[role=dialog] [aria-label=Close]')))await press(/^Close/,500);
 }
};
