// Pure simulation. Run with node scripts/test-day-shift.cjs from site/.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const ts = require('typescript');
const root = path.join(__dirname,'../app/games/day-shift');
const modules = new Map();
// Fix only the game's seed generator to make failures reproducible in CI.
let state=2718;
const seeded=Object.assign(Object.create(Math),{
  random:()=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return state/4294967296;}
});
function store(){
  const data=new Map();
  return {
    getItem:k=>data.get(k)??null, setItem:(k,v)=>data.set(k,v),
    removeItem:k=>data.delete(k), clear:()=>data.clear()
  };
}
const local=store(), session=store();
function load(name,base=root){
  const file=path.resolve(base,name+'.ts');
  if(modules.has(file))return modules.get(file);
  const api={};
  const {outputText}=ts.transpileModule(fs.readFileSync(file,'utf8'),{
    compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}
  });
  new Function('exports','require','localStorage','sessionStorage','Math',outputText)(
    api,id=>load(id,path.dirname(file)),local,session,seeded);
  modules.set(file,api);
  return api;
}
const {City,door,tasks,order,key,decode,shoreline}=load('cityGame');
const {clear,distance,nearby,vanRadius,canPark,recoverPosition}=load('travel');
const {HALF_W,HALF_H,lakes,roads}=load('cityMap');
const pond=lakes[1];
const {makeGrid,inspectGrid,playTile}=load('../night-shift/gridLogic');
const side=load('jobLogic');
const copy=obj=>JSON.parse(JSON.stringify(obj));
let routes=0;
function guide(g,dt=1/30){
  const goal=g.goal;
  assert.ok(goal,'missing goal');
  g.guide();
  assert.ok(g.route.length,'no route to '+goal.name);
  const frames=Math.ceil(80/dt);
  for(let frame=0;frame<frames && g.route.length;frame++)g.tick(dt,0,0);
  assert.ok(!g.route.length,'stuck going to '+goal.name+' at '+JSON.stringify(g.player));
  assert.equal(g.speed,0,'drift after guide to '+goal.name);
  routes++;
}
// Exercise every origin and destination at different frame rates and speeds.
for(const ride of ['foot','van'])for(const [i,from] of order.entries())for(const [j,to] of order.entries()){
  if(from===to)continue;
  const g=new City();
  g.data.ride=ride;
  if(i%2)g.data.owned.push('turbo','sprint');
  g.data.position=nearby(door(from),g.driving?vanRadius:.43);
  g.select(to);
  guide(g,[1/60,1/24,.1][(i+j)%3]);
  const arrived=copy(g.player);
  for(let t=0;t<20;t++)g.tick(.05,0,0);
  assert.deepEqual(g.player,arrived,'stopped guide moved');
  assert.equal(g.nearest,to,ride+' route from '+from+' to '+to);
}

// Load an independent simulation after every significant step.
let reloads=0;
function resume(g){
  g.save();
  const next=new City();
  assert.ok(next.load());
  assert.deepEqual(copy(next.data),copy(g.data));
  assert.equal(next.route.length,0);
  reloads++;
  return next;
}
function enterVan(g){
  if(!g.canBoard)g.toggleRide();
  for(let n=0;n<1200&&g.route.length;n++)g.tick(1/30,0,0);
  assert.equal(g.route.length,0,'auto walk to curb must finish');
  const {x,z}=g.data.van;
  assert.ok(clear(x,z,vanRadius),'unsafe van placement');
  assert.ok(distance(g.player,g.data.van)<4.7,'delivered out of reach');
  g.toggleRide();
  assert.ok(g.driving);
  assert.equal(distance(g.player,g.data.van),0);
}
for(const id of order){
  const g=new City();
  g.data.position=door(id);
  g.data.owned.push('deck');
  enterVan(g);
  g.board();
  assert.equal(g.data.ride,'skate');
  assert.ok(clear(g.player.x,g.player.z));
  assert.ok(distance(g.player,g.data.van)>1.5);
  g.board();
  assert.equal(g.data.ride,'foot');
  enterVan(g);
  g.toggleRide();
  assert.ok(!g.driving);
}
// The garage should start with a nearby dispatcher and space to call the van.
{
  const g=new City();
  assert.equal(g.nearest,'shop');
  assert.ok(!g.canBoard&&canPark(g.data.van,g.data.van.angle));
  g.toggleRide();
  assert.ok(!g.driving&&g.canBoard);
  g.toggleRide();
  assert.ok(g.driving);
}
// Start outside the original map bounds, then call the van and cross the city.
for(const sign of [-1,1]){
  const g=new City();
  g.data.position=recoverPosition({x:sign*(HALF_W-8),z:sign*(HALF_H-8)},false);
  assert.ok(Math.abs(g.player.x)>150);
  enterVan(g);g.select(sign<0?'station':'hollywood');guide(g,.1);
  assert.equal(g.nearest,g.data.track);
}
// Cross both northern bridges from the far bank. The routing grid must
// leave enough room to drive off the bridge without catching the riverbank.
for(const [road,id] of [['Hyperion Ave','lake'],['Fletcher Dr','stadium']]){
  const g=new City();
  const [x,z]=roads.find(r=>r.name===road).points.at(-1);
  g.data.ride='van';
  g.data.position=recoverPosition({x,z},true);
  g.data.owned.push('turbo');
  g.select(id);guide(g,.1);
  assert.equal(g.nearest,id);
}
for(const text of [null,'{}','not json','{"version":2}', '{"version":1,"position":{}}'])
  assert.equal(decode(text),null);
