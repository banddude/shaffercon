const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');

const file = path.join(__dirname, '../app/games/night-shift/game.ts');
const { outputText } = ts.transpileModule(fs.readFileSync(file, 'utf8'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
});
const api = {};
let stored = null;
new Function('exports', 'localStorage', outputText)(api, {getItem: () => stored});
const { Shift, jobs, getRecord } = api;
const dt = 1 / 60;

// Fuse and cabinet numbers are zero-based. Coordinate pairs are intermediate
// waypoints around vents. No direct movement, lighting or clock manipulation.
const routes = [
  ['f0','b0','f2','b2',[-1,-3],[4,-3],'f1','b1'],
  ['f0','b0','f2','b2',[0,2],'f1','b1'],
  ['f0','b1','f3','b2','f2','b0','f1','b3'],
  ['f2','b3',[-8.6,2],[-8.6,-1],'f1',[-7,-5],'b0',[-2,-6],[1,-6],'f3','b2',[6,1.6],'f0','b1'],
  ['f0','b2','f2','b3',[-5.3,-3.5],'f3','b4',[1,-3.8],[6.6,-3.7],'f1','b1',[7.2,3],'f4','b0'],
];

function travel(g, dest) {
  const point = Array.isArray(dest);
  const pad = !point && dest[0] === 'b';
  const target = point ? { x:dest[0], z:dest[1] } : (pad ? g.boxes : g.fuses)[Number(dest[1])];
  for (let i = 0; i < 6 / dt; i++) {
    const dx = target.x - g.player.x, dz = target.z - g.player.z;
    const d = Math.hypot(dx,dz);
    if (point ? d < .2 : pad ? g.active === Number(dest[1]) : target.used) {
      g.axis = { x:0, z:0 };
      return;
    }
    assert.equal(g.phase, 'run', g.job.place + ' stopped on route to ' + dest);
    g.axis = { x:dx/(d || 1), z:dz/(d || 1) };
    g.tick(dt);
  }
  assert.fail(g.job.place + ' stuck en route to ' + dest + ' at ' + JSON.stringify(g.player) + ' active ' + g.active);
}

function align(g) {
  for (let i=0; i < 2/dt && (!g.hit || g.lockDelay > 0); i++) g.tick(dt);
  const lit = g.done;
  g.action();
  assert.equal(g.done, lit+1);
}

const g = new Shift();
const sounds = [];
g.emit = sound => sounds.push(sound);
assert.equal(jobs.length,5);
assert.equal(routes.length,jobs.length);
assert.equal(g.phase,'intro');
g.tick(dt);
g.action();
assert.equal(sounds.length,0);
for (const [level, steps] of routes.entries()) {
  const previous = g.score;
  g.begin(level,previous);
  assert.equal(g.score,previous);
  assert.equal(g.phase,'run');
  for (const step of steps) {
    travel(g,step);
    if (g.active >= 0) align(g);
  }
  assert.equal(g.phase,'lab');
  const before = g.elapsed;
  g.tick(1);
  assert.equal(g.elapsed,before);
  g.completeLab(0);
  const end = level === jobs.length - 1 ? 'won' : 'clear';
  assert.equal(g.phase,end,g.job.place);
  assert.equal(sounds[sounds.length-1],end);
  assert.ok(g.score > previous && g.stars >= 1 && g.stars <= 3);
  assert.ok(g.fuses.every(f => f.used) && g.boxes.every(b => b.lit));
  assert.equal(g.carrying,false);
  const finalScore = g.score;
  g.action();
  g.tick(dt);
  assert.equal(g.score,finalScore);
}

const total = jobs.reduce((sum,j) => sum + j.boxes.length,0);
for (const s of ['fuse','light']) assert.equal(sounds.filter(e=>e===s).length,total);

// A miss retains the fuse. Button mashing during lockout cannot add misses.
sounds.length = 0;
g.begin(0);
travel(g,'f0');
travel(g,'b0');
assert.equal(g.active,0);
g.action();
g.action();
assert.equal(g.done,0);
assert.equal(g.carrying,true);
assert.equal(g.misses,1);
assert.equal(sounds[sounds.length-1],'miss');
align(g);
assert.equal(g.carrying,false);

// A paused run must never accept a dash, move the player or run the clock.
g.axis = {x:1,z:1};
g.tick(dt);
g.pause();
assert.equal(g.phase,'paused');
const snapshot = JSON.stringify(g);
g.tick(1);
g.action();
assert.equal(JSON.stringify(g),snapshot);

// Cross the first drone's path on its return sweep and dash through it.
sounds.length = 0;
g.begin(0);
travel(g,[0,3.64]);
for (let frame=0; frame<4/dt && g.elapsed<3.48; frame++) g.tick(dt);
g.axis = {x:0,z:-1};
g.action();
g.tick(.1);
g.tick(.11);
assert.ok(g.drones[0].stun>0 && g.score>0);
assert.equal(g.hearts,3);
g.action();
assert.deepEqual(sounds,['start','dash','stun']);

// Waiting on that path instead should cost three distinct hits. Retry
// restores the score from the checkpoint and all hearts.
sounds.length = 0;
g.begin(0,700);
travel(g,[0,.72]);
for (let i=0; i<18/dt && g.phase==='run'; i++) g.tick(dt);
assert.equal(g.phase,'lost');
assert.equal(g.hearts,0);
assert.equal(sounds.filter(s=>s==='hit').length,3);
assert.equal(sounds[sounds.length-1],'lost');
g.begin(g.level,g.checkpoint);
assert.equal(g.phase,'run');
assert.equal(g.score,700);
assert.equal(g.hearts,3);
assert.equal(g.done,0);

stored = 'malformed';
assert.deepEqual(getRecord(),{best:0,level:0,finished:false});
stored = JSON.stringify({best:-3,level:999,finished:'false'});
assert.deepEqual(getRecord(),{best:0,level:jobs.length-1,finished:false});
stored = JSON.stringify({best:300,level:2,finished:true});
assert.deepEqual(getRecord(),{best:300,level:2,finished:true});
console.log('Night Shift passed all '+jobs.length+' rooftops and '+total+' repairs, miss/recovery, pause, stun, loss, retry and saved progress.');

// A center hit awards the short boost and charges the Surge ability.
g.begin(0);
travel(g,'f0');travel(g,'b0');
for(let i=0;i<120 && !g.perfect;i++)g.tick(dt);
assert.ok(g.perfect);
g.action();
assert.equal(g.perfects,1);
assert.equal(g.energy,100);
assert.ok(g.boost);
g.surge();
assert.equal(g.energy,0);
assert.ok(g.drones.every(d=>d.stun>0));
for(let i=0;i<300;i++)g.tick(dt);
assert.equal(g.boost,false);

// A strike announces its target before firing. Immunity expires between
// strikes. The boss cannot follow a moving player after targeting.
g.begin(4);
for(let i=0;i<245;i++)g.tick(dt);
assert.ok(g.strike && g.strike.remaining>0);
const zone={...g.strike};
g.action();
for(let i=0;i<110;i++)g.tick(dt);
assert.equal(g.strike,null);
assert.ok(Math.hypot(zone.x-g.player.x,zone.z-g.player.z)>zone.radius);
assert.ok(sounds.includes('blast'));
g.begin(4);
for(let i=0;i<245;i++)g.tick(dt);
g.energy=100;g.surge();
assert.equal(g.strike,null);
assert.equal(g.energy,0);
g.completeLab(0);
assert.equal(g.phase,'run');
console.log('Overdrive, surge, boss targeting, dodge and cancellation passed.');
