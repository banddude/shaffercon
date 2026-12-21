const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '../out');
const origin = 'https://shaffercon.com';
const executablePath = [process.env.CHROME_PATH, '/usr/bin/google-chrome', '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(p => p && fs.existsSync(p));

async function local(route) {
  const url = new URL(route.request().url());
  if (url.origin !== origin || route.request().method() !== 'GET') return route.abort();
  const name = decodeURIComponent(url.pathname);
  const file = path.resolve(root, '.' + name + (name.endsWith('/') ? 'index.html' : ''));
  if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) return route.fulfill({status:404, body:''});
  return route.fulfill({ path:file });
}

async function main() {
  if(!executablePath){
    assert.ok(!process.env.GITHUB_ACTIONS,'Chrome is needed for the skate controls test');
    return console.log('Set CHROME_PATH to test skate controls locally.');
  }
  const browser=await chromium.launch({executablePath,args:['--disable-webgl']});
  try{
    const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    await page.route('**/*',local);
    const errors=[];
    page.on('pageerror',e=>errors.push(e.message));
    await page.goto(origin+'/games/day-shift/#skate');
    const stick=page.locator('[aria-label="Drag to move"]'),knob=stick.locator('span');
    await stick.waitFor();
    const box=await stick.boundingBox();
    const x=box.x+box.width/2,y=box.y+box.height/2;
    const offset=()=>knob.evaluate(node=>node.style.transform);
    const cdp=await page.context().newCDPSession(page);
    const touch=(type,...touchPoints)=>cdp.send('Input.dispatchTouchEvent',{type:'touch'+type,touchPoints});
    const center={x,y,id:1},held={x:x+40,y:y-9,id:1};
    await touch('Start',center);
    await touch('Move',held);
    assert.ok(await offset());
    await touch('Start',held,{x:310,y:390,id:2});
    await touch('Move',held,{x:354,y:390,id:2});
    await touch('End',{x:354,y:390,id:2});
    assert.ok(await offset(),'a second finger must not reset steering');
    await touch('Cancel');
    await page.waitForFunction(()=>!document.querySelector('[aria-label="Drag to move"] span').style.transform);
    // An OS gesture can take capture away before pointerdown is handled.
    await stick.evaluate(node=>{
      node.setPointerCapture=()=>{throw new DOMException('interrupted','NotFoundError')};
      node.dispatchEvent(new PointerEvent('pointerdown',{pointerType:'touch',bubbles:true,pointerId:42,buttons:1}));
      delete node.setPointerCapture;
    });
    await page.mouse.move(x,y);
    await page.mouse.down();
    await page.mouse.move(x+38,y);
    assert.ok(await offset(),'new drag after failed capture');
    await page.setViewportSize({width:844,height:390});
    await page.waitForFunction(()=>!document.querySelector('[aria-label="Drag to move"] span').style.transform);
    await page.mouse.up();
    await page.getByRole('button',{name:'Line up again'}).tap();
    await page.mouse.move(243,198);
    await page.mouse.down();
    await page.mouse.move(243,145);
    await page.mouse.up();
    await page.waitForFunction(()=>JSON.parse(localStorage.getItem('shaffer-day-shift-v1')).dispatch.trickBook.includes(0));
    assert.deepEqual(errors,[]);
    console.log('PASS: simultaneous steering and flick, touch cancellation, interrupted capture, rotation and street ollie.');
  }finally{await browser.close();}
}
main().catch(e=>{console.error(e);process.exitCode=1;});
