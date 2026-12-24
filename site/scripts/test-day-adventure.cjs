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
  // Use the same clear run-up for each input. An uninterrupted zigzag
  // across town goes directly through the side of the Elysian rail.
  g.resetLine(0);
  g.jumpNow(i);
  for(let f=0;f<46;f++){
    if(f===21)g.jumpNow();
    // Steer gently. A stick held hard over adds a spin and makes a new trick.
    g.tick(1/50,i%2?.3:-.3,0);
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
// Preserve gesture symmetry, actual rotations and independent progress for all
// four setups. Codes identify what was landed, regardless of the input route.
const {resolveTrick,bookSize,airtime}=load('skate');
const book=[],catalog=new Set();
for(const [switched,nose,fs,left,right,base] of [
 [false,false,1,1,2,0],[false,true,1,11,10,15],
 [true,false,-1,2,1,30],[true,true,1,10,11,45]
]){
 assert.equal(trickIndex(1,nose,switched),left);
 assert.equal(trickIndex(2,nose,switched),right);
 const id=i=>i+Number(nose)*bank;
 const pos={x:500,z:500},end={x:500,z:505};
 const land=st=>st.step(.03,0,end,0,5,1);
 const expected=['Frontside 180','Nollie FS 180','Switch FS 180','FS Half Cab'][base/15];
 assert.equal(trickName(id(4),switched),expected);
 for(const [slot,[kind,dir]] of [[0,0],[1,0],[2,0],[3,0],[4,0],[5,0],[6,0],[7,0],[8,0],[0,-1],[3,1],[1,1],[1,-1],[2,1],[2,-1]].entries()){
   const st=new StreetSkate(book,switched);
   const move=resolveTrick(id(kind),switched,dir);
   assert.equal(move.code,base+slot);
   catalog.add(move.name);
   if(dir)st.direct(dir,0);
   assert.equal(st.preview(id(kind),0),move.name);
   assert.ok(st.pick(id(kind),pos,0));
   assert.equal(st.armed,0);
   assert.equal(st.changeStance(),false);
   const pose=st.pose(.12);
   const turn=kind===4?fs:kind<3?fs*dir:0;
   const yaw=pose.yaw/Math.PI-Number(switched);
   assert.ok(Math.abs(yaw-turn)<.00001,move.name);
   if(turn||kind===3)assert.ok(Math.abs(pose.spin/Math.PI-(turn||fs*(dir||-1)))<.00001,move.name);
   if(kind===1||kind===2)assert.equal(Math.sign(pose.roll),(kind===1?-1:1)*(switched?-1:1));
   land(st);
   assert.equal(st.switched,switched!==!!turn);
   assert.equal(st.last,base+slot);assert.equal(st.name,move.name);
   assert.equal(book.length,base+slot+1);
 }
 for(const d of [1,-1])for(const kind of [0,1,2]){
   const st=new StreetSkate(book,switched);
   st.pick(id(kind),pos,0);
   const before=st.pose(.45);
   st.pick(id(d>0?4:3),pos,.45);
   assert.equal(st.pose(.45).yaw,before.yaw);
   assert.equal(st.pose(.45).spin,before.spin);
   assert.ok(Math.abs(st.pose(.14).spin/Math.PI-fs*d)<.0001);
   land(st);
   assert.equal(st.switched,!switched);
   assert.equal(st.name,trickName(id(kind),switched,d));
   assert.equal(st.last,resolveTrick(id(kind),switched,d).code);
 }
 assert.equal(book.length,base+15);
}
assert.equal(book.length,60);assert.equal(catalog.size,bookSize);
assert.equal(trickName(9,true,-1),'Half Cab');
assert.equal(trickName(10,true,-1),'Half Cab flip');
assert.equal(trickName(11,true,1),'FS Half Cab heel');
// Rail names come from takeoff side, even after a 180 or a mid-rail reload.
for(const switched of [false,true])for(const sign of [-1,1])for(const side of [-1,0,1])for(const trick of [0,4])for(const kind of [0,1,2,3]){
 const st=new StreetSkate([],switched),angle=sign>0?0:Math.PI;
 const x=83+sign*side*(switched?-.5:.5);
 const end={x,z:sign>0?119:123};
 st.setMode(kind);st.pick(trick,{x,z:end.z-sign*4},0);
 st.step(.04,.15,end,angle,7,.3);
 st.step(.04,.05,end,angle,7,.3);
 assert.equal(st.lock?.side,side);
 assert.equal(st.railName,(side===1?'FS ':side===-1?'BS ':'')+load('skate').grindNames[kind]);
 const saved=st.checkpoint(),a=st.pose(0);
 const copy=new StreetSkate([],st.switched);copy.setMode(kind);copy.restoreRide(saved,end,angle);
 assert.equal(copy.railName,st.railName);assert.equal(copy.pose(0).yaw,a.yaw);
 if(kind===3)assert.equal(Math.sign(a.spin),(side===1?-1:1)*(st.switched?-1:1));
 copy.pick(0,end,0);
 assert.equal(copy.pose(airtime).yaw,a.yaw);
}
console.log('PASS: 60 unique tricks, all stances, 24 late turns and 96 rail approach cases.');
const wallet=lab.data.money,had=[...lab.log.goals];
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
for(const dt of [.016,.033,.07,.1])for(const switched of [false,true])for(const side of [-1,1])for(const [i,r] of rails.entries()){
 game.resetLine(i);
 if(game.skate.switched!==switched)game.changeStance();
 game.skate.direct(side,0);
 game.resetLine(i);
 assert.equal(game.railEntry,side===1?'FS':'BS',r.name+' setup');
 assert.equal(game.skate.armed,0);
 game.skate.setMode(3);game.jumpNow(0);
 for(let n=0;game.jump&&n<100;n++)game.tick(dt,0,0);
 assert.equal(game.skate.lock?.side,side,r.name+' side');
 assert.equal(game.skate.switched,switched);
}
game.resetLine(0);game.changeStance();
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
game.resetLine(0);
assert.equal(game.skate.switched,true);
game.skate.direct(-1,0);game.jumpNow(bank);
for(let i=0;i<48;i++)game.tick(.02,0,0);
assert.equal(game.skate.name,'Half Cab');
assert.equal(game.skate.switched,false);
game.resetLine(2);game.changeStance();game.resetLine(3);
assert.equal(game.skate.switched,true);
const reloaded=new Adventure();reloaded.load();reloaded.session(reloaded.log.jam);
assert.equal(reloaded.skate.switched,true);
assert.ok(reloaded.skate.collection.includes(54));
assert.ok(reloaded.skate.collection.includes(12));
const {skateList}=load('skateList');
const listPay=skateList.filter(q=>game.log.goals.includes(q.id)&&!had.includes(q.id)).reduce((n,q)=>n+q.pay,0);
assert.ok(game.log.goals.includes('kickflip')&&game.log.goals.includes('grind'));
game.leave();assert.equal(game.data.money,wallet+listPay);
assert.ok(game.log.trickBook.includes(54));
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
// Same geometry for drawing, broad phase queries, sweep contacts and saves.
const {skateLines,skateSolids}=load('rails');
const {approach,sweepBoard}=load('skateCollision');
const all=skateLines(),solids=skateSolids();
assert.equal(new Set(all.map(r=>r.id)).size,all.length);
assert.ok(all.length>300&&solids.length>800);
const kinds=new Set(all.map(r=>r.kind));
for(const kind of ['bench','planter','bridge','curb','bar','ledge'])assert.ok(kinds.has(kind),kind);
for(const rail of all){
 for(const dir of [1,-1]){
  const a=dir===1?rail.a:rail.b,b=dir===1?rail.b:rail.a;
  const length=Math.hypot(b.x-a.x,b.z-a.z);
  const ux=(b.x-a.x)/length,uz=(b.z-a.z)/length,angle=Math.atan2(ux,uz);
  const at=t=>({x:a.x+ux*t,z:a.z+uz*t});
  assert.equal(approach(at(.44),angle)?.rail.id,rail.id);
  const rider=new StreetSkate();const p=at(.44);
  rider.pick(0,at(-6),0);
  rider.step(.06,.032,p,angle,7,.43);
  rider.step(.04,0,p,angle,7,.25);
  assert.equal(rider.lock?.rail.id,rail.id,'lock '+rail.id);
  rider.grind(.18,p,0,0);
  const copy=new StreetSkate();copy.restoreRide(rider.checkpoint(),p,angle);
  assert.equal(copy.lock?.rail.id,rail.id,'load '+rail.id);
  rider.pick(0,p,0);
  assert.ok(rider.spots.includes(rail.id));
 }
}
const bench=all.find(r=>r.kind==='bench');
const cx=(bench.a.x+bench.b.x)/2,cz=bench.a.z;
for(const direction of [1,-1]){
 const from={x:cx,z:cz-direction*1.1},to={x:cx,z:cz+direction*1.1};
 const end={...to},high={...to};
 const hit=sweepBoard(from,end,direction===1?0:Math.PI,()=>0,'','');
 assert.equal(hit?.hit,'bench');
 assert.ok((cz-end.z)*direction>.42);
 assert.equal(sweepBoard(from,high,0,()=>1.22,'',''),null);
 assert.ok(Math.abs(high.z-to.z)<1e-5);
}
const late=new StreetSkate();
late.pick(1,{x:cx,z:cz-1.22},0);
const front={x:cx,z:cz-.4};
assert.equal(late.move({x:cx,z:cz-1.22},front,0,.78,.04,11),0);
assert.ok(late.bailed&&!late.lock&&!late.start&&late.score===0);
assert.equal(late.pick(0,front,0),false);
assert.equal(late.pick(0,front,0),false,'a slam takes a moment');
late.step(.7,0,front,0,0,0);
assert.ok(late.pick(0,front,0));
const curb=all.find(r=>r.kind==='curb');
const pole=solids.find(p=>p.kind==='lamp');
for(const y of [0,1.29]){
 const p={x:pole.x+.9,z:pole.z};
 const impact=sweepBoard({x:pole.x-1,z:pole.z},p,Math.PI/2,()=>y,'','');
 assert.equal(impact?.hit,'lamp post');assert.ok(p.x<pole.x-.35);
}
console.log('PASS:',all.length,'grindable edges in both directions, mid-ride saves, street obstacles, clearance, bails and recovery.');
const parked={x:88,z:-55.22,angle:Math.PI/2};
const vanContact=sweepBoard({x:84.1,z:parked.z},{x:87.5,z:parked.z},Math.PI/2,()=>1.28,'','',parked);
assert.equal(vanContact?.hit,'van');
const {riverBar}=load('rails');
for(let i=-5;i<=10;i++)assert.ok(clear(riverBar.a.x+i,riverBar.a.z),'river approach');
const collision=new StreetSkate();
assert.equal(collision.move({x:2,z:3},{x:2,z:3},0,0,.05,9,8),0);
assert.ok(collision.bailed);

// New tricks: every grind can be called in the air, spins come from the
// stick, grabs come off a loaded pop and ramps throw you.
const {grinds,moveId,grabs,slamTime}=load('skate');
const {ramps,rampAt,rampBlocks,face}=load('ramps');
const {decks,reached}=load('skateList');
assert.equal(new Set(grinds.map((_,k)=>moveId(k))).size,grinds.length);
assert.ok(!grinds.some((_,k)=>[4,5].includes(moveId(k))),'manuals keep their old places');
local.clear();session.clear();
const sk8=new Adventure();sk8.session(undefined,true);
const seen=new Set();
for(const [i,r] of rails.entries())for(let dir=1;dir<9;dir++)for(const dt of [1/60,.05,.1]){
 sk8.resetLine(i);sk8.jumpNow(0);sk8.tick(dt,0,0);sk8.tick(dt,0,0);
 let name='';for(let n=0;n<200&&!sk8.skate.lock&&sk8.jump;n++){name=sk8.skate.call(dir,sk8.player,sk8.data.angle,sk8.jump,sk8.speed)||name;if(name&&n>1)sk8.skate.setMode(sk8.skate.mode);sk8.tick(dt,0,0);if(name)break;}
 const kind=sk8.skate.mode;
 for(let n=0;n<200&&!sk8.skate.lock&&sk8.jump;n++)sk8.tick(dt,0,0);
 assert.ok(sk8.skate.lock,r.name+' swipe '+dir);assert.equal(sk8.skate.lock.kind,kind);seen.add(kind);
 const pose=sk8.skate.pose(0);assert.ok(Number.isFinite(pose.height)&&pose.height>r.height-.3&&pose.height<r.height+.6,grinds[kind].name+' height');
 assert.ok(Math.abs(pose.shift)<=.5);
}
for(const k of [1,2,3,4,5,6,7,8,9,10])assert.ok(seen.has(k),grinds[k].name+' has a swipe');
// A long hold on a ramp jump turns all the way to a 540 and lands clean.
for(const side of [1,-1])for(const switched of [false,true]){
 const st=new StreetSkate([],switched),p={x:500,z:500};assert.ok(st.ramp(p,1,1.15));
 let left=st.span;for(;left>0;left-=1/60){st.twist(1/60,side,left);const y=st.pose(left);assert.ok(Number.isFinite(y.yaw));p.z+=.12;st.step(1/60,Math.max(0,left-1/60),p,0,7,.12);}
 assert.equal(st.feat.turns,3);assert.equal(st.switched,!switched);assert.match(st.names[0],/540/);
 const flat=new StreetSkate([],switched);flat.pick(0,{x:0,z:0},0);for(let q=flat.span;q>0;q-=1/60)flat.twist(1/60,side,q);
 assert.ok(Math.abs(Math.sin(flat.pose(0).yaw))<1e-6,'a spin always finishes');
}
for(let dir=1;dir<9;dir++){
 const st=new StreetSkate(),p={x:500,z:500};st.pick(0,p,0,1);assert.ok(st.grab(dir)===grabs[dir].name);
 for(let q=st.span;q>0;q-=1/60){p.z+=.1;st.step(1/60,Math.max(0,q-1/60),p,0,6,.1);}
 assert.equal(st.feat.grab,grabs[dir].name);assert.ok(st.score>150);
}
for(const r of ramps){
 sk8.skate.clear();sk8.stop();
 const s=Math.sin(r.angle),c=Math.cos(r.angle);
 for(let u=-8;u<13;u+=.5)assert.ok(clear(r.x+s*u,r.z+c*u,.43,false),r.name+' has room');
 sk8.data.position={x:r.x-s*7,z:r.z-c*7};sk8.data.angle=r.angle;
 let peak=0;for(let n=0;n<240&&!(peak&&!sk8.jump);n++){sk8.tick(1/60,s,c);if(sk8.jump)peak=Math.max(peak,sk8.skate.pose(sk8.jump).height);}
 assert.ok(peak>2.1,r.name+' throws you '+peak.toFixed(2));
 assert.ok(rampBlocks(r.x+s*1.4,r.z+c*1.4,{x:r.x+s*3,z:r.z+c*3}),'no riding in the back');
 assert.ok(!rampBlocks(r.x-s*1.4,r.z-c*1.4,{x:r.x-s*3,z:r.z-c*3}));
 assert.ok(Math.abs(face(r,1)-r.h)<1e-9&&face(r,0)===0);assert.ok(rampAt(r));
}
assert.ok(slamTime>.8);assert.equal(decks[0].at,0);assert.ok(skateList.length>=decks.at(-1).at);
assert.equal(new Set(skateList.map(q=>q.id)).size,skateList.length);
{const st=new StreetSkate();st.pick(0,{x:0,z:0},0);st.step(1,0,{x:0,z:4},0,6,4);assert.deepEqual(reached([],st,0).map(q=>q.id),['ollie']);assert.deepEqual(reached(['ollie'],st,0),[]);}
console.log('PASS: '+grinds.length+' grinds called by swipe on every rail, 540s, eight grabs, '+ramps.length+' ramps and the skate list.');
// The contracting career travels inside the same save as the city.
{
 local.clear();session.clear();
 const one=new Adventure();one.company={v:2,day:4,rank:1};one.data.money=88;one.save();
 const two=new Adventure();assert.ok(two.load());assert.deepEqual(two.company,{v:2,day:4,rank:1});assert.equal(two.data.money,88);
 two.company={v:2,day:5,rank:1};two.save();assert.ok(one.newer(),'another tab notices the new day');
 const three=new Adventure();three.load();assert.equal(three.company.day,5);
 local.clear();const none=new Adventure();none.load();assert.equal(none.company,null);
 console.log('PASS: the career saves with the city and respects other tabs.');
}
// The LA list: every line can be finished, pays once and stays finished.
{
 const {deeds}=load('deeds');local.clear();session.clear();
 assert.equal(new Set(deeds.map(d=>d.id)).size,deeds.length);for(const d of deeds)assert.ok(d.pay>0&&d.need>0&&d.title.length<27&&d.how&&d.line,d.id);
 const g=new Adventure(),start=g.data.money;g.deed('mess',14);assert.deepEqual(g.log.list,[]);assert.equal(g.far('mess'),14);
 g.deed('mess');assert.deepEqual(g.log.list,['mess']);assert.equal(g.data.money,start+30);g.deed('mess',99);assert.equal(g.data.money,start+30,'pays once');
 g.deed('clean',500,true);g.deed('clean',300,true);assert.equal(g.far('clean'),500);g.deed('nonsense');assert.equal(g.earned.length,1);g.save();
 const again=new Adventure();assert.ok(again.load());assert.deepEqual(again.log.list,['mess']);assert.equal(again.far('clean'),500);again.deed('mess',50);assert.equal(again.data.money,start+30);
 // The ones that are counted elsewhere finish on their own.
 again.log.tape=[0,1,2,3,4];again.helped=3;for(let i=0;i<4;i++)again.tick(.5,0,0);for(const id of ['tape','help'])assert.ok(again.log.list.includes(id),id);
 // Driving off a ramp counts twice: once for the list, once for the ramp.
 const {ramps}=load('ramps'),van=new Adventure(),r=ramps[0],s=Math.sin(r.angle),c=Math.cos(r.angle);van.data.ride='van';van.data.position={x:r.x-s*16,z:r.z-c*16};van.data.van={...van.data.position,angle:r.angle};van.data.angle=r.angle;
 for(let i=0;i<360&&!van.log.air.length;i++)van.tick(1/60,s,c);assert.deepEqual(van.log.air,[r.id]);assert.ok(van.log.list.includes('ramp'));
 console.log('PASS: '+deeds.length+' things on the LA list, counted, paid once and saved.');
}
// The van shop: pay once, keep it forever, and no gold until the whole list is done.
{
 const {trims,readRig,stock}=load('vanshop'),{deeds}=load('deeds');local.clear();session.clear();
 assert.equal(new Set(trims.map(t=>t.id)).size,trims.length);for(const t of trims)assert.ok(t.name&&t.line&&t.cost>=0&&(t.slot!=='paint'||Number.isInteger(t.color)),t.id);
 for(const slot of ['paint','roof','horn'])assert.ok(trims.some(t=>t.slot===slot&&t.id===stock[slot]&&!t.cost),slot+' starts with something free');
 const g=new Adventure();g.data.money=300;assert.equal(g.fit('midnight'),false,'costs more than you have');assert.equal(g.log.rig.paint,'white');assert.equal(g.data.money,300);
 assert.equal(g.fit('blue'),true);assert.equal(g.log.rig.paint,'blue');assert.ok(g.log.list.includes('paint'));const left=g.data.money;assert.equal(left,300-250+deeds.find(d=>d.id==='paint').pay);
 assert.equal(g.fit('white'),true);assert.equal(g.fit('blue'),true);assert.equal(g.data.money,left,'pays once');assert.equal(g.fit('gold'),false);assert.equal(g.fit('rocket'),false);
 const again=new Adventure();assert.ok(again.load());assert.deepEqual(again.log.rig,{paint:'blue',roof:'ladder',horn:'two',own:['blue']});
 again.log.list=deeds.map(d=>d.id);assert.equal(again.fit('gold'),true);const third=new Adventure();assert.ok(third.load());assert.equal(third.log.rig.paint,'gold');
 // Saves from before the shop, and saves somebody has been at.
 for(const bad of [undefined,null,7,'x',[],{paint:'disco',roof:'purple',horn:9,own:'all'},{paint:'midnight',own:['nope']}])assert.deepEqual(readRig(bad),{...stock,own:[]});
 console.log('PASS: the van shop charges once, saves, and keeps the gold paint for last.');
}
// Lifts: people at the curb, a ride across town, stars, money, and nobody left standing in a wall.
{
 const {Lifts,curbs,drop,near,riders,stopped}=load('lifts'),{deeds}=load('deeds'),{distance,canPark:park}=load('travel');local.clear();session.clear();
 assert.ok(curbs().length>200);for(const c of curbs())assert.ok(clear(c.x,c.z,.45)&&clear(c.x+Math.sin(c.yaw)*2.6,c.z+Math.cos(c.yaw)*2.6,1.1),'somebody can stand here with a van in front of them');
 for(const p of places){const d=drop(p.id);assert.ok(park(d,0),p.id+' has somewhere to pull up');assert.ok(distance(d,{x:p.x-1.65,z:p.z+5.92})<8);}
 for(const r of riders){assert.ok(r.yay.length&&r.ouch.length&&r.bye.length===3);for(const line of [r.hop,r.dull,r.late,...r.yay,...r.ouch,...r.bye])assert.ok(line.length<66,line);}
 // Drive somebody the whole way, the way they like it or not.
 const ride=(taste,feel,speed=10.5)=>{
  const l=new Lifts(()=>seeded.random());l.on=true;const v={x:20,z:-18,driving:false,pace:0,slip:0,hit:0,landed:0};
  for(let tries=0;tries<4000;tries++){l.step(1.2,v);const o=l.offers.find(q=>q.who.taste===taste);if(!o){l.offers=[];continue;}
   l.step(.1,{...v,x:o.x,z:o.z,driving:true,pace:stopped+2});assert.equal(l.ride,null,'nobody jumps into a moving van');l.step(.1,{...v,x:o.x,z:o.z,driving:true});assert.ok(l.ride);assert.ok(l.said);
   const r=l.ride,len=r.far*1.32;let d=0;for(let t=0;l.ride&&t<300;t+=.1){d+=speed*.1;const f=Math.min(1,d/len);l.step(.1,{x:o.x+(r.to.x-o.x)*f,z:o.z+(r.to.z-o.z)*f,driving:true,pace:f<1?speed:0,slip:0,hit:0,landed:0,...(f<1?feel(t):{})});}
   assert.ok(l.paid,'everybody gets there');assert.ok(l.paid.pay>=16&&l.paid.pay<=130,l.paid.pay);assert.equal(l.paid.streak,l.paid.stars>3?1:0);assert.equal(l.ride,null);return l.paid.stars;
  }throw new Error('nobody '+taste);
 };
 const every=(s,k)=>t=>Math.floor(t/s)!==Math.floor((t-.1)/s)?k:{};
 assert.ok(ride('calm',()=>({}))>=4);assert.ok(ride('calm',every(4,{hit:.4}))<=2);assert.ok(ride('wild',every(5,{landed:.6}))>=5);assert.ok(ride('wild',()=>({}),4.5)<=3);assert.ok(ride('fast',()=>({}))>=4);assert.ok(ride('fast',()=>({}),4.2)<=2);
 // In the real game it pays, counts and saves, and the arrow points at the drop-off only while you are at the wheel.
 const g=new Adventure();g.lifts.on=true;g.data.ride='van';g.data.van={...g.player,angle:0};for(let i=0;i<90&&!g.lifts.offers.length;i++)g.tick(.1,0,0);
 const o=g.lifts.offers[0],put=(p)=>{g.data.position={x:p.x,z:p.z};g.data.van={x:p.x,z:p.z,angle:0};g.wheel.place(p.x,p.z,0);};put({x:o.x+Math.sin(o.yaw)*3,z:o.z+Math.cos(o.yaw)*3});g.tick(.1,0,0);assert.ok(g.lifts.ride);
 assert.equal(g.goal.name,g.lifts.ride.to.name);const cash=g.data.money;put(g.lifts.ride.to);for(let i=0;i<4;i++)g.tick(.1,0,0);assert.equal(g.lifts.ride,null);assert.equal(g.dropped.length,1);assert.equal(g.log.lifts.n,1);assert.equal(g.data.money,cash+g.dropped[0].pay);assert.equal(g.far('lift'),1);
 const again=new Adventure();assert.ok(again.load());assert.equal(again.log.lifts.n,1);assert.ok(again.log.lifts.stars>=1&&again.log.lifts.stars<=5);
 // Leave them in the van and wander off, and they walk.
 for(let i=0;i<90&&!g.lifts.ride;i++){const q=g.lifts.offers[0];if(q)put({x:q.x+Math.sin(q.yaw)*3,z:q.z+Math.cos(q.yaw)*3});g.tick(.1,0,0);}
 assert.ok(g.lifts.ride);g.data.ride='foot';g.data.position={...door('griffith')};g.tick(.1,0,0);assert.equal(g.lifts.ride,null);
 assert.equal(g.fit('taxi'),false);g.log.lifts.n=10;assert.equal(g.fit('taxi'),true);
 console.log('PASS: '+riders.length+' people get lifts from '+curbs().length+' curbs, and tip like they mean it.');
}
// Magnet fishing: four places to stand, twenty things to find, and nobody can win by leaning on the screen.
{
 const {banks,catches,duds,slipped,Fishing,nearBank}=load('fishing'),{lakes,river,roads,distanceTo}=load('cityMap'),{reachable,roomy,distance}=load('travel'),{footing}=load('footing');local.clear();session.clear();
 const o={d:9,nx:0,nz:1},wet=(x,z)=>lakes.some(l=>((x-l.x)/l.rx)**2+((z-l.z)/l.rz)**2<1)||distanceTo(x,z,river)<1.45;
 assert.equal(banks().length,4);for(const b of banks()){
  assert.ok(clear(b.x,b.z,.5)&&roomy(b.x,b.z,.5)&&reachable(b),b.id+' is a place to stand');assert.equal(nearBank(b),b);assert.ok(Math.min(...roads.map(r=>distanceTo(b.x,b.z,r.points)-r.width/2))<6,b.id+' is near a street');
  const at=d=>[b.x+Math.sin(b.face)*d,b.z+Math.cos(b.face)*d];for(let k=0;k<=1;k+=.25)assert.ok(wet(...at(b.near+(b.far-b.near)*k)),b.id+' throws land in the water');footing(...at(.6),o);assert.ok(o.d<.75,b.id+' is at the edge');
 }
 assert.equal(new Set(catches.map(c=>c.id)).size,catches.length);for(const c of catches){assert.ok(c.name.length<22,c.name);assert.ok(c.line.length<64,c.line);assert.ok(c.pay>0&&c.pay<=60);}for(const l of [...duds,...slipped])assert.ok(l.length<112,l);
 const draw=fs.readFileSync(path.join(__dirname,'../app/games/day-shift/town/haul.ts'),'utf8');for(const c of catches)assert.ok(draw.includes('\n '+c.id+':'),c.id+' has a picture');
 const play=(b,have,thumb,power=0)=>{const f=new Fishing(b,()=>have,()=>seeded.random());for(let i=0;i<900&&f.swing<power;i++)f.step(1/60,false);assert.ok(f.toss());assert.equal(f.toss(),false);let hold=false,at=0;for(let t=0;t<90;t+=1/60){if(f.phase==='pull'&&t-at>thumb.lag){at=t;hold=thumb.go(f,t);}const e=f.step(1/60,f.phase==='pull'&&hold);if(e==='got'||e==='lost')return {f,e,t};}throw new Error('it never ended');};
 const good={lag:.2,go:f=>f.pin<f.zone},rate=(thumb,n=160)=>{let got=0,tries=0;for(let i=0;i<n;i++){const r=play(banks()[i%4],['cart'],thumb);if(!r.f.catch&&duds.includes(r.f.text))continue;tries++;got+=r.e==='got';}return got/tries;};
 assert.ok(rate(good)>.95,'an ordinary thumb wins');assert.ok(rate({lag:0,go:()=>true})<.05,'leaning on it loses');assert.ok(rate({lag:0,go:()=>false})<.05,'so does doing nothing');
 for(const b of banks())for(let i=0;i<12;i++){const r=play(b,[],good);assert.equal(r.e,'got','the first throw always finds something');assert.ok(!r.f.catch.only||r.f.catch.only===b.water);}
 // Some things only live in one kind of water, and all of them turn up sooner or later.
 let throws=0;const have=[];while(have.length<catches.length){assert.ok(++throws<600);const r=play(banks()[throws%4],have,good,.9);if(r.e==='got'&&!have.includes(r.f.catch.id))have.push(r.f.catch.id);}
 // In the real game it pays, counts and saves.
 const g=new Adventure(),b=banks()[0];g.data.ride='foot';g.data.position={x:b.x+.4,z:b.z+.4};assert.ok(g.bank);g.data.ride='skate';assert.equal(g.bank,null);g.data.ride='foot';assert.ok(g.startFishing());assert.equal(g.data.position.x,b.x);
 const cash=g.data.money;for(let i=0;i<5;i++){g.fishing.catch=catches[i];g.land();}assert.equal(g.log.fish.length,5);assert.ok(g.log.list.includes('fish'));assert.ok(g.data.money>=cash+catches.slice(0,5).reduce((n,c)=>n+c.pay,0));
 const again=new Adventure();assert.ok(again.load());assert.deepEqual(again.log.fish,g.log.fish);
 for(const c of catches){g.fishing.catch=c;g.land();}assert.ok(g.log.list.includes('fishall'));assert.equal(g.log.fish.length,catches.length);
 console.log('PASS: '+catches.length+' things to fish out of 4 places, all found in '+throws+' throws, and holding the button down is not a strategy.');
}
// Directions: everything on the LA list that happens somewhere can show you where, on foot and in the van.
{
 const {deeds}=load('deeds'),{distance}=load('travel');local.clear();session.clear();let some=0;
 for(const from of [{x:22,z:-8},{x:-86,z:-52},{x:150,z:104}])for(const d of deeds){
  const g=new Adventure(),w=(g.data.position={...from},g.where(d.id));if(!w)continue;some++;assert.ok(w.name.length<30,w.name);
  for(const van of [false,true]){
   g.data.ride=van?'van':'foot';g.data.position={...from};g.data.van={...from,angle:0};if(van)g.wheel.place(from.x,from.z,0);const w=g.where(d.id);if(!w)continue;assert.ok(g.follow(d.id));assert.equal(g.goal.name,w.name);g.tick(.1,0,0);if(!g.mark)continue;
   assert.ok(g.trail.length,d.id+' has a line to follow '+(van?'by van':'on foot'));g.guide();assert.ok(g.route.length,d.id+' can be reached');
   const end=g.route[g.route.length-1];g.route=[];g.data.position={x:end.x,z:end.z};if(van){g.data.van={x:end.x,z:end.z,angle:0};g.wheel.place(end.x,end.z,0);}g.tick(.02,0,0);assert.equal(g.mark,null,d.id+' lets go at the end '+(van?'by van ':'on foot ')+distance(end,w).toFixed(1));assert.ok(g.message&&g.message.length<70,g.message);
  }
 }
 assert.ok(some>=24,some);const g=new Adventure();g.follow('swan');g.call={x:0,z:0,name:'Somebody called'};g.tick(.1,0,0);assert.equal(g.mark,null,'work comes first');g.follow('swan');g.select('tacos');assert.equal(g.mark,null);assert.equal(g.goal.name,byId.tacos.name);assert.equal(g.follow('mess'),false);
 console.log('PASS: the LA list gives directions to '+some/3+' of its '+deeds.length+' things.');
}
// Dead strings of lights: ten porches, sixteen bulbs, and cutting it in half always wins.
{
 const {bulbs,festive,Hunt,nearStrand,spotFor,strands}=load('strings'),{town}=load('infill'),{reachable,roomy,distance}=load('travel'),{banks}=load('fishing'),{deedOf}=load('deeds');local.clear();session.clear();
 assert.equal(new Set(strands.map(s=>s.lot)).size,strands.length);assert.equal(deedOf('strings').need,strands.length);
 for(const s of strands){const l=town[s.lot],p=spotFor(s);assert.equal(l.kind,'house',s.id);assert.ok(l.h<=5.6,s.id+' is low enough to see');assert.ok(clear(p.x,p.z,.5)&&roomy(p.x,p.z,.5)&&reachable(p),s.id+' has room to stand');assert.equal(nearStrand(p,[]),s);assert.equal(nearStrand(p,[s.id]),null);assert.ok(s.line.length<62,s.line);
  assert.ok(places.every(q=>distance(door(q.id),p)>5)&&banks().every(b=>distance(b,p)>6),s.id+' has a button to itself');}
 // Halves: four tests, five at the very worst, wherever the bad bulb is.
 let worst=0,total=0;for(let k=0;k<bulbs;k++){const h=new Hunt(strands[0],false,()=>(k+.5)/bulbs);assert.equal(h.dead,k);while(!h.found){const i=Math.floor((h.lo+h.hi)/2);const b=h.probe(i);assert.ok(b);assert.equal(h.probe(i),null,'the same bulb twice is not a test');assert.ok(h.say.length<112,h.say);}worst=Math.max(worst,h.tries.length);total+=h.tries.length;assert.ok(h.pay>=22);assert.ok(h.lesson.length<96,h.lesson);}
 assert.ok(worst<=5&&total/bulbs<4,worst+' '+total/bulbs);const slow=new Hunt(strands[0],false,()=>.9);for(let i=0;!slow.found;i++)slow.probe(i);assert.equal(slow.pay,14);
 for(let i=0;i<60;i++){const h=new Hunt(strands[0],true,()=>i/60);assert.ok(h.dead>=4&&h.dead<12,'the first one is somewhere in the middle');}
 const g=new Adventure(),p=spotFor(strands[2]);g.data.ride='foot';g.data.position={x:p.x+.5,z:p.z};assert.equal(g.strand,strands[2]);assert.ok(g.startHunt());assert.equal(g.lightUp(),false,'no bulb, no lights');g.wiring.probe(g.wiring.dead);const cash=g.data.money;assert.ok(g.lightUp());assert.equal(g.data.money,cash+30);assert.equal(g.lightUp(),false,'it only pays once');
 const again=new Adventure();assert.ok(again.load());assert.deepEqual(again.log.strings,[strands[2].id]);assert.equal(again.strand,null);
 for(const s of strands){const q=spotFor(s);g.data.position={x:q.x,z:q.z};if(!g.startHunt())continue;g.wiring.probe(g.wiring.dead);g.lightUp();}assert.equal(g.log.strings.length,strands.length);assert.ok(g.log.list.includes('strings'));assert.equal(g.where('strings'),null);
 assert.ok(festive(new Date(2026,11,24))&&festive(new Date(2027,0,2))&&!festive(new Date(2027,0,12))&&!festive(new Date(2026,6,4)));
 console.log('PASS: '+strands.length+' dead strings of lights, found in '+(total/bulbs).toFixed(1)+' tests on average and never more than '+worst+'.');
}
// Yes, you can pet the dog.
{
 local.clear();session.clear();const g=new Adventure();g.data.ride='foot';assert.equal(g.petable,false);assert.equal(g.pet(),false);assert.equal(g.where('pet').name,byId.station.name);
 g.data.completed=['station'];g.data.companion=true;assert.ok(g.petable);assert.equal(g.where('pet'),null);
 for(let i=0;i<10;i++){assert.ok(g.pet());assert.equal(g.pet(),false,'one hand at a time');for(let k=0;k<40&&g.petting;k++)g.tick(.1,0,0);assert.equal(g.petting,0);}
 assert.ok(g.log.list.includes('pet'));assert.ok(g.pet(),'you can always pet the dog');g.tick(.1,1,0);assert.equal(g.petting,0,'walking away ends it');g.data.ride='van';assert.equal(g.pet(),false);
 {
 // The present by the garage: three days a year, once a year.
 const {christmas,presentAt}=load('strings'),{clear}=load('travel');
 assert.equal(christmas(new Date(2026,11,23,23)),0);assert.equal(christmas(new Date(2026,11,24,1)),2026);assert.equal(christmas(new Date(2027,11,26,23)),2027);assert.equal(christmas(new Date(2026,11,27)),0);
 assert.ok(clear(presentAt.x,presentAt.z,.5),'nobody can reach the present');local.clear();const g=new Adventure();assert.equal(g.gift,false);assert.equal(g.unwrap(),false);
 g.data.position={x:presentAt.x+1,z:presentAt.z};
 if(christmas()){const cash=g.data.money;assert.equal(g.gift,true);assert.equal(g.unwrap(),true);assert.equal(g.data.money,cash+250);assert.equal(g.unwrap(),false);const h=new Adventure();h.load();assert.equal(h.present,false);assert.equal(h.data.money,cash+250);}
 console.log('PASS: the present by the garage opens once a year.');
}
console.log('PASS: you can pet the dog.');
}
