// a combo in front of people, then air and a long slide in the van
const fs=require('fs');
module.exports=async({p,shot,url,wait})=>{
 const bad=[];p.on('pageerror',e=>bad.push(String(e.stack||e).slice(0,300)));
 const save=JSON.parse(fs.readFileSync(__dirname+'/save-late.json','utf8'));save.ride='foot';save.elapsed=45;save.position={x:22,z:-8};save.angle=1.57;
 await p.goto(url);await p.evaluate(s=>{localStorage.setItem('shaffer-day-shift-v1',s);localStorage.setItem('shaffer-day-shift-sound','off');},JSON.stringify(save));await p.reload();await wait(400);
 await p.getByRole('button',{name:'Continue'}).click();await p.waitForFunction(()=>window.__ds&&__ds.world.current&&!document.querySelector('[role=status]'),null,{timeout:60000});await wait(4000);
 console.log(await p.evaluate(()=>{const g=__ds.game;g.data.owned.includes('deck')||g.data.owned.push('deck');g.data.ride='skate';let n=0;__ds.world.current.rig.scene.traverse(o=>{});g.skate.fx.push({kind:'bank',power:5,text:'3200'});return g.data.money;}));await wait(500);await shot('w0');await wait(500);console.log(await p.evaluate(()=>[__ds.game.data.money,__ds.game.message].join(' | ')));
 for(let i=0;i<14;i++){const r=await p.evaluate(i=>{const g=__ds.game,q=[[22,-8],[60,-11],[95,112],[-20,-31],[-60,-11],[88,122]][i%6];if(i%2===0){g.data.position={x:q[0],z:q[1]};}const m=g.data.money;g.skate.fx.push({kind:'bank',power:5,text:'3200'});return m;},i);await wait(650);const m=await p.evaluate(()=>[__ds.game.data.money,__ds.game.message].join(' | '));if(Number(m.split(' ')[0])>r){console.log('tip',r,'->',m);await shot('w3');break;}}
 await p.evaluate(()=>{const g=__ds.game,v=g.data.van;g.data.ride='van';g.data.position={x:v.x,z:v.z};g.data.angle=v.angle;g.wheel.place(v.x,v.z,v.angle);});await wait(1500);
 await p.evaluate(()=>{const g=__ds.game,k=g.tick.bind(g);let once=true;g.tick=(...a)=>{k(...a);if(once&&g.driving){once=false;Object.defineProperty(g.wheel,'landed',{value:.92,writable:true,configurable:true});}};});await wait(420);await shot('w1');console.log(await p.evaluate(()=>[__ds.game.data.money,document.querySelector('[class*=feat]')?.textContent].join(' | ')));
 await wait(2400);await p.evaluate(()=>{const g=__ds.game;let t=0;const k=g.tick.bind(g);g.tick=(dt,...a)=>{k(dt,...a);t+=dt;if(t<2.6){g.wheel.slip=.9;g.wheel.pace=9;}};});await wait(3400);await shot('w2');console.log(await p.evaluate(()=>[__ds.game.data.money,document.querySelector('[class*=feat]')?.textContent].join(' | ')));
 console.log('bad',JSON.stringify(bad));
};
