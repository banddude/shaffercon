// Play the tap routes through the actual movement and collision simulation.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
function load(file, modules = {}) {
  const input = fs.readFileSync(path.join(__dirname, '../app/games/night-shift', file + '.ts'), 'utf8');
  const { outputText } = ts.transpileModule(input, {compilerOptions:{
    module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020,
  }});
  const api = {};
  new Function('exports','require',outputText)(api,name => modules[name]);
  return api;
}
const waypoints = load('waypoints');
const { planRoute } = waypoints;
const { Shift, jobs } = load('game', { './waypoints': waypoints });
const dist = (a,b) => Math.hypot(a.x-b.x,a.z-b.z);
let simulated = 0, checked = 0;
function open(g,p) {
  return Math.abs(p.x)<=9.48001 && Math.abs(p.z)<=6.46001 &&
    !g.vents.some(o=>Math.abs(p.x-o.x)<1.36999 && Math.abs(p.z-o.z)<1.03999) &&
    !g.boxes.some(o=>Math.abs(p.x-o.x)<1.01999 && Math.abs(p.z-o.z)<.82999);
}
function check(g,goal) {
  const route = planRoute(g,goal);
  let from = g.player;
  for (const to of route) {
    const d = dist(from,to);
    assert.ok(d>0, 'duplicate waypoint');
    for (let n=1, steps=Math.ceil(d*30); n<=steps; n++) {
      const x = from.x+(to.x-from.x)*n/steps, z = from.z+(to.z-from.z)*n/steps;
      assert.ok(open(g,{x,z}),g.job.place+' obstructed segment');
    }
    from = to;
  }
  const clamped = {x:Math.max(-9.48,Math.min(9.48,goal.x)),z:Math.max(-6.46,Math.min(6.46,goal.z))};
  assert.ok(dist(from,clamped) <= (open(g,clamped) ? .0001 : g.boxes.includes(goal) ? 1.25 : 2),g.job.place+' missed destination '+JSON.stringify({goal,from}));
  checked++;
  return route;
}
function walk(g,goal,reached) {
  g.route = check(g,goal);
  for(let step=0; step<420 && !reached() && g.active<0; step++) g.tick(1/60);
  assert.ok(reached(),g.job.place+' stalled at '+JSON.stringify(g.player)+' on path to '+JSON.stringify(goal));
  simulated++;
}
for (const [level,job] of jobs.entries()) {
  const start = (boost=0) => {
    const g = new Shift();
    g.begin(level);
    g.invuln=90; // Drone timing is deliberately independent of route planning.
    g.overdrive=boost;
    return g;
  };
  const game = start();
  assert.deepEqual(planRoute(game,game.player),[]);
  assert.deepEqual(planRoute(game,{x:NaN,z:0}),[]);
  assert.equal(check(game,{x:.5,z:5}).length,1);
  for(const vent of game.vents) check(game,vent);
  for(const chip of game.chips) check(game,chip);
  for(let x=-10;x<=10;x+=1.25) for(let z=-7;z<=7;z+=1.4) check(game,{x,z});
  // Repeatable off-center taps, including the narrow spaces between vents.
  let seed=75+level;
  const r=()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296};
  for(let i=0;i<180;i++) {
    const p={x:r()*18.96-9.48,z:r()*12.92-6.46};
    if(!open(game,p))continue;
    game.player=p;
    game.carrying=r()>.35;
    check(game,{x:r()*20-10,z:r()*14-7});
  }
  for(const boost of [0,10]) {
    for(const [k] of job.boxes.entries()){
      const g=start(boost);
      g.carrying=true;
      walk(g,g.boxes[k],()=>g.active===k);
    }
    for (const [j] of job.fuses.entries()) {
      const g=start(boost);
      walk(g,g.fuses[j],()=>g.fuses[j].used);
      for (const [k] of job.boxes.entries()) {
        const h=start(boost);
        h.player={x:h.fuses[j].x,z:h.fuses[j].z};
        h.carrying=true;
        walk(h,h.boxes[k],()=>h.active===k);
        h.needle=.6;
        h.action();
        h.invuln=90;
        // An automatic pickup already in range at this moment precedes walking.
        if (h.fuses.some((p,n)=>n!==j && dist(p,h.player)<(h.boost?1.75:1.05))) continue;
        walk(h,h.fuses[j],()=>h.fuses[j].used);
      }
    }
  }
}
console.log('Passed '+checked+' geometric tap paths and '+simulated+' simulated trips across '+jobs.length+' rooftops.');
