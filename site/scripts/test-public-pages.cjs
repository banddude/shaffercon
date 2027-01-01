// Verify published HTML, including article cards, social previews and inline art.
// Changing the archive requires a source review, not just a new public filename.
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const { JSDOM } = require('jsdom');
const photos = require('./reviewed-photos.json');
const trades = require('../app/_work/trades.json');
const out = path.resolve(__dirname, '../out');
const origin = 'https://shaffercon.com';
const read = target => fs.readFileSync(path.join(out, target), 'utf8');
const approved = [
  // In-game renders from the seven local game canvases, never job photos.
  /^\/games\/covers\/(?:day-shift(?:-tall|-wide)?|night-shift|sparky-bros|zappy-bird|classic-hopscotch|sparky-hopscotch|electrician-doom)\.webp$|^\/games\/covers\/day-shift-(?:tall|wide)\.avif$/,
  /^\/images\/field\/(?:(?:pour|trench|conduit|canopy|stalls|garage|rough|equipment|wall|panel|service|raceway|cabinets|outlet|metermain|breakers|recorder|livetest)-(?:480|960)|crew-(?:760|1278))\.webp$/,
  /^\/images\/field\/(?:commercial|crew|ev|home)\.jpg$/,
  /^\/images\/shaffer-logo-(?:mini\.png|header\.webp)$/,
  /^\/images\/services\/(?:la-electrical-load-study|load-monitoring-engineers|load-study-cost|precon-cad-bim)\.jpg$/,
  /^\/images\/pel-control\/(?:01_live_dashboard|02_phasor_diagram|03_recordings)\.webp$/,
  /^\/resources\/ev-layouts\/(?:attached|cover|detached|driveway|two-cars)\.png$/,
  /^\/videos\/pmi-poster-(?:wide|tall)\.jpg$/,
];
const assets = new Set();
function photo(src,file) {
  const u = new URL(src.replaceAll('&amp;', '&'), origin);
  const p = decodeURIComponent(u.pathname);
  assert.ok(u.origin===origin && (approved.some(reg=>reg.test(p)) ||
    (p.startsWith('/images/venetian-plaster/') && Object.hasOwn(photos,'public'+p))),
    'Review image origin before publishing '+p+' in '+file);
  assert.ok(fs.existsSync(path.join(out,p)), 'Missing asset '+p);
  assets.add(p);
}
function* documents(dir) {
  for (const file of fs.readdirSync(dir,{withFileTypes:true})) {
    const name=path.join(dir,file.name);
    if (file.isDirectory()) yield* documents(name);
    else if (file.name.endsWith('.html')) yield name;
  }
}
const titles = new Set(), descriptions = new Set();
let count=0;
for (const file of documents(out)) {
  const html=fs.readFileSync(file,'utf8');
  count++;
  for (const [tag] of html.matchAll(/<(?:img|source|video|meta)\b[^>]*>/gi)) {
    const prop = tag.match(/\b(?:property|name)=["']([^'"]+)["']/i)?.[1];
    if (prop==='og:image' || prop==='twitter:image') photo(tag.match(/\bcontent="([^"]+)"/i)[1],file);
    if (tag.startsWith('<img')) {
      const src = tag.match(/\bsrc=["']([^"']+)["']/i)?.[1];
      // The game page draws the header logo from the same outline as its title screen. A drawing, not a photo.
      if (src && !(src.startsWith('data:image/svg+xml,') && file.endsWith('/games/day-shift/index.html') && /alt="Shaffer Construction"/.test(tag))) photo(src,file);
    }
    const poster=tag.match(/\bposter=["']([^"']+)["']/i)?.[1];
    if(poster) photo(poster,file);
    const sources=tag.match(/\bsrcset=["']([^"']+)["']/i)?.[1];
    if(sources) for(const item of sources.split(',')) photo(item.trim().split(/\s/)[0],file);
  }
  for (const [,u] of html.matchAll(/url\((?:&quot;|["'])?((?:https?:\/\/|\/)[^"')\s]+?\.(?:webp|png|jpe?g|avif))/gi)) photo(u,file);
  for(const [,json] of html.matchAll(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)){
    JSON.parse(json);
    for(const [src] of json.matchAll(/(?:https?:\/\/|\/)[^"\s]+?\.(?:webp|png|jpe?g|avif)(?=["?])/gi)) photo(src,file);
  }
  if(path.basename(file)!=='index.html' || file.endsWith('/404/index.html')) continue;
  const route='/'+path.relative(out,file).replace(/index\.html$/,'');
  // The standalone video uses its own player layout. All other pages
  // must ship office contacts and navigation even if JS never loads.
  if (route!=='/plugmein/') {
    const footer = html.match(/<footer\b[^>]*id="site-footer"[^>]*>([\s\S]*?)<\/footer>/)?.[1];
    assert.ok(footer,route+' missing footer');
    for (const key of ['href="tel:+13236428509"', 'href="mailto:hello@shaffercon.com"', 'CSLB #994593', 'href="/contact-us/', 'href="#top"']) {
      assert.ok(footer.includes(key),route+' footer missing '+key);
    }
    assert.equal((footer.match(/<summary\b/g)||[]).length,3,route+' footer menus');
    if(route.startsWith('/electrical-load-studies/')) {
      assert.ok(footer.includes('href="/contact-us/?service=load-study"'),route+' footer quote');
    }
  }
  // This top-level service slug belongs to a legacy edge redirect. Only
  // the new, unambiguous route is a canonical document or a link target.
  assert.ok(!html.includes('href="/electrical-panel-upgrades/"'),route+' links to a legacy redirect');
  if (route==='/electrical-panel-upgrades/') {
    assert.ok(html.includes('rel="canonical" href="'+origin+'/electrical-services/panel-upgrades/"'));
    assert.equal((html.match(/<h1\b/g)||[]).length,1);
    assert.ok(html.includes('href="/contact-us/?service=panel_upgrades"'));
    continue;
  }
  assert.ok(html.includes('rel="canonical" href="'+origin+route+'"'),route+' canonical');
  assert.equal((html.match(/<h1\b/g)||[]).length,1,route+' heading');
  assert.match(html,/<main\b/,route);
  for (const [pattern,set] of [[/<title>(.*?)<\/title>/,titles],[/<meta name="description" content="([^"]+)"/, descriptions]]) {
    const value=html.match(pattern)?.[1];
    assert.ok(value && !set.has(value),'Missing or duplicate metadata at '+route);
    set.add(value);
  }
}
const sitemap=read('sitemap.xml');
assert.ok(!sitemap.includes(origin+'/electrical-panel-upgrades/'));
const short=read('llms.txt');
const long=read('llms-full.txt');
for (const route of [...Object.values(trades).map(t=>'/'+t.slug+'/'),'/service-areas/altadena/','/service-areas/pacific-palisades/','/electrical-load-studies/case-studies/']){
  for(const source of [sitemap,short,long]) assert.ok(source.includes(origin+route),route);
  const dom = new JSDOM(read(route+'index.html'));
  const doc=dom.window.document;
  const schemas=Array.from(doc.querySelectorAll('main script[type="application/ld+json"]'),el=>JSON.parse(el.textContent));
  if(route.includes('case-studies')){
    assert.ok(schemas.some(s=>s['@type']==='Article'));
    assert.doesNotMatch(doc.querySelector('main').textContent,/\.xlsx|\.xlsm|drive-object|[0-9]{2}:[0-9]{2}:[0-9]{2}/i);
  } else {
    assert.ok(schemas.some(s=>s['@type']==='Service' && s.url===origin+route),route);
    const key=Object.values(trades).find(t=>'/'+t.slug+'/'===route)?.quote || 'general_construction&scope='+route.split('/')[2];
    assert.ok(doc.querySelector('main a[href="/contact-us/?service='+key+'"]'),route);
  }
  dom.window.close();
}
assert.ok(read('index.html').includes('/images/field/crew-1278.webp'));
console.log('PASS:',count,'HTML files,',assets.size,'reviewed image paths,',titles.size,'unique page titles and descriptions, services and case studies.');