assert.equal(decode(JSON.stringify({...new City().data,completed:['downtown'],started:['downtown']})).completed.length,0);

// Saves from the old map have no mapVersion. Migrate once, keeping the
// player, parked van, jobs, rewards and boat progress independent.
{
  const legacy={version:1,position:{x:-42.65,z:-70.08},ride:'skate',owned:['deck'],
    started:['griffith','echo','stadium'],completed:['shop','river'],money:185,
    bestLine:350,tickets:[0,2],track:'griffith',mini:{griffith:{seed:74}},current:'griffith',
    van:{x:100,z:56,angle:1.25},lapTime:11.5};
  const migrate=data=>decode(JSON.stringify({...legacy,...data}));
  const save=migrate({});
  assert.equal(save.mapVersion,2);
  assert.deepEqual(save.position,door('griffith'));
  assert.ok(distance(save.van,door('station'))<4.7&&canPark(save.van,save.van.angle));
  assert.equal(save.van.angle,legacy.van.angle);
  for(const field of ['ride','owned','started','completed','money','bestLine','tickets','track','mini','current'])
    assert.deepEqual(save[field],legacy[field],field);
  assert.deepEqual(decode(JSON.stringify(save)),save);
  const driving=migrate({ride:'van',current:'',angle:-1});
  assert.ok(distance(driving.position,door('griffith'))<3.85);
  assert.deepEqual(driving.van,{...driving.position,angle:-1});
  const boat={boat:3,position:{x:22.3,z:30.85},angle:.7};
  const afloat=migrate({...boat,ride:'foot',current:''});
  assert.equal(afloat.boat,3);
  assert.equal(afloat.lapTime,11.5);
  assert.ok(distance(afloat.position,{x:pond.x+.5*(pond.rx-.4),z:pond.z-.25*(pond.rz-.4)})<.00001);
  assert.deepEqual(afloat.van,save.van);
  const docked=migrate({moored:boat,position:{x:31.35,z:31.92},ride:'foot',current:''});
  assert.deepEqual(docked.position,door('echo'));
  assert.deepEqual(docked.moored,{...boat,position:afloat.position});
  assert.deepEqual(decode(JSON.stringify(docked)),docked);
}

