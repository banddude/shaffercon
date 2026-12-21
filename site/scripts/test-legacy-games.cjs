// CHROME_PATH=/path/to/chromium node scripts/test-legacy-games.cjs
// Runs offline against the local arcade files. No score or request leaves the browser.
const { chromium } = require('playwright-core');
const path = require('node:path');
const fs = require('node:fs');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname, '../public');
const games = ['zappy-bird','sparky-bros','sparky-hopscotch','classic-hopscotch','electrician-doom'];

function checkRoute({map,start,doors,pickups,enemies,name}) {
  const keys = new Set();
  let visited;
  for (let pass=0; pass<4; pass++) {
    visited = new Set();
    const todo = [[Math.floor(start.x), Math.floor(start.y)]];
    for (const [x,y] of todo) {
      if (visited.has(x+','+y)) continue;
      visited.add(x+','+y);
      for (const [a,b] of [[x+1,y],[x-1,y],[x,y+1],[x,y-1]]) {
        const tile = map[b]?.[a];
        const door = doors.find(d=> d.x===a && d.y===b);
        if (tile===0 || tile===9 || (door && (!door.locked || keys.has(door.key)))) todo.push([a,b]);
      }
    }
    for(const item of pickups)
      if (item.type.endsWith('Key') && visited.has(Math.floor(item.x)+','+Math.floor(item.y))) keys.add(item.type.slice(0,-3));
  }
  for(const item of [...pickups,...enemies])
    assert.ok(visited.has(Math.floor(item.x)+','+Math.floor(item.y)),name+' unreachable '+item.type);
  assert.ok(map.some((row,y)=> row.some((tile,x)=>tile===9 && visited.has(x+','+y))),name+' blocked exit');
}

async function main() {
  const executablePath = process.env.CHROME_PATH || '/usr/bin/google-chrome';
  const browser = await chromium.launch({executablePath});
  try {
    for (const game of games) {
      const page = await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
      page.setDefaultTimeout(6500);
      const errors=[];
      page.on('pageerror', e=> errors.push(e.message));
      await page.route('**/*', route=>{
        const name = path.resolve(root, '.'+new URL(route.request().url()).pathname);
        return name.startsWith(root+path.sep) && fs.existsSync(name) ? route.fulfill({path:name}) : route.abort();
      });
      await page.addInitScript(()=>{
        // Simulate a device with storage disabled.
        Object.defineProperty(window,'localStorage',{get(){throw new Error('unavailable')}});
      });
      await page.goto('https://shaffercon.com/games/'+game+'.html');
      assert.equal(await page.locator('#games-link').getAttribute('href'),'/games/');
      const button = page.locator('#start-btn,#startBtn,#startGameBtn');
      assert.ok(await button.isVisible(),game);
      await button.tap();
      await page.locator('#pause-match').waitFor();
      assert.ok((await page.locator('#gameCanvas').boundingBox()).width>=310,game);
      await page.locator('#pause-match').tap();
      await page.locator('#arcade-pause button').waitFor();
      await page.setViewportSize({width:844,height:390});
      await page.locator('#arcade-pause button').tap();
      assert.equal(await page.evaluate(()=>Arcade.paused),false);
      await page.setViewportSize({width:390,height:844});
      if (game==='zappy-bird') {
        await page.locator('#gameCanvas').tap();
        await page.locator('#restart-btn').tap();
        assert.ok(await page.locator('.bird-ready').isVisible());
      } else if (game==='sparky-bros') {
        await page.locator('#jump-btn-game').tap();
        await page.evaluate(()=>{lives=1; loseLife()});
        await page.locator('#restart-btn').tap();
        await page.locator('#pause-match').waitFor();
        assert.equal(await page.evaluate(()=>lives),3);
      } else if (game==='classic-hopscotch') {
        // Drive actual landing logic through every legal turn, including the top marker.
        const won = await page.evaluate(()=>{
          for (let i=0; i<200 && gameRunning; i++) {
            steer(i%2 ? 1 : -1);
            for(let j=0;j<23;j++) update();
          }
          return gameOverWon && currentRound===11;
        });
        assert.equal(won,true);
        await page.locator('#submitNameBtn').tap();
        await page.locator('#playAgainBtn').tap();
        assert.equal(await page.evaluate(()=>currentRound),1);
      } else if (game==='sparky-hopscotch') {
        await page.locator('#jumpBtn').tap();
        await page.waitForFunction(()=>currentTarget > 1);
        await page.evaluate(()=>gameOver());
        await page.locator('#submitNameBtn').tap();
        await page.locator('#restartBtn').tap();
        assert.equal(await page.evaluate(()=>currentTarget),1);
      } else {
        const maps = await page.evaluate(()=>levels);
        assert.equal(maps.length,9);
        maps.forEach(checkRoute);
        await page.evaluate(()=>{player.health=0});
        await page.locator('#restart-btn').tap();
        assert.equal(await page.evaluate(()=>player.health),100);
      }
      assert.deepEqual(errors,[]);
      console.log('PASS',game);
      await page.close();
    }
  } finally { await browser.close(); }
}
main().catch(error=>{console.error(error);process.exitCode=1;});
