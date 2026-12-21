// Run from site/ with node scripts/test-lunch.cjs
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../app/games/day-shift/lunchLogic.ts'),'utf8');
const lunch={};
new Function('exports', ts.transpileModule(source,{
  compilerOptions:{module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020}
}).outputText)(lunch);
const {cartPower,restoreLunch,moveLunch,lunchSolved}=lunch;
const serve={kind:'serve'}, bite=food=>({kind:'bite',food});
for (let seed=-200;seed<800;seed++) {
  const fresh=restoreLunch(seed);
  assert.strictEqual(moveLunch(fresh,bite(0)),fresh);
  for(let plan=0;plan<=3;plan++){
    let state=fresh;
    function play(move) {
      state=moveLunch(state,move);
      assert.deepEqual(restoreLunch(seed,JSON.stringify(state)),state);
    }
    for(const machine of [1,2]) if(!(plan&machine))play({kind:'toggle',machine});
    const {griddle,blender,watts,limit,ready}=cartPower(seed,state.plan);
    assert.equal(watts,[0,griddle,blender,griddle+blender][plan]);
    assert.equal(ready,watts>0 && watts<=limit);
    play(serve);
    assert.equal(state.served,plan===1 || plan===2);
    if(!state.served)continue;
    assert.strictEqual(moveLunch(state,{kind:'toggle',machine:1}),state);
    assert.strictEqual(moveLunch(state,bite(-1)),state);
    for(const item of (seed%2?[0,0,0,1,1,2,2]:[2,0,1,0,1,2,0])) {
      assert.ok(!lunchSolved(state));
      play(bite(item));
    }
    assert.ok(lunchSolved(state));
    for(const food of [0,1,2])assert.strictEqual(moveLunch(state,bite(food)),state);
    assert.deepEqual(restoreLunch(seed+1,JSON.stringify(state)),restoreLunch(seed+1));
  }
}
const empty=restoreLunch(1);
for (const raw of ['{','null',''.padEnd(257),...[{eaten:[1,0,0]},{plan:-1},{served:true},{served:1},
  ...[[0,0],[4,0,0],[0,3,0],[0,0,3],[0,-1,0],[0,.5,0],['1',0,0]].map(eaten=>({plan:1,served:true,eaten}))
].map(patch=>JSON.stringify({...empty,...patch}))])assert.deepEqual(restoreLunch(1,raw),empty);
console.log('Taco Break passed 1,000 seeds, cart loads, both serving orders, bites, sips and resume.');
