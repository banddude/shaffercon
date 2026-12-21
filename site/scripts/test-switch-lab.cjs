// Run with node scripts/test-switch-lab.cjs from site/.
const assert=require('node:assert/strict');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const source=fs.readFileSync(path.join(__dirname,'../app/games/day-shift/switchLogic.ts'),'utf8');
const {outputText}=ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});
const game={};
new Function('exports',outputText)(game);
const {inspectSwitch,moveSwitch,restoreSwitch,switchSolved,layoutSwitch}=game;
const variants=[new Set(),new Set(),new Set()];
for(let seed=-100;seed<900;seed++){
  let state=restoreSwitch(seed);
  const play=action=>{
    const next=moveSwitch(state,action);
    assert.notStrictEqual(next,state);
    assert.deepEqual(restoreSwitch(seed,JSON.stringify(next)),next);
    state=next;
  };
  for(let stage=0;stage<3;stage++){
    const layout=layoutSwitch(seed,stage);
    variants[stage].add(JSON.stringify(layout));
    assert.equal(state.stage,stage);
    assert.equal(switchSolved(state),false);
    assert.strictEqual(moveSwitch(state,{kind:'next'}),state);
    for(const index of [-1,0.5,NaN,8,100]){
      for(const kind of ['probe','lamp'])assert.strictEqual(moveSwitch(state,{kind,index}),state);
    }
    const origin=state;
    play({kind:'hint'});
    for(let i=0;i<layout.length*3;i++)play({kind:'probe',index:i});
    const full=inspectSwitch(state);
    assert.equal(full.perfect,false);
    for(const [r,row] of full.rows.entries()){
      const {fault,extra,index}=layout[r];
      const I=fault==='gap'?0:12/(4+extra);
      assert.equal(row.lampVolts,I);
      assert.equal(row.drops.reduce((a,b)=>a+b),12);
      for(let i=0;i<4;i++){
        assert.equal(row.drops[i],i===index?12-3*I:I);
        if(i!==index){
          play({kind:'lamp',index:r*4+i});
          assert.equal(inspectSwitch(state).done,false);
        }
      }
    }
    for(const [r,row] of full.rows.entries())if(row.index!==-1)play({kind:'lamp',index:r*4+row.index});
    assert.equal(inspectSwitch(state).done,true);
    assert.equal(inspectSwitch(state).stars,stage);
    // Independent strategy uses only visible lamp brightness and post readings.
    state=origin;
    for(let r=layout.length-1;r>=0;r--){
      const read=()=>inspectSwitch(state).rows[r];
      if(read().lampVolts===3)continue;
      assert.strictEqual(moveSwitch(state,{kind:'lamp',index:4*r}),state);
      const before=inspectSwitch(state).rows[1-r];
      play({kind:'probe',index:r*3+1});
      const left=read().posts[2]>6;
      play({kind:'probe',index:r*3+(left?0:2)});
      const pick=read().drops.findIndex(d=>d>3);
      assert.notEqual(pick,-1);
      play({kind:'lamp',index:r*4+pick});
      assert.deepEqual(read().posts,[0,3,6,9,12]);
      assert.deepEqual(inspectSwitch(state).rows[1-r],before);
    }
    assert.equal(inspectSwitch(state).done,true);
    assert.equal(inspectSwitch(state).stars,stage+1);
    assert.equal(switchSolved(state),stage===2);
    if(stage!==2)play({kind:'next'});
  }
  assert.strictEqual(moveSwitch(state,{kind:'next'}),state);
  assert.deepEqual(restoreSwitch(seed+1,JSON.stringify(state)),restoreSwitch(seed+1));
}
assert.deepEqual(variants.map(set=>set.size),[4,8,32]);
const initial=restoreSwitch(18);
for(const text of ['','{','null','[]',' '.repeat(513),...[null,{},'11','??','A','>','1234','!','12>','123Z'].map(log=>JSON.stringify({...initial,log}))]){
  assert.deepEqual(restoreSwitch(18,text),initial);
}
console.log('Blackout Detective passed 1,000 seeds, all 44 layouts, voltage checks, branch isolation, hints, retries, stars and saves.');
