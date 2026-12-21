const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const source = fs.readFileSync(path.join(__dirname,'../app/games/night-shift/gridLogic.ts'),'utf8');
const { outputText } = ts.transpileModule(source,{compilerOptions:{target:ts.ScriptTarget.ES2020,module:ts.ModuleKind.CommonJS}});
const game = {};
new Function('exports', outputText)(game);
const {makeGrid,playTile,inspectGrid}=game;
for (let level=0;level<5;level++) {
  const variants=new Set();
  for (let seed=-5;seed<195;seed++) {
    const puzzle=makeGrid(level,seed);
    assert.deepEqual(makeGrid(level,seed),puzzle);
    variants.add(JSON.stringify(puzzle));
    const before=puzzle.initial.slice();
    let current=puzzle.initial;
    assert.equal(inspectGrid(puzzle,current).solved,false);
    if (puzzle.kind==='route') {
      assert.equal(new Set(puzzle.path).size,puzzle.path.length);
      assert.equal(inspectGrid(puzzle,puzzle.goal).solved,true);
      assert.equal(inspectGrid(puzzle,puzzle.goal).lit,level===3?2:0);
    } else {
      for (const state of puzzle.solutions) assert.equal(inspectGrid(puzzle,state).solved,true);
    }
    for (let step=0;step<60;step++) {
      const state=inspectGrid(puzzle,current);
      if (state.solved) break;
      assert.ok(state.hintIndex>=0);
      current=playTile(puzzle,current,state.hintIndex,state.hintStep);
    }
    assert.equal(inspectGrid(puzzle,current).solved,true);
    assert.deepEqual(before,puzzle.initial);
  }
  assert.ok(variants.size>=20);
}
console.log('Passed 1,000 seeded Grid Lab puzzles with solvable hints and five distinct missions.');
