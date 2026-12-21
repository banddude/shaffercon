// Check what Chrome *paints*. Static DOM tests cannot catch a white-on-white
// regression caused by stylesheet order. Never load analytics or submit forms.
const { chromium } = require('playwright-core');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const sharp = require('sharp');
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
  if (!executablePath) {
    assert.ok(!process.env.GITHUB_ACTIONS, 'Chrome is needed for the CI footer test');
    return console.log('Set CHROME_PATH to run the browser footer check locally.');
  }
  const browser = await chromium.launch({ executablePath });
  try {
    for (const [width,height,javaScriptEnabled] of [[320,568,false],[390,844,true],[1024,768,true]]) {
      const page = await browser.newPage({ viewport: {width,height}, javaScriptEnabled,
        isMobile: width < 900, hasTouch: width < 900, colorScheme: width === 390 ? 'dark' : 'light' });
      page.setDefaultTimeout(6000);
      await page.route('**/*', local);
      for (const route of ['/electrical-load-studies/', '/contact-us/', '/']) {
        const id = route+' at '+width;
        const response = await page.goto(origin+route, {waitUntil:'load'});
        assert.ok(response.ok(),id);
        await page.evaluate(() => document.fonts.ready);
        const footer = page.locator('#site-footer');
        await footer.waitFor({state:'visible'});
        if (width >= 901) await footer.locator('details[open] a').first().waitFor();
        await page.evaluate(() => window.scrollTo({top: document.documentElement.scrollHeight,behavior:'instant'}));
        const m = await footer.evaluate(el => {
          const phone = el.querySelector('a[href^="tel:"]');
          const box = el.getBoundingClientRect();
          return {
            bg:getComputedStyle(el).backgroundColor, ink:getComputedStyle(phone).color,
            overflow:document.documentElement.scrollWidth-innerWidth, gap:innerHeight-box.bottom,
            height:phone.getBoundingClientRect().height, phone:phone.textContent,
            visible:getComputedStyle(phone).visibility, quote:el.querySelector('a[href*="contact-us"]').getAttribute('href'),
          };
        });
        assert.notEqual(m.bg,m.ink,id+' invisible phone');
        assert.notEqual(m.bg,'rgba(0, 0, 0, 0)',id+' transparent background');
        assert.ok(Math.abs(m.gap)<=2 && m.overflow<=1 && m.height>=44, id+' '+JSON.stringify(m));
        assert.equal(m.visible,'visible',id);
        assert.match(m.phone,/642-8509/,id);
        if (route==='/electrical-load-studies/') assert.equal(m.quote,'/contact-us/?service=load-study',id);
        // An opaque overlay or ancestor opacity can hide even contrasting text.
        const box = await footer.locator('a[href^="mailto:"]').boundingBox();
        assert.ok(box && box.y >= 0 && box.y + box.height <= height, id+' email outside viewport');
        const { data } = await sharp(await page.screenshot({clip:box})).greyscale().raw().toBuffer({resolveWithObject:true});
        assert.ok(data.filter(v => v < 80).length > 115 && data.filter(v => v > 190).length > 115, id+' blank contact row');
        if (width < 901) {
          const list = footer.locator('details').first();
          await list.locator('summary').click();
          await list.locator('a').first().waitFor({state:'visible'});
        }
      }
      await page.close();
    }
    console.log('PASS: visible footer contacts, bottom edge and mobile disclosure controls on 3 pages at 3 widths.');
  } finally { await browser.close(); }
}
main().catch(e => { console.error(e); process.exitCode=1; });
