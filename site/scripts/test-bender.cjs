// Run with node scripts/test-bender.cjs from site/.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname,'../app/games/day-shift/bendLogic.ts'),'utf8');
const {outputText} = ts.transpileModule(source,{
  compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}
});
const logic = {};
new Function('exports',outputText)(logic);
const {bendShape,bendOrders,bendSolved,inspectBend,moveBend,restoreBend,maxAngle,maxMark,radius} = logic;
const variants = new Set();
for (let seed=-50;seed<950;seed++) {
  const orders=bendOrders(seed), empty=restoreBend(seed);
  variants.add(JSON.stringify(orders));
  assert.deepEqual(orders,bendOrders(seed));
  assert.deepEqual(orders[0],{target:12,takeUp:5});
  let state=empty;
  function play(kind,value) {
    state=moveBend(state,{kind,value});
    assert.deepEqual(restoreBend(seed,JSON.stringify(state)),state);
  }
  function reject(kind,value) {
    assert.strictEqual(moveBend(state,{kind,value}),state);
  }
  for (const [stage,{target,takeUp}] of orders.entries()) {
    const goal=target-takeUp;
    assert.equal(state.done.length,stage);
    assert.ok(goal>0 && goal<=maxMark && Number.isInteger(goal*4));
    assert.equal(bendSolved(state),false);
    reject('check');reject('next');
    for (const n of [NaN,-1,.3,Infinity,maxMark+1]) reject('set',n);
    play('hint');play('set',goal+.25);play('lock');
    assert.equal(state.hint,false);
    for (const n of [NaN,-1,.25,Infinity,maxAngle+1]) reject('set',n);
    for (const n of [89,91,90]) {
      play('set',n);play('check');
      assert.equal(inspectBend(state).fit,false);
      assert.equal(inspectBend(state).square,n===90);
      reject('next');
    }
    assert.equal(inspectBend(state).delta,.25);
    reject('set',89);
    play('remark');play('set',goal-.25);play('lock');play('set',90);play('check');
    assert.equal(inspectBend(state).delta,-.25);
    play('remark');play('set',goal);play('lock');play('set',90);
    assert.equal(inspectBend(state).fit,false);
    play('check');
    assert.equal(inspectBend(state).fit,true);
    assert.equal(bendSolved(state),stage===2);
    reject('set',30);reject('remark');reject('check');
    if (stage===2) reject('next');
    else play('next');
  }
  for (const bad of [{seed:seed+1},{done:[2]},{phase:'mark'},{phase:'bad'},{hint:true},{angle:89.4},{mark:null}])
    assert.deepEqual(restoreBend(seed,JSON.stringify({...state,...bad})),empty);
  assert.deepEqual(restoreBend(seed,'{'),empty);
}
assert.ok(variants.size>50);
for (let length=4;length<=maxMark+6;length+=.25) {
  for (let n=0;n<=maxAngle;n++) {
    const {arcX,arcY,endX,endY,stock}=bendShape(length,n);
    const arc=radius*n*Math.PI/180;
    assert.ok(Math.abs(Math.hypot(endX-arcX,endY-arcY)+arc-stock)<1e-9);
    if (n===90) assert.ok(Math.abs(endY-length)<1e-9);
    if (!n) assert.equal(endX,stock);
  }
}
console.log('Bend Bench passed 1,000 seeds, '+variants.size+' order sets, save checks and arc geometry.');
