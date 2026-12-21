const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const file=path.join(__dirname,'../app/games/night-shift/game.ts');
const api={};
new Function('exports',ts.transpileModule(fs.readFileSync(file,'utf8'),{
  compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS},
}).outputText)(api);
const {Shift,jobs}=api;
const copy=value=>JSON.parse(JSON.stringify(value));
const g=new Shift();
const restored=new Shift();
const events=[];
const emit=s=>events.push(s);
restored.emit=emit;
function roundTrip(source){
  const save=copy(source.snapshot());
  const n=events.length;
  assert.equal(restored.restore(save),true,JSON.stringify(save));
  assert.deepEqual(copy(restored.snapshot()),save);
  assert.equal(restored.emit,emit);
  assert.equal(events.length,n);
  assert.deepEqual(restored.axis,{x:0,z:0});
  assert.deepEqual(restored.velocity,{x:0,z:0});
  assert.deepEqual(restored.route,[]);
  save.player.x=99;save.drones[0][0]=99;
  assert.notEqual(restored.player.x,99);
  assert.notEqual(restored.drones[0].x,99);
}
assert.equal(g.snapshot(),null);
for(let level=0;level<jobs.length;level++){
  g.begin(level,1200*level);
  roundTrip(g);
  g.route=[{x:-1,z:-1}];
  g.action();
  g.tick(.05);
  roundTrip(g);
  g.release();
  g.tick(.15);g.tick(.08);
  for(let i=0;i<g.boxes.length;i++){
    // Position only. Let the simulation pick up the fuse, engage the lock,
    // process a miss and award the points on the next successful try.
    g.release();
    g.player={x:g.fuses[i].x,z:g.fuses[i].z};
    g.tick(.01);
    assert.ok(g.carrying);
    roundTrip(g);
    g.player={x:g.boxes[i].x+1.15,z:g.boxes[i].z};
    g.tick(.01);
    assert.equal(g.active,i);
    g.action();
    assert.ok(g.lockDelay>0);
    g.pause();roundTrip(g);
    g.phase='run';
    for(let t=0;t<120 && (!g.perfect || g.lockDelay>0);t++){
      g.tick(.016);restored.tick(.016);
      assert.equal(restored.needle,g.needle);
    }
    g.action();restored.action();
    assert.equal(restored.score,g.score);
    assert.equal(g.done,i+1);
    roundTrip(g);
  }
  assert.equal(restored.phase,'lab');
  g.phase='paused';roundTrip(g);
  assert.equal(restored.phase,'lab');
  restored.completeLab(0);
  assert.equal(restored.snapshot(),null);
}
g.begin(4,500);
while(!g.strike)g.tick(.05);
roundTrip(g);
const saved=copy(g.snapshot());
const before=JSON.stringify(restored);
for(const bad of [null,{},[],false,42,{v:2},...[
  {v:0},{level:5},{score:499},{score:Infinity},{done:1},{phase:'lab'},
  {carrying:true},{active:0},{hearts:0},{chips:8},{elapsed:NaN},{motion:-1},
  {player:null},{player:{x:55,z:1}},{needle:5},{energy:110},{cooldown:-1},
  {strike:{...saved.strike,radius:99}},{strike:undefined},{fuses:4},{boxes:2},
  {drones:[]},{drones:[[0,0,5],...saved.drones.slice(1)]},
].map(edit=>({...saved,...edit}))]){
  assert.equal(restored.restore(bad),false);
  assert.equal(JSON.stringify(restored),before);
  assert.equal(restored.emit,emit);
}
for(let i=0;i<19;i++)restored.tick(.1);
assert.equal(restored.strike,null);
assert.equal(restored.hearts,saved.hearts);
g.energy=100;g.surge();
roundTrip(g);
assert.equal(restored.drones[0].stun,4);
g.phase='lost';assert.equal(g.snapshot(),null);
console.log('Night Shift save checks passed on all five rooftops.');
