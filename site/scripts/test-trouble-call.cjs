// Run with node scripts/test-trouble-call.cjs from site/.
const assert=require('node:assert/strict');
const path=require('node:path');
const fs=require('node:fs');
const ts=require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../app/games/day-shift/troubleLogic.ts'),'utf8');
const api={};
new Function('exports',ts.transpileModule(source,{
  compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}
}).outputText)(api);
const {inspect,move,readTrouble,contactPattern,configuration}=api;
const seen=[new Set(),new Set(),new Set()];
for(let i=0;i<1000;i++){
  const seed=i*997;
  let s=readTrouble(seed);
  function apply(action){
    s=move(s,action);
    assert.deepEqual(readTrouble(seed,JSON.stringify(s)),s);
  }
  for(let stage=0;stage<3;stage++){
    assert.equal(s.stage,stage);
    assert.equal(inspect(s).done,false);
    seen[stage].add(configuration(seed,stage).faulty.join(','));
    for(let j=0;j<(stage===2?2:1);j++){
      const {target,parts,readings}=inspect(s);
      assert.equal(readings.filter(r=>r.input===3&&r.output!==3).length,1);
      assert.equal(readings[target].input,3);
      assert.equal(readings[target].output,stage===2&&j===0?1:0);
      assert.equal(new Set(parts).size,6);
      assert.strictEqual(move(s,{kind:'fit',index:0}),s);
      assert.strictEqual(move(s,{kind:'test',index:6}),s);
      assert.strictEqual(move(s,{kind:'next'}),s);
      for(let i=0;i<6;i++){
        apply({kind:'test',index:i});
        assert.equal(inspect(s).replace,i===target);
      }
      apply({kind:'hint'});
      apply({kind:'test',index:target});
      const {answer,choices}=inspect(s);
      assert.equal(choices[answer],parts[target]);
      assert.equal(new Set(choices).size,3);
      for(const pin of choices)assert.equal(contactPattern(pin).filter(Boolean).length,3);
      apply({kind:'fit',index:(answer+1)%3});
      assert.equal(inspect(s).done,false);
      assert.equal(s.misses,stage+j+1);
      apply({kind:'hint'});
      apply({kind:'fit',index:answer});
      assert.equal(s.seen,0);
    }
    assert.ok(inspect(s).outputs.every(p=>p===3));
    assert.equal(inspect(s).solved,stage===2);
    assert.equal(inspect(s).done,true);
    assert.strictEqual(move(s,{kind:'hint'}),s);
    apply({kind:'next'});
  }
  assert.equal(s.stage,2);
  assert.equal(s.probes,28);
  assert.equal(s.hints,8);
  assert.equal(s.misses,4);
  assert.equal(inspect(s).solved,true);
}
assert.deepEqual(seen.map(set=>set.size),[6,6,9]);
const empty=readTrouble(123);
for(const raw of ['{','null','[]','false','2',' '.repeat(1200),
  ...[{seed:55},{stage:4},{fixed:63},{selected:8},{selected:4},{misses:-1},{hints:.5},{seen:64},{hint:'yes'},{wrong:2},{fixed:-1}]
    .map(patch=>JSON.stringify({...empty,...patch}))]){
  assert.deepEqual(readTrouble(123,raw),empty);
}
console.log('Trouble Call passed 1,000 seeded three-system repairs, hints, mismatches, save/restore and all 21 fault layouts.');
