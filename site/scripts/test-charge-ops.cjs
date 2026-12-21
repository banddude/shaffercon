const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname,'../app/games/day-shift/chargeLogic.ts'),'utf8');
const ops = {};
new Function('exports',ts.transpileModule(source,{
  compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}
}).outputText)(ops);
const {load,capacity,dispatch,chargeSolved,cleared,saveCharge,restoreCharge,missed}=ops;
const layouts=new Set();
for(let seed=-100;seed<900;seed++) {
  let s=restoreCharge(seed);
  const move=(kind,index)=>{
    const old=s,raw=saveCharge(s);
    s=dispatch(s,{kind,index});
    assert.equal(saveCharge(old),raw);
    assert.ok(load(s)<=capacity(s));
    assert.ok(s.fleet.every(b=>b.kw>=0 && b.kw<=b.limit && b.kwh<=b.target));
    if(seed%20===0 || kind!=='tick') assert.deepEqual(restoreCharge(seed,saveCharge(s)),s);
    if(kind==='tick') {
      for(const [i,b] of old.fleet.entries())
        assert.equal(s.fleet[i].kwh,Math.min(b.target,b.kwh+b.kw/60));
    }
  };
  const failed=Array.from({length:12}).reduce(s=>dispatch(s,{kind:'step'}),s);
  assert.ok(missed(failed));
  assert.deepEqual(dispatch(failed,{kind:'retry'}),s);
  assert.strictEqual(dispatch(failed,{kind:'next'}),failed);
  let score=0;
  const stages=[];
  for(let i=0;i<3;i++){
    assert.equal(s.wave,i);
    assert.equal(chargeSolved(s),false);
    const fleet=s.fleet.slice().sort((a,b)=>a.due-b.due);
    stages.push(fleet);
    const [a,b,c]=fleet.map(b=>s.fleet.indexOf(b));
    move('raise',a);
    assert.equal(s.fleet[b].kw,i===1?0:30);
    assert.equal(s.fleet[c].kw,i===1?30:0);
    while(!cleared(s)){
      assert.ok(!missed(s),JSON.stringify(s));
      assert.equal(capacity(s),i===2 && s.minute>=8 && s.minute<14?60:90);
      for(const j of [a,b,c]){
        while(load(s)<capacity(s) && s.fleet[j].leftAt===null && s.fleet[j].kw<s.fleet[j].limit) move('raise',j);
      }
      move('tick');
    }
    score+=s.fleet.reduce((n,b)=>n+100+10*(b.due-b.leftAt),0);
    assert.equal(s.points,score);
    assert.equal(chargeSolved(s),i===2);
    move('next');
  }
  // Verify the same shifts are possible using only untimed two-minute steps.
  let manual=restoreCharge(seed);
  for(let i=0;i<100 && !chargeSolved(manual);i++){
    assert.ok(!missed(manual));
    if(cleared(manual)){
      manual=dispatch(manual,{kind:'next'});
      continue;
    }
    const active=manual.fleet.filter(b=>b.leftAt===null).sort((a,b)=>a.due-b.due);
    const next=active.find(b=>b.kw<b.limit);
    const raise=next && (!manual.minute && active[0].kw===30 || load(manual)<capacity(manual));
    manual=dispatch(manual,raise?{kind:'raise',index:manual.fleet.indexOf(next)}:{kind:'step'});
  }
  assert.ok(chargeSolved(manual));
  layouts.add(JSON.stringify(stages));
  assert.ok(saveCharge(s).length<200);
  assert.deepEqual(restoreCharge(seed+1,saveCharge(s)),restoreCharge(seed+1));
}
assert.ok(layouts.size>900);
const fresh=restoreCharge(45);
let s=dispatch(fresh,{kind:'lower',index:0});
s=dispatch(s,{kind:'speed'});
s=dispatch(s,{kind:'step'});
assert.deepEqual(restoreCharge(45,saveCharge(s)),s);
assert.deepEqual(s.fleet.map(b=>b.kwh),[0,1,1]);
for(const raw of ['','{','null','[]','x'.repeat(513),...[
  {history:[1]},{history:['','']},{history:['q']},{history:['!']},{kw:'q'},{kw:null},
  {history:['0'.repeat(30)]},{history:['','','','']},{fast:1}
].map(patch=>JSON.stringify({...JSON.parse(saveCharge(s)),...patch}))])
  assert.deepEqual(restoreCharge(45,raw),fresh);
console.log('Charge Rush passed 1,000 playable shifts, peak limits, energy, scoring, retries and resume.');
