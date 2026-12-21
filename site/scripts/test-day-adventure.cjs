// Pure simulation. Run with node scripts/test-day-adventure.cjs from site/.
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
const {Adventure}=load('adventure');
const {courses,medal}=load('rally');
const {tricks,flick}=load('skate');
const {canPark,clear}=load('travel');
const {byId,places,lots,roads}=load('cityMap');
const g=new Adventure();
const home={...g.player};
g.tick(.05,0,0);g.save();
const other=new Adventure();assert.ok(other.load());
for(let frame=0;frame<120;frame++)g.tick(1/60,0,0);
g.save();assert.equal(other.newer(),false,'a clock-only change must not block another tab');
for(const c of courses){
  const clips=new Set();
  for(let s=4;s<c.length-2;s+=.2){
    for(const lane of [-1,0,1]){
      const {x,z,angle}=c.pose(s,lane);
      for(const p of [...places,...lots]){
        const w=p.w||12,d=p.d||9;
        for(const dy of [-1.9,0,1.9]){
         if(Math.abs(x+Math.sin(angle)*dy-p.x)<w/2+.89&&Math.abs(z+Math.cos(angle)*dy-p.z)<d/2+.89)clips.add([p.id||'lot',Math.round(p.x),Math.round(p.z),Math.floor(s/10)*10].join('/'));
        }
      }
    }
  }
  assert.deepEqual([...clips],[],c.name+' must clear buildings in all lanes');
  for(const dt of [.02,.1]){
    g.launch(c.id);
    const race=g.race;
    for(let step=0;!race.finished&&step<10000;step++){
      const gate=c.marks[race.data.next];
      if(gate)race.steer(gate.lane-race.data.lane);
      race.boost();g.raceTick(dt);
      if(step===200){
        g.save();
        const resume=new Adventure();assert.ok(resume.load());
        assert.equal(resume.log.rally.next,race.data.next);
        assert.equal(resume.log.rally.pickups,race.data.pickups);
        assert.equal(resume.log.rally.at,race.data.at);
      }
    }
    assert.equal(medal(race.data),'Gold');assert.equal(race.data.pickups,c.marks.length);
    const paid=g.data.money;g.leave();assert.equal(g.data.money,paid);assert.deepEqual(g.player,home);
  }
}
assert.deepEqual([[0,0],[-20,0],[20,0],[0,20],[0,-20],[-20,20],[20,20]].map(a=>flick(...a)),[0,1,2,3,4,5,6]);
g.session();
for(let i=0;i<tricks.length;i++){
  g.jumpNow(i);
  for(let f=0;f<46;f++){
    if(f===21)g.jumpNow();
    g.tick(1/50,i%2?1:-1,0);
  }
  assert.equal(g.jam.landed.length,i+1);
}
assert.ok(g.skate.score>0);g.save();
const restored=new Adventure();restored.load();restored.session(restored.log.jam);
assert.equal(restored.skate.score,g.skate.score);
while(restored.jam.left>0)restored.tick(.1,0,0);
assert.equal(restored.log.high,restored.skate.score);
restored.leave();
assert.deepEqual(restored.player,home);
g.data.money=0;g.save();assert.ok(g.stale);
const current=new Adventure();current.load();assert.equal(current.data.money,restored.data.money);
current.beginCall();current.fix('sample',false);
const robot=new Adventure();robot.load();assert.ok(robot.log.onCall);
robot.fix('fixed',true);const once=robot.data.money;robot.fix('again',true);assert.equal(robot.data.money,once);
robot.beginLab();robot.study('practice',false);
const lab=new Adventure();lab.load();assert.ok(lab.log.onLab);lab.study('done',true);assert.equal(lab.data.money,once+120);
const {rails}=load('rails');
const {bank,trickIndex,trickName,StreetSkate}=load('skate');
for(const [nose,left,right] of [[false,1,2],[true,11,10]]){
 assert.equal(trickIndex(flick(-40,0),nose),left);
 assert.equal(trickIndex(flick(40,0),nose),right);
 for(let dir=0;dir<bank;dir++){
  const index=trickIndex(dir,nose),t=tricks[index],sk=new StreetSkate();
  assert.equal(t.key,(nose?'Shift + ':'')+tricks[dir].key);
  assert.equal(t.hint,tricks[dir].hint);
  sk.pick(index,{x:0,z:0},0);
  assert.equal(sk.name,t.name);
  const shot=sk.pose(.60);
  assert.ok(t.flip ? shot.roll*t.flip<0 : !shot.roll);
  assert.ok(shot.pitch*(nose?1:-1)>0);
 }
}
assert.equal(trickName(11,true),'Fakie heelflip');
assert.equal(trickName(10),'Nollie kickflip');
const wallet=lab.data.money;
lab.session(undefined,true);
const game=lab;
assert.equal(tricks.length,18);
assert.equal(bank,9);
assert.deepEqual([[-30,-30],[30,-30]].map(a=>flick(...a)),[7,8]);
for(const dt of [1/60,1/30,.07,.1])for(const [i,r] of rails.entries())for(let kind=0;kind<4;kind++){
 game.resetLine(i);game.skate.setMode(kind);
 game.jumpNow(kind===0?1:0);
 for(let step=0;step<100&&game.jump;step++)game.tick(dt,0,0);
 const st=game.skate;
 assert.equal(st.lock?.rail.id,r.id,'missed '+r.name+' at '+dt);
 assert.equal(st.lock.kind,kind);
 const pose=st.pose(game.jump);
 assert.ok(kind===3?Math.abs(Math.abs(pose.spin)-Math.PI/2)<.001:pose.spin===0);
 assert.equal(Math.sign(pose.pitch)+0,kind===1?-1:kind===2?1:0);
 if(dt===.1&&i===0){
   game.save();const again=new Adventure();again.load();again.session(again.log.jam);
   assert.equal(again.skate.lock?.rail.id,r.id);assert.equal(again.skate.lock?.kind,kind);
 }
 for(let step=0;step<500&&st.lock;step++)game.tick(dt,kind?-st.balance*2:0,0);
 assert.notEqual(st.label,'Lost balance');assert.ok(st.spots.includes(r.id));
}
assert.equal(game.jam.left,60);
assert.equal(game.jam.moves.length,4);assert.equal(game.log.spots.length,rails.length);
for(const side of [1,-1]){
 game.resetLine(0);game.skate.setMode(0);game.jumpNow(1);
 for(let i=0;i<51;i++)game.tick(.02,0,0);
 assert.ok(game.skate.lock);game.jumpNow(2);game.skate.toggleManual(side);
 for(let i=0;i<55;i++)game.tick(.02,0,0);
 assert.equal(game.skate.manual,side);
 assert.equal(game.skate.lock,null);
 game.skate.toggleManual(side);game.tick(.02,0,0);
 assert.ok(game.skate.streak>=4);
}
assert.equal(game.jam.moves.length,6);
game.resetLine(0);game.jumpNow(1);
for(let i=0;i<10;i++)game.tick(.02,0,0);
game.jumpNow(3);
for(let i=0;i<38;i++)game.tick(.02,0,0);
assert.ok(game.skate.switched);assert.match(game.skate.name,/Backside flip/);
game.skate.lean=1;
for(let i=0;i<37;i++)game.tick(.02,0,0);
assert.equal(game.skate.lock,null);assert.equal(game.skate.streak,0);
game.leave();assert.equal(game.data.money,wallet);
console.log('All 6 rails × 4 moves × 4 frame rates, mid-grind reload, balance loss, manuals, late rotations and practice mode passed.');
console.log('PASS: all 18 pops, three rallies, repeat rewards, lesson and robot saves, recovery and stale-tab protection.');
const {activities,gigs}=load('cityGame');
for(const id of activities){
 local.clear();session.clear();
 const town=new Adventure();town.load();
 if(id==='downtown')town.data.completed=order.filter(place=>place!==id);
 town.accept(id);
 assert.equal(town.mission(id).title,gigs[id].title);
 const story=town.data.mini[id];
 assert.equal(story.activity,id);
 story.text='story';town.data.current='';town.save();
 const round=town.beginGig(id);town.updateGig(round,'another round',false);
 const again=new Adventure();assert.ok(again.load());
 assert.equal(again.log.activeGig,id);
 assert.equal(again.data.mini[id].text,'story');
 const resumed=again.beginGig(id);
 assert.equal(resumed.text,'another round');
 again.updateGig(resumed,'finished',true);
 again.updateGig(resumed,'finished',true);
 assert.equal(again.data.money,gigs[id].cash);
 assert.equal(again.log.gigWins[id],1);
 assert.equal(again.log.activeGig,null);
 if(id==='tacos')assert.equal(again.data.lunchBoost,90);
 const next=again.beginGig(id);
 again.updateGig(resumed,'duplicate',true);
 assert.equal(again.log.activeGig,id);
 again.updateGig(next,'finished',true);
 assert.equal(again.data.money,gigs[id].cash+gigs[id].repeat);
 delete again.data.mini[id].activity;
 again.save();
 const classic=new Adventure();assert.ok(classic.load());
 classic.accept(id);
 assert.equal(classic.mission(id).title,tasks[id].title);
 assert.equal(classic.data.mini[id].activity,undefined);
}
console.log('PASS: story and side gig saves, classic checkpoints, single payouts, lunch boost and replays.');
