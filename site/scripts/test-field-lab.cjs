// Run with node scripts/test-field-lab.cjs from site/.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname,'../app/games/day-shift/fieldLogic.ts'),'utf8');
const {outputText} = ts.transpileModule(source,{
  compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}
});
const lab = {};
new Function('exports', outputText)(lab);
const {fieldLayout, matches, restoreField, moveField, passed, fieldSolved, schedule, hours, resistances} = lab;
const variants = new Set();
const solutions = [new Set(), new Set(), new Set()];
const options = [0,1,2,3];
for (let seed=-50; seed<950; seed++) {
  const layout = fieldLayout(seed);
  const {base, peak, charge, volts, amps, kw, kwh} = layout;
  assert.deepEqual(layout,fieldLayout(seed));
  variants.add(JSON.stringify(layout));
  assert.equal(base.length,5);
  assert.equal(peak,Math.max(...base));
  assert.deepEqual(schedule(layout,-1),base);

  const empty = restoreField(seed);
  let state = empty;
  function play(action) {
    state = moveField(state,action);
    assert.deepEqual(restoreField(seed,JSON.stringify(state)),state);
  }
  // Independently compute all four trials, including how much energy the EV
  // draws across the two selected intervals regardless of their start time.
  const trials = options.map(start=>{
    const loads = [...base];
    loads[start]+=charge;
    loads[start+1]+=charge;
    assert.deepEqual(schedule(layout,start),loads);
    assert.equal(loads.reduce((sum,n,i)=>sum+(n-base[i])/4,0),charge/2);
    return [
      Math.abs(amps*resistances[start]-volts)<1e-9,
      Math.abs(kw*hours[start]-kwh)<1e-9,
      Math.max(...loads)===peak,
    ];
  });
  for (let stage=0; stage<3; stage++) {
    assert.equal(state.answers.length,stage);
    assert.equal(fieldSolved(state),false);
    assert.equal(state.selected,-1);
    for (const bad of [-1, 1.5, 4, NaN]) {
      assert.strictEqual(moveField(state,{kind:'choose',index:bad}),state);
      assert.equal(matches(layout,stage,bad),false);
    }
    assert.strictEqual(moveField(state,{kind:'next'}),state);
    assert.strictEqual(moveField(state,{kind:'check'}),state);
    const good = options.filter(i=>trials[i][stage]);
    assert.deepEqual(options.filter(i=>matches(layout,stage,i)),good);
    assert.equal(good.length,1);
    const answer = good[0];
    solutions[stage].add(answer);
    const wrong = (answer+1)%4;
    play({kind:'hint'});
    assert.equal(state.hint,true);
    play({kind:'choose',index:wrong});
    play({kind:'check'});
    assert.equal(state.hint,false);
    assert.equal(passed(state),false);
    assert.strictEqual(moveField(state,{kind:'next'}),state);
    const invalid = {...state,answers:[...state.answers,wrong]};
    assert.deepEqual(restoreField(seed,JSON.stringify(invalid)),empty);
    play({kind:'choose',index:answer});
    assert.equal(state.checked,false);
    play({kind:'check'});
    assert.equal(passed(state),true);
    assert.equal(fieldSolved(state),stage===2);
    assert.strictEqual(moveField(state,{kind:'choose',index:wrong}),state);
    assert.strictEqual(moveField(state,{kind:'hint'}),state);
    play({kind:'next'});
  }
  assert.equal(fieldSolved(state),true);
  assert.deepEqual(restoreField(seed+1,JSON.stringify(state)),restoreField(seed+1));
}
assert.ok(variants.size>990);
assert.deepEqual(solutions.map(set=>set.size),[4,4,4]);
const fresh = restoreField(88);
for (const raw of ['{','null','[]',''.padEnd(513),...[
  {answers:0},{answers:[1,2,3]},{answers:['0']},{selected:0.5},{selected:4},
  {selected:-2},{hint:1},{checked:true},{checked:'false'}
].map(patch=>JSON.stringify({...fresh,...patch}))]) {
  assert.deepEqual(restoreField(88,raw),fresh);
}
console.log('Field Lab passed 1,000 seeds, DC current, grid energy, 15-minute peaks, hints, retries and resume.');
