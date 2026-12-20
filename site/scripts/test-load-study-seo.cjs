// Exercise the production export before it can be published. No network requests.
const assert = require('node:assert/strict');
const path = require('node:path');
const fs = require('node:fs');
const { JSDOM } = require('jsdom');

const site = path.resolve(__dirname, '..');
const out = path.join(site, 'out');
const origin = 'https://shaffercon.com';
const study = '/electrical-load-studies/';
const engineers = study + 'for-engineers/';
const contact = '/contact-us/';
const quote = contact + '?service=load-study';
const sitemap = fs.readFileSync(path.join(out, 'sitemap.xml'), 'utf8');
const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map(match => match[1]);
const asset = url => path.join(out, new URL(url, origin).pathname);
assert.equal(new Set(paths).size, paths.length, 'sitemap has duplicates');
for (const url of paths) {
  assert.ok(url.startsWith(origin + '/') && url.endsWith('/'), url);
  assert.ok(fs.existsSync(path.join(asset(url), 'index.html')), 'missing sitemap target ' + url);
}
assert.doesNotMatch(fs.readFileSync(path.join(out, 'robots.txt'), 'utf8'), /^Disallow:\s*\/_next\//mi);

function readPage(route) {
  const url = origin + route;
  assert.ok(paths.includes(url), 'sitemap missing ' + route);
  const doc = new JSDOM(fs.readFileSync(path.join(asset(url), 'index.html'), 'utf8'), { url }).window.document;
  assert.equal(doc.querySelector('link[rel="canonical"]')?.href, url);
  assert.equal(doc.querySelectorAll('h1').length, 1, url);
  assert.ok(doc.querySelector('main h1'));
  assert.ok(doc.querySelector('meta[name="description"]')?.content);
  assert.ok(doc.querySelector('meta[property="og:title"]')?.content);
  assert.ok(fs.existsSync(asset(doc.querySelector('meta[property="og:image"]').content)));
  assert.equal(doc.querySelectorAll('video[autoplay]').length, 0);
  for (const el of doc.querySelectorAll('a[href^="/"], img[src^="/"]')) {
    const file = asset(el.href || el.src);
    assert.ok(fs.existsSync(file), 'missing resource ' + file);
  }
  return doc;
}

function mainLink(doc, href) {
  const link = doc.querySelector(`main a[href="${href}"]`);
  assert.ok(link, doc.URL + ' must link to ' + href);
  return link;
}

const license = 'https://www.cslb.ca.gov/OnlineServices/CheckLicenseII/CheckLicense.aspx';
const home = readPage('/');
assert.ok(home.querySelector(`footer a[href="${license}"]`));
mainLink(home, license);
const about = readPage('/about-us/');
mainLink(about, engineers);
assert.ok(mainLink(about, '/resources/shaffer-load-studies.vcf').hasAttribute('download'));
assert.ok(about.getElementById('contractor-details')?.contains(mainLink(about, license)));

mainLink(home, study);
mainLink(home, engineers);
mainLink(home, quote);
const landing = readPage(study);
mainLink(landing, quote);
mainLink(landing, engineers);
const team = readPage(engineers);
function checkShareImage(doc, filename) {
  const url = origin + '/images/services/' + filename + '.jpg';
  for (const selector of ['meta[property="og:image"]', 'meta[name="twitter:image"]']) {
    assert.equal(doc.querySelector(selector)?.content, url);
  }
  assert.ok(doc.querySelector('meta[property="og:image:alt"]')?.content);
}
checkShareImage(home, 'shaffer-construction');
checkShareImage(about, 'shaffer-construction');
checkShareImage(readPage('/commercial-service/'), 'commercial-electrical');
checkShareImage(readPage('/commercial-electric-vehicle-chargers/'), 'ev-charging');
checkShareImage(readPage('/residential-ev-charger/'), 'home-ev-charging');
mainLink(team, '/about-us/#contractor-details');
checkShareImage(landing, 'la-electrical-load-study');
checkShareImage(team, 'load-monitoring-engineers');
mainLink(team, study);
mainLink(team, quote);
assert.ok(team.getElementById('example'));
assert.match(team.querySelector('main').textContent, /simulated/i);
assert.ok(landing.querySelector('main a[href="tel:+13236428509"]'));
const graph = [...landing.querySelectorAll('script[type="application/ld+json"]')]
  .flatMap(el => { const schema = JSON.parse(el.textContent); return schema['@graph'] || [schema]; });
const local = graph.find(o => o['@id'] === origin + '/#localbusiness');
assert.ok(local && fs.existsSync(asset(local.logo)));
const service = graph.find(o => o['@type'] === 'Service');
assert.equal(service.url, origin + study);
assert.equal(service.provider['@id'], local['@id']);
const faq = graph.find(o => o['@type'] === 'FAQPage');
const details = landing.querySelectorAll('main details');
assert.ok(details.length >= 6);
assert.equal(faq.mainEntity.length, details.length);
for (const question of faq.mainEntity) {
  const match = [...details].find(el => el.querySelector('summary').textContent.trim() === question.name);
  assert.ok(match, question.name);
  assert.equal(match.querySelector('p').textContent, question.acceptedAnswer.text);
}
for (const filename of ['shaffer-load-study-scope.pdf', 'sample-load-study-report.pdf', 'shaffer-load-studies.vcf', 'sample-load-study-15min.csv']) {
  const link = mainLink(team, '/resources/' + filename);
  assert.ok(link.hasAttribute('download'));
  assert.ok(fs.statSync(asset(link.href)).size > 100);
}
const csv = fs.readFileSync(asset('/resources/sample-load-study-15min.csv'), 'utf8').trim().split(/\r?\n/);
assert.equal(csv.shift(), 'interval_start_local,point_id,interval_minutes,demand_kw,data_type');
assert.equal(csv.length, 30 * 96);
const values = csv.map((line, index) => {
  const [stamp, point, duration, kW, flag] = line.split(',');
  assert.equal(Date.parse(stamp), Date.parse('2026-06-01T00:00:00-07:00') + index * 900000);
  assert.equal(point, 'SAMPLE-MAIN-01');
  assert.equal(duration, '15');
  assert.equal(flag, 'SIMULATED');
  assert.ok(Number.isFinite(Number(kW)));
  return Number(kW);
});
assert.deepEqual(values.slice(16 * 96, 17 * 96), require('../app/electrical-load-studies/example-day.json'));
assert.equal(Math.max(...values), 86);
assert.equal(values.indexOf(86), 16 * 96 + 58);
assert.match(team.querySelector('figure').textContent, /86 kW.*14:30/);
const form = readPage(contact);
checkShareImage(form, 'shaffer-construction');
mainLink(form, license);
assert.ok(form.querySelector('form #service option[value="electrical_load_studies"]'));
assert.ok(form.querySelector('main a[href="mailto:hello@shaffercon.com"]'));
assert.ok(form.querySelector('main a[href="tel:+13236428509"]'));
for (const slug of [
  'electrical-load-study-cost-los-angeles',
  'electrical-load-studies-what-they-are-los-angeles',
  'a-closer-look-at-our-load-study-services-and-why-your-ev-business-needs-them',
  'exploring-shaffer-constructions-load-study-services-in-la',
]) {
  const article = readPage('/industry-insights/' + slug + '/');
  if (slug === 'electrical-load-study-cost-los-angeles') checkShareImage(article, 'load-study-cost');
  mainLink(article, study);
  mainLink(article, quote);
  mainLink(article, engineers);
}
console.log(`PASS: ${paths.length} sitemap URLs, load study pages, contact routes, 4 guides, ${details.length} matched FAQs and all 2,880 simulated readings.`);

// The fallback still runs on a true 404. None of the public entry pages
// should embed or load the complete legacy redirect table.
const missing = new JSDOM(fs.readFileSync(path.join(out, '404.html'), 'utf8')).window.document;
assert.ok(missing.querySelector('script[defer][src="/legacy-redirects.js"]'));
assert.ok(fs.readFileSync(path.join(out, 'legacy-redirects.js'), 'utf8').includes('var blogSlugs = new Set('));
for (const doc of [home, landing, team, form]) {
  assert.equal(doc.querySelector('script[src="/legacy-redirects.js"]'), null);
  assert.doesNotMatch(doc.documentElement.innerHTML, /var blogSlugs = new Set/);
  assert.equal(doc.querySelector('link[type="application/rss+xml"]')?.href, origin + '/rss.xml');
}
const feed = new JSDOM(fs.readFileSync(path.join(out, 'rss.xml'), 'utf8'), {
  contentType: 'text/xml',
}).window.document;
const items = [...feed.querySelectorAll('channel > item')];
const list = readPage('/industry-insights/');
assert.equal(items.length, 50);
let previous = Infinity;
const guid = new Set();
for (const item of items) {
  const url = item.querySelector('link').textContent;
  const published = Date.parse(item.querySelector('pubDate').textContent);
  assert.ok(published <= previous);
  previous = published;
  assert.equal(item.querySelector('guid').textContent, url);
  assert.ok(paths.includes(url));
  guid.add(url);
}
assert.equal(guid.size, items.length);
const latest = new URL(items[0].querySelector('link').textContent);
assert.ok(list.querySelector('main a[href="' + latest.pathname + '"]'), 'Newest feed item should appear on the blog index');
console.log('PASS: separate legacy 404 fallback and 50 current RSS items with live sitemap targets.');

for (const [path, service] of [
  ['commercial-service', 'commercial_electrical'],
  ['commercial-electric-vehicle-chargers', 'commercial_ev_charging'],
  ['residential-ev-charger', 'residential_ev_charging'],
  ['led-retrofit-services', 'led_retrofit'],
  ['statewide-facilities-maintenance', 'facilities_maintenance'],
]) {
  const doc = readPage('/' + path + '/');
  const quoteUrl = contact + '?service=' + service;
  mainLink(doc, quoteUrl);
  assert.ok(doc.querySelector(`header a[href="${quoteUrl}"]`), path);
  assert.ok(form.querySelector(`option[value="${service}"]`), service);
  if (path.startsWith('commercial-')) {
    mainLink(doc, study);
    mainLink(doc, engineers);
  }
}
console.log('PASS: all five service pages link to the corresponding quote request.');

const precon = readPage('/precon/');
checkShareImage(precon, 'precon-cad-bim');
mainLink(precon, '/contact-us/?service=precon');
mainLink(precon, '/about-us/#contractor-details');
assert.ok(form.querySelector('form #service option[value="precon"]'));
assert.equal(precon.querySelector('script[src="/legacy-redirects.js"]'), null);
const preconSchemas = [...precon.querySelectorAll('script[type="application/ld+json"]')]
  .flatMap(el => { const schema = JSON.parse(el.textContent); return schema['@graph'] || [schema]; });
const preconService = preconSchemas.find(o => o['@type'] === 'Service');
assert.equal(preconService.url, origin + '/precon/');
const preconFaq = preconSchemas.find(o => o['@type'] === 'FAQPage');
const preconDetails = precon.querySelectorAll('main details');
assert.equal(preconFaq.mainEntity.length, preconDetails.length);
console.log('PASS: /precon/ page, schemas, sitemap target and quote route verified.');

const plannerPath = study + '30-day-planner/';
const planner = readPage(plannerPath);
for (const doc of [home, landing, team]) mainLink(doc, plannerPath);
for (const link of [study, quote, engineers + '#example', quote + '&points=1']) mainLink(planner, link);
assert.match(planner.querySelector('[aria-live]').textContent, /2,880/);
assert.equal(landing.querySelectorAll('#field-work article').length, 3);
assert.ok(landing.getElementById('questions'));
const dataset = [...team.querySelectorAll('script[type="application/ld+json"]')]
  .map(node => JSON.parse(node.textContent)).find(item => item['@type'] === 'Dataset');
assert.equal(dataset.distribution.contentUrl, origin + '/resources/sample-load-study-15min.csv');
assert.equal(dataset.url, team.URL + '#example');
assert.match(dataset.description, /fictional/i);
assert.equal(dataset.creator['@id'], origin + '/#organization');
const evGuide = readPage('/industry-insights/a-closer-look-at-our-load-study-services-and-why-your-ev-business-needs-them/');
const example = evGuide.getElementById('ev-load-example');
assert.ok(example, 'Charging example should be in the HTML before hydration');
const evPath = new URL(evGuide.URL).pathname + '#ev-load-example';
for (const doc of [planner, list, readPage('/commercial-electric-vehicle-chargers/')]) mainLink(doc, evPath);
const evArticle = [...evGuide.querySelectorAll('script[type="application/ld+json"]')]
  .map(el => JSON.parse(el.textContent)).find(item => item['@type'] === 'Article');
assert.equal(evArticle.about['@id'], service['@id']);
assert.equal(example.querySelectorAll('select').length, 3);
assert.match(example.querySelector('[role="status"]').textContent, /57\.6 kW.*143\.6 kW.*2:30 PM/);
assert.ok(evGuide.querySelector('main a[href="' + plannerPath + '"]'));
const studyMap = new JSDOM(sitemap, { contentType: 'text/xml' }).window.document;
for (const route of [study, engineers, plannerPath]) {
  const entry = [...studyMap.querySelectorAll('url')].find(el => el.querySelector('loc').textContent === origin + route);
  assert.ok(Number.isFinite(Date.parse(entry.querySelector('lastmod').textContent)));
}
for (const filename of ['llms.txt', 'llms-full.txt']) {
  assert.ok(fs.readFileSync(path.join(out, filename), 'utf8').includes(origin + plannerPath));
}
console.log('PASS: monitoring planner, dated sitemap entries, simulated dataset and EV charging example.');

// The legacy location data used the same generic text for homes and businesses.
const summaries = require('../app/service-areas/descriptions.json');
const resourceIndex = fs.readFileSync(path.join(out, 'llms-full.txt'), 'utf8');
assert.equal(new Set(Object.values(summaries)).size, Object.keys(summaries).length, 'duplicate service summaries');
for (const [key, summary] of Object.entries(summaries)) {
  const route = '/service-areas/' + key + '/';
  const raw = fs.readFileSync(path.join(asset(route), 'index.html'), 'utf8');
  const dom = new JSDOM(raw);
  const doc = dom.window.document;
  assert.equal(doc.querySelector('meta[name="description"]')?.content, summary, route);
  assert.equal(doc.querySelector('meta[property="og:description"]')?.content, summary, route);
  assert.ok(resourceIndex.includes(origin + route + '): ' + summary), route);
  dom.window.close();
}
console.log('Passed service area descriptions and resource index checks.');