function finishPuzzle(g,id){
  const kind=tasks[id].type;
  assert.equal(g.data.current,id);
  let save=g.data.mini[id];
  if(typeof kind==='number'){
    const board=makeGrid(kind,save.seed);
    let values=board.initial,moves=0;
    while(moves<64){
      const info=inspectGrid(board,values);
      if(info.solved)break;
      values=playTile(board,values,info.hintIndex,info.hintStep);
      save.board={values,moves:++moves,hints:moves,assist:false};
      g=resume(g);save=g.data.mini[id];
      values=save.board.values;
    }
    assert.ok(inspectGrid(board,values).solved);
  }else{
    const layout=side.jobLayout(save.seed);
    let game=side.restore(kind,save.seed,save.text);
    for(let k=0;k<side.totals[kind];k++){
      if(kind==='stars'){
        const star=side.nextStar(layout,game.trail);
        assert.ok(side.neighbors(layout,game.trail).includes(star));
        game.trail.push(star);
      }else if(kind==='skate')game.tick=layout.skate[k];
      else assert.ok(Number.isInteger(layout[kind][k]));
      game.step++;
      save.text=JSON.stringify(game);
      g=resume(g);save=g.data.mini[id];
      game=side.restore(kind,save.seed,save.text);
      assert.equal(game.step,k+1);
    }
  }
  // Match the UI completion callback once the puzzle is solved.
  g.complete(id);
  return g;
}
for(const ride of ['foot','van']){
  let g=new City();
  let money=0;
  assert.equal(g.hallReady,false);
  g.accept('downtown');g.complete('downtown');
  assert.ok(!g.data.mini.downtown && !g.data.completed.length && !g.data.money);
  if(ride==='van')enterVan(g);
  for(const [n,id] of order.entries()){
    assert.equal(g.hallReady,id==='downtown');
    assert.equal(g.data.track,id);
    if(ride==='van'&&!g.driving)enterVan(g);
    guide(g);
    assert.equal(g.nearest,id);
    g.accept(id);
    g=resume(g);
    assert.ok(g.data.started.includes(id));
    if(id==='echo'){
      assert.ok(g.boating && !g.driving);
      g.board();g.toggleRide();g.select('shop');g.accept('shop');
      assert.equal(g.data.track,'echo');
      g.tick(.08,1,-1);g=resume(g);
      for(let i=0;i<shoreline.length;i++){
        assert.equal(g.data.boat,i);
        guide(g);
        g=resume(g);
      }
      assert.ok(g.data.lap>0 && !g.boating);
      assert.equal(g.nearest,'echo');
    }else if(g.objectives.length){
      for(let k=0;k<4 && !g.data.completed.includes(id);k++){
        guide(g);g=resume(g);
      }
    }else g=finishPuzzle(g,id);
    money+=tasks[id].pay;
    assert.equal(g.data.money,money,id);
    assert.deepEqual(g.data.completed,order.slice(0,n+1));
    assert.ok(!g.data.started.includes(id)&&!g.data.current&&!g.data.mini[id]);
    g=resume(g);
  }
  assert.equal(g.data.track,'');
  assert.equal(g.data.visited.length,11);
  assert.ok(g.data.owned.includes('deck'));
  g.buy('turbo');g.buy('turbo');g.buy('sprint');
  assert.equal(g.data.money,money-170);
  resume(g);
}
// Test summoning from real sidewalks and immediately giving the driver
// another destination, without teleporting the vehicle onto the route.
for(const [i,id] of order.entries()){
  let g=new City();
  g.select(id);
  guide(g);
  enterVan(g);
  g.tick(.1,1,-1);
  g=resume(g);
  const next=order[(i+1)%order.length];
  g.select(next);
  guide(g,.1);
  assert.equal(g.nearest,next);
}
{
  // The boat can be pointed at the far bank, stopped, reloaded and docked
  // partway through a lap without switching the player into the parked van.
  let g=new City();
  g.select('echo');guide(g);enterVan(g);g.accept('echo');
  const van=copy(g.data.van);
  g.go({x:pond.x+pond.rx*2,z:pond.z});
  for(let i=0;i<100;i++)g.tick(.1,0,0);
  assert.ok(!g.route.length);
  assert.equal(g.speed,0);
  assert.ok(Math.abs(g.player.x-(pond.x+pond.rx-.4))<.001);
  g=resume(g);
  guide(g);guide(g);
  assert.equal(g.data.boat,2);
  const lapTime=g.data.lapTime,position=copy(g.player);
  g.dock();g=resume(g);
  assert.equal(g.nearest,'echo');
  assert.equal(g.data.ride,'foot');
  assert.deepEqual(g.data.van,van);
  assert.equal(g.data.lap,0);
  g.tick(.1,0,0);
  g.accept('echo');
  assert.equal(g.data.boat,2);
  assert.equal(g.data.lapTime,lapTime);
  assert.deepEqual(g.player,position);
  while(g.boating)guide(g);
  assert.equal(g.data.moored,null);
  g.accept('echo');
  assert.equal(g.data.lapTime,0);
  assert.equal(g.data.boat,0);
}
{
  // A valid older local save must not eclipse newer session-only progress.
  const g=new City();
  g.data.days=2;
  g.save();
  const write=local.setItem;
  local.setItem=()=>{throw Error('quota');};
  g.data.days=3;
  const saved=resume(g);
  assert.equal(saved.saving,false);
  assert.equal(saved.data.days,3);
  local.setItem=write;
  saved.save();
  assert.equal(session.getItem(key),null);
  assert.equal(saved.saving,true);
  assert.equal(decode(local.getItem(key)).days,3);
  saved.guide();
  saved.tick(.05,0,0);
  assert.ok(saved.load());
  assert.equal(saved.speed,0);
  assert.equal(saved.route.length,0);
}
console.log('Day Shift passed '+routes+' guided routes and '+reloads+' reloads. All 11 jobs completed on foot and with the van.');
{
  const g=new City();
  assert.equal(g.stamp(),5);
  assert.equal(g.stamp(),0);
  g.jumpNow();
  g.tick(.05,0,0);
  const remaining=g.jump;
  assert.ok(remaining>0);
  g.jumpNow();
  assert.equal(g.jump,remaining);
  for(let i=0;i<14;i++)g.tick(.05,0,0);
  assert.equal(g.jump,0);
  g.complete('station');
  assert.equal(g.following,true);
  for(const id of order)if(id!=='station')g.complete(id);
  const next=resume(g);
  assert.equal(next.data.night,true);
  assert.equal(next.following,true);
  assert.deepEqual(next.data.photos,['shop']);
  console.log('Postcard, jump, companion and opening night saves passed.');
}
