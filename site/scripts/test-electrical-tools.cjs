// Run against the exact modules and static export used for deployment.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const ts = require('typescript');
const { JSDOM } = require('jsdom');
const site = path.resolve(__dirname, '..');
const source = path.join(site, 'app', 'tools');
const out = path.join(site, 'out');
const catalog = require('../app/tools/catalog.json');
const origin = 'https://shaffercon.com';
const read = (...parts) => fs.readFileSync(path.join(out, ...parts), 'utf8');

function pureModule(name) {
  const input = fs.readFileSync(path.join(source, name + '.ts'), 'utf8');
  const { outputText } = ts.transpileModule(input, {
    compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
  });
  const data = {};
  new Function('exports', outputText)(data);
  return data;
}
const { dwelling, drop, wireOptions, fill, chargePlan } = pureModule('math');
const { panels } = pureModule('panels');
const { studyReview, compareQuotes, rebuildComparison } = pureModule('decisionLogic');
const { evaluateNec22087 } = pureModule('nec22087Logic');
const { parseGreenButtonCsv, evaluateGreenButtonLoadStudy } = pureModule('greenButtonLogic');
const { evaluatePowerQuality } = pureModule('powerQualityLogic');
const { evaluateGeneratorAndDemand } = pureModule('generatorSizingLogic');
const { evaluateHazardousPanel, brandProfiles } = pureModule('hazardousPanelLogic');

const genTest = evaluateGeneratorAndDemand({
  utility: 'sce',
  useCase: 'generator',
  peakKw: 160,
  powerFactor: 0.85,
  largestMotorHp: 30,
  demandChargePerKw: 28,
});
assert.ok(genTest && genTest.recommendedGenKw >= 200 && genTest.annualDemandChargeCost === 53760);
const genPeak = evaluateGeneratorAndDemand({
  utility: 'sdge',
  useCase: 'peak-shaving',
  peakKw: 250,
  powerFactor: 0.9,
  largestMotorHp: 0,
  demandChargePerKw: 35,
});
assert.ok(genPeak && genPeak.estShavingSavingsHigh > genPeak.estShavingSavingsLow && genPeak.estShavingSavingsLow > 10000);

const pqHigh = evaluatePowerQuality({
  utility: 'ladwp',
  facility: 'cnc-vfd',
  symptom: 'nuisance-trips',
  peakKw: 200,
  powerFactor: 0.78,
  thdVoltagePct: 9.2,
  phaseVoltage: '480',
});
assert.ok(pqHigh && pqHigh.severity === 'High priority');
assert.match(pqHigh.ieee519Status, /Exceeds IEEE 519/i);
assert.ok(pqHigh.wastedKva > 40 && pqHigh.estMonthlyPfPenaltyHigh > 0);
const pqBase = evaluatePowerQuality({
  utility: 'pge',
  facility: 'medical',
  symptom: 'ieee-519-check',
  peakKw: 100,
  powerFactor: 0.96,
  thdVoltagePct: 3.1,
  phaseVoltage: '208',
});
assert.ok(pqBase && pqBase.severity === 'Baseline verification' && pqBase.estMonthlyPfPenaltyHigh === 0);

const sampleGbCsv = [
  'Name,Example Commercial',
  'TYPE,DATE,START TIME,END TIME,USAGE (kWh),UNITS',
  'Electric usage,2026-07-01,14:00,14:14,15.0,kWh',
  'Electric usage,2026-07-01,14:15,14:29,20.0,kWh',
  'Electric usage,2026-07-31,14:30,14:44,18.0,kWh',
].join('\n');
const gbParsed = parseGreenButtonCsv(sampleGbCsv);
assert.ok(gbParsed && gbParsed.rowsParsed === 3);
assert.equal(gbParsed.intervalMinutes, 15);
assert.equal(gbParsed.valueMode, 'kwh-converted');
assert.ok(Math.abs(gbParsed.peakKw - 80) < 1e-6);
const gbEval = evaluateGreenButtonLoadStudy({
  utility: 'pge',
  serviceAmps: 400,
  phase: '3p-208',
  peakKw: gbParsed.peakKw,
  newLoadValue: 28.8,
  newLoadUnit: 'kw',
  hasSolarOrBess: false,
  csvSummary: gbParsed,
});
assert.ok(gbEval && gbEval.passesMath && gbEval.headroomKw > 0);
const gbSolar = evaluateGreenButtonLoadStudy({
  utility: 'smud',
  serviceAmps: 400,
  phase: '3p-208',
  peakKw: 80,
  newLoadValue: 20,
  newLoadUnit: 'kw',
  hasSolarOrBess: true,
  csvSummary: gbParsed,
});
assert.ok(gbSolar && gbSolar.needsPhysicalStudy && gbSolar.rejectionFlags.some((f) => /solar/i.test(f)));

const necBase = evaluateNec22087({
  propertyType: 'commercial',
  utility: 'ladwp',
  serviceAmps: 400,
  phase: '3p-208',
  newLoadType: 'ev',
  loadUnit: 'kw',
  newLoadValue: 28.8,
  hasDemandData: 'need-30d',
  existingPeakKw: null,
});
assert.ok(necBase && necBase.qualifiesForStudy);
assert.ok(Math.abs(necBase.serviceCapacityKw - (208 * 400 * Math.sqrt(3)) / 1000) < 1e-6);
assert.ok(Math.abs(necBase.maxAllowableExistingKw - (necBase.serviceCapacityKw - 28.8) / 1.25) < 1e-6);
assert.match(necBase.verdict, /30-day NEC 220\.87/i);
assert.ok(necBase.checklist.some((item) => /LADBS/i.test(item)));

const necOver = evaluateNec22087({
  propertyType: 'warehouse',
  utility: 'sce',
  serviceAmps: 200,
  phase: '1p-240',
  newLoadType: 'ev',
  loadUnit: 'kw',
  newLoadValue: 20,
  hasDemandData: 'interval-12m',
  existingPeakKw: 30,
});
assert.equal(necOver.qualifiesForStudy, false);
assert.match(necOver.verdict, /Exceeds 125%/i);
assert.ok(necOver.headroomKw < 0);

const necPass = evaluateNec22087({
  propertyType: 'restaurant',
  utility: 'sdge',
  serviceAmps: 800,
  phase: '3p-480',
  newLoadType: 'kitchen',
  loadUnit: 'amps',
  newLoadValue: 100,
  hasDemandData: 'interval-12m',
  existingPeakKw: 200,
});
assert.equal(necPass.qualifiesForStudy, true);
assert.match(necPass.verdict, /12-month utility data/i);
assert.ok(necPass.headroomKw > 0);
assert.equal(
  evaluateNec22087({
    propertyType: 'commercial',
    utility: 'ladwp',
    serviceAmps: 0,
    phase: '1p-240',
    newLoadType: 'ev',
    loadUnit: 'kw',
    newLoadValue: 10,
    hasDemandData: 'need-30d',
    existingPeakKw: null,
  }),
  null,
);

for (const brand of Object.keys(brandProfiles)) {
  const res = evaluateHazardousPanel({
    brand,
    era: '1960-1979',
    mainAmps: '100',
    symptoms: brand === 'modern' ? [] : ['insurance'],
    utility: 'ladwp',
  });
  assert.ok(res.fireRating && res.insuranceRisk && res.scopeChecklist.length >= 4 && res.escrowSummary.length >= 4);
  if (brand === 'zinsco' || brand === 'fpe') {
    assert.ok(res.riskScore >= 90);
    assert.match(res.fireRating, /Critical/i);
  }
}
const warmModern = evaluateHazardousPanel({
  brand: 'modern',
  era: '2000-plus',
  mainAmps: '200',
  symptoms: ['warm'],
  utility: 'sce',
});
assert.ok(warmModern.urgentSafetyAlert && warmModern.riskScore >= 90);
console.log('Passed NEC 220.87 headroom math and California hazardous panel risk evaluations.');
const set = {ABase:'10000',AAllowance:'500',AExpected:'2500',AMissing:'1200',BBase:'12300',BAllowance:'2000',BExpected:'1800',BMissing:'0'};
const rebuild = rebuildComparison(set);
assert.equal(rebuild.reversed,true);
assert.equal(rebuild.spread,110000);
assert.equal(rebuild.bids[1].delta,-20000);
assert.equal(rebuildComparison({...set, AAllowance:'11000'}).bids[0].problem,true);
for(const key of Object.keys(set)) assert.equal(rebuildComparison({...set,[key]:''}).spread,null);
let casesChecked = 0;
for (const goal of ['ev','equipment','specified','trouble']) {
  for (const point of ['service','branch','matched','unknown']) {
    for (const records of ['none','energy','demand','interval']) {
      for (const use of ['normal','changed','solar','unknown']) {
        const answer = studyReview({ goal, point, records, use });
        assert.equal(answer.questions.length, 4);
        assert.ok(answer.questions.every(q => q && q.endsWith('?')));
        assert.equal(answer.analyzer, records==='interval' && ['service','matched'].includes(point) && goal!=='trouble');
        if (goal==='specified') assert.match(answer.prep,/recording/);
        else if (goal==='trouble') assert.match(answer.prep,/troubleshooting/);
        else if (point==='branch') assert.match(answer.why,/feeder/);
        else if (point==='service' && records==='energy') assert.match(answer.prep,/calculation/);
        casesChecked++;
      }
    }
  }
}
assert.equal(casesChecked,256);
const planCosts = compareQuotes({fixed:'975.29',fixedFee:'0',managed:'1295',managedFee:'10.25',upgrade:'3500',upgradeFee:''});
assert.equal(planCosts.count,2);
assert.equal(planCosts.rows[0].five,97529);
assert.equal(planCosts.rows[1].year,141800);
assert.equal(planCosts.rows[1].five,191000);
assert.equal(planCosts.spread,93471);
assert.equal(planCosts.rows[2].five,null);
assert.equal(compareQuotes({fixed:'1',fixedFee:'0'}).spread,null);
assert.equal(compareQuotes({fixed:'1',fixedFee:'0',managed:'1',managedFee:'0'}).spread,0);
for (const bad of ['', ' ', 'NaN','-1','0.001','1000001']) {
  assert.equal(compareQuotes({fixed:bad,fixedFee:'0'}).count,0);
  assert.equal(compareQuotes({managed:'500',managedFee:bad}).count,0);
}
console.log('Passed all 256 study checklists and EV comparisons including missing fees and exact cents.');
const { analyze } = pureModule('intervals');
const near = (actual, expected) =>
  assert.ok(Math.abs(actual - expected) < 1e-6, actual + ' vs ' + expected);

const { chargingCosts, exampleDrive } = pureModule('chargingCosts');
const priceDrive = changes => chargingCosts({ ...exampleDrive, ...changes });
const blend = priceDrive({});
near(blend.homeKWh,240);
near(blend.home,60);
near(blend.away,30);
near(blend.mixed,90);
near(blend.gas,150);
near(blend.parityRate,0.5);
near(blend.per100,9);
near(blend.gasPer100,15);
assert.equal(blend.payback,null);
assert.equal(priceDrive({install:'600'}).payback,10);
assert.equal(priceDrive({install:'600.01'}).payback,11);
const tou = priceDrive({mode:'tou'});
near(tou.mixed,102);
near(tou.allOffPeakChange,12);
near(priceDrive({mode:'tou',offPeakShare:'0'}).home,108);
near(priceDrive({mode:'tou',offPeakShare:'100'}).mixed,90);
near(priceDrive({homeShare:'0'}).mixed,blend.allPublic);
near(priceDrive({homeShare:'100'}).mixed,75);
near(priceDrive({homeRate:'0',homeShare:'100'}).mixed,0);
near(priceDrive({gasRate:'0'}).gas,0);
assert.equal(priceDrive({homeRate:'0.7',install:'2000'}).payback,null);
assert.equal(priceDrive({homeShare:'0',install:'900'}).payback,null);
assert.equal(priceDrive({homeRate:'0.5',install:'2000'}).payback,null);
for (const bad of [{homeRate:''},{publicRate:'-0.1'},{gasRate:'Infinity'},{homeShare:'101'},
    {install:'-1'},{mode:'unknown'},{miles:'0'},{mpg:'0'},{consumption:'0'},
    {mode:'tou',offPeakShare:'-1'},{mode:'tou',peakRate:''}]) {
  assert.equal(priceDrive(bad),null);
}
console.log('Passed EV costs, time-of-use weighting, gas parity, zero prices and home installation payback.');

const zeroEV = dwelling(1000, 2, 1, 0, 0, 0);
assert.deepEqual(zeroEV, { general: 7500, ev: 0, before: 31.25, total: 7500, amps: 31.25 });
assert.equal(dwelling(1000, 2, 1, 0, 4000, 3840).total, 15880);
const home = dwelling(1600, 2, 1, 3000, 4800, 7680);
assert.equal(home.total, 18792);
near(home.amps, 78.3);
near(home.before, 65.5);
assert.equal(chargePlan(50, 7.2, 12, 10).full, 6);
assert.equal(chargePlan(21.6, 7.2, 12, 10).full, 3);
near(chargePlan(50, 7.2, 2, 8).energy, 57.6);
near(chargePlan(50, 7.2, 12, 10).energy, 500 / 12);
near(drop('6', 'Copper', 1, 160, 44), 6.921951);
near(drop('6', 'Copper', 3, 160, 44), (6.9219512195 * Math.sqrt(3)) / 2);
assert.equal(wireOptions(75, 100)[1].limit, 20);
assert.equal(wireOptions(60, 100)[4].limit, 55);
assert.equal(wireOptions(75, 80)[4].limit, 60);
assert.equal(fill('1/2', [['6', 1]]).limit, 0.53);
assert.equal(fill('1/2', [['6', 2]]).pass, false);
assert.equal(
  fill('1/2', [
    ['6', 2],
    ['10', 1],
  ]).first,
  '3/4',
);
assert.equal(fill('2', [['1/0', 40]]).first, undefined);
assert.equal(panels.length, 69);
assert.equal(new Set(panels.map((p) => p.model)).size, 69);
assert.equal(panels.find((p) => p.model === 'M400-UG-APS-LC').page, 3);
assert.equal(panels.find((p) => p.model === 'JA3042B1400SDS').feed, 'UG');
assert.equal(panels.filter((p) => p.reduced).length, 3);
const profile = analyze(read('resources/sample-load-study-15min.csv'), 60);
assert.equal(profile.simulated, true);
assert.equal(profile.rows, 2880);
assert.equal(profile.minutes, 15);
assert.equal(profile.peak.kw, 86);
assert.equal(profile.peak.label, '2026-06-17T14:30-07:00');
assert.equal(profile.energy, 23261.025);
assert.equal(profile.gaps, 0);
const short = (header, rows) => analyze([header, ...rows].join('\n'), 15);
const energy = short('timestamp,energy_kwh', ['2026-01-01 01:30,1.5', '2026-01-01 01:00,-1']);
assert.equal(energy.gaps, 1);
assert.equal(energy.lowest, -4);
assert.equal(energy.peak.kw, 6);
assert.equal(energy.energy, 0.5);
const times = ['2026-11-01T01:45-07:00,12', '2026-11-01T01:00-08:00,15'];
assert.equal(short('timestamp,kw', times).gaps, 0);
assert.throws(() => short('timestamp,kw', [times[0], times[0]]), /Duplicate/);
assert.throws(() => short('timestamp,kw,power_kw', times), /Ambiguous/);
assert.throws(() => short('timestamp,kw,kwh', times), /single demand/);
assert.throws(() => short('timestamp,kw', [times[0], '2026-02-29 00:00,4']), /Invalid date/);
assert.throws(
  () => short('timestamp,kw,point_id,channel', [times[0] + ',one,a', times[1] + ',one,b']),
  /Multiple meters/,
);
assert.throws(() => short('timestamp,kw', [times[0], times[1].replace(',15', ',')]), /invalid measurement/);
const sitemap = read('sitemap.xml');
const llms = read('llms.txt');
const slugs = new Set(catalog.map((t) => t.slug));
assert.equal(slugs.size, catalog.length);
for (const entry of [null, ...catalog]) {
  const route = entry ? '/tools/' + entry.slug + '/' : '/tools/';
  const url = origin + route;
  assert.ok(sitemap.includes('<loc>' + url + '</loc>'), url);
  assert.ok(llms.includes(url), url);
  const dom = new JSDOM(read(route, 'index.html'), { url });
  const doc = dom.window.document;
  assert.equal(doc.querySelector('link[rel="canonical"]')?.href, url);
  assert.equal(doc.querySelectorAll('h1').length, 1);
  assert.ok(!doc.querySelector('meta[name="robots"][content*="noindex"]'));
  const links = Array.from(doc.querySelectorAll('main a'), (a) => a.getAttribute('href'));
  const schemas = Array.from(doc.querySelectorAll('main script[type="application/ld+json"]'), (s) =>
    JSON.parse(s.textContent),
  );
  const type = entry ? 'WebApplication' : 'CollectionPage';
  if (entry?.slug === 'los-angeles-electrical-cost-report') {
    assert.doesNotMatch(
      doc.body.textContent,
      /6,?150|Median proposed total|2026 Los Angeles electrical cost report/,
    );
    assert.ok(doc.querySelector('a[href="/resources/panel-upgrade-quote-checklist.pdf"]'));
    assert.equal(doc.querySelectorAll('main select').length, 20);
  }
  if (entry?.slug === 'ev-charging-cost-calculator') {
    const result = doc.querySelector('main [data-result]');
    assert.match(result.textContent,/\$90\.00/);
    assert.ok(result.querySelector('a[href="/contact-us/?service=residential_ev_charging&tool=ev-charging-cost-calculator"]'));
    assert.equal(doc.querySelectorAll('main input[type=range]').length,1);
  }
  if (entry?.slug === 'electrical-load-letter-template') {
    assert.ok(doc.querySelector('a[href="/resources/electrical-load-letter-worksheet.pdf"]'));
  }
  assert.ok(
    schemas.some((s) => s['@type'] === type && s.url === url),
    url,
  );
  if (entry) {
    assert.equal(doc.querySelector('main h1').textContent, entry.title);
    assert.ok(doc.querySelector('main').textContent.includes('Download PDF'));
    assert.ok(links.includes('/contact-us/?service=' + entry.service + '&tool=' + entry.slug));
    assert.ok(links.includes('/electrical-load-studies/'));
    for (const id of entry.related) assert.ok(slugs.has(id) && links.includes('/tools/' + id + '/'), id);
  } else {
    for (const id of slugs) assert.ok(links.includes('/tools/' + id + '/'), id);
  }
  dom.window.close();
}
console.log(
  'Passed tool math, panel index, interval parsing and ' + (catalog.length + 1) + ' exported tool routes.',
);
// The downloadable documents and editable layouts must exist in the shipped build.
const layouts = require('../app/tools/layouts.json');
const guide = '/industry-insights/ev-charger-installation-guide/';
const gallery = new JSDOM(read(guide, 'index.html'), { url: origin + guide });
const g = gallery.window.document;
assert.equal(layouts.length, 4);
for (const l of layouts) {
  for (const suffix of ['.png', '-base.png']) {
    const image = fs.readFileSync(path.join(out, 'resources', 'ev-layouts', l.key + suffix));
    assert.equal(image.subarray(1, 4).toString(), 'PNG');
    assert.equal(image.readUInt32BE(16), 1500);
    assert.equal(image.readUInt32BE(20), 1000);
  }
  assert.ok(
    g.querySelector('section#' + l.key + ' a[href="/tools/ev-site-planner/?layout=' + l.key + '"]'),
  );
  assert.equal(g.querySelector('section#' + l.key + ' figure img').getAttribute('alt'), l.alt);
  assert.ok(l.route.every(([x, y]) => x >= 0 && x <= 600 && y >= 0 && y <= 400));
}
for (const file of [
  'panel-upgrade-quote-checklist',
  'ev-charger-layouts',
  'electrical-load-letter-worksheet',
]) {
  const bytes = fs.readFileSync(path.join(out, 'resources', file + '.pdf'));
  assert.equal(bytes.subarray(0, 5).toString(), '%PDF-');
  assert.ok(bytes.length > 1200);
}
assert.ok(g.querySelector('#main-nav > a[href="/tools/"]'));
assert.ok(g.querySelector('main a[href="/resources/ev-charger-layouts.pdf"]'));
gallery.window.close();
console.log('Passed 4 parking diagrams and their editable plans, free tools navigation and 3 public PDFs.');

// Size a charging window independently of the building's electrical capacity.
const { overnight } = pureModule('overnight');
const trip = overnight(40,8,30,7.2,240);
near(trip.kwh,12);
near(trip.required,1.5);
near(trip.options[0].time, 12/1.44);
assert.equal(trip.first.amps,16);
near(trip.first.time,3.125);
assert.equal(trip.options.at(-1).capped,true);
near(trip.options.at(-1).kw,7.2);
assert.equal(overnight(38.4,8,30,7.2,240).first.amps,12);
assert.equal(overnight(100,8,30,11.5,208).first.amps,24);
assert.equal(overnight(120,4,30,6.6,240).first,undefined);
assert.equal(overnight(120,0,30,6.6,240),null);
assert.equal(overnight(40,8,30,NaN,240),null);

const { compareStarts } = pureModule('intervals');
const model = compareStarts(profile,57.6,4);
near(model.peaks[0],86);
near(model.peaks[12],143.6);
near(model.peaks[18],96.6);
assert.deepEqual(model.best,[0,1,2,21,22,23]);
const comparison = read('resources/ev-start-time-comparison.csv').trim().split('\n').slice(1);
assert.equal(comparison.length,24);
const raw = read('resources/sample-load-study-15min.csv').trim().split('\n').slice(1).map(row => Number(row.split(',')[3]));
for (const [i, line] of comparison.entries()) {
  const v = line.split(',');
  assert.equal(Number(v[0]),i);
  assert.equal(v[8],'SIMULATED');
  near(Number(v[4]),230.4);
  near(Number(v[6]),model.peaks[i]);
  near(Number(v[7]),model.peaks[i]-profile.peak.kw);
  for (const hrs of [1,4,9,24]) {
    const replay = raw.map((kw,q) => kw + ((q + 96 - 4*i) % 96 < 4*hrs ? 57.6 : 0));
    near(Math.max(...replay),compareStarts(profile,57.6,hrs).peaks[i]);
  }
}
assert.equal(compareStarts(energy,57.6,4),null);
assert.equal(compareStarts({...profile,lowest:-1},57.6,4),null);
assert.equal(compareStarts(profile,57.6,0),null);
assert.equal(compareStarts(profile,NaN,1),null);
const day = Array.from({length:24},(_,i) => '2026-01-01T'+String(i).padStart(2,'0')+':00,1');
const completeDay = analyze(['timestamp,kw',...day].join('\n'),60);
assert.equal(compareStarts(completeDay,2,2).best.length,24);
for (const rows of [day.slice(1),day.filter((_,i)=>i!==10),day.map(s=>s.replace(':00,',':15,'))]) {
  assert.equal(compareStarts(analyze(['timestamp,kw',...rows].join('\n'),60),1,1),null);
}
const { classifySource } = pureModule('../lib/analytics');
assert.equal(classifySource('https://old.reddit.com/r/evcharging/',''),'reddit');
assert.equal(classifySource('https://www.google.com/',''),'');
assert.equal(classifySource('https://notchatgpt.com/',''),'');
assert.equal(classifySource('','?utm_source=chatgpt.com'),'chatgpt');
assert.equal(classifySource('https://chatgpt.com/','?utm_source=unrecognized'),'');
assert.equal(classifySource('https://reddit.com.example.com/',''),'');
assert.equal(classifySource('https://gemini.google.com/',''),'gemini');
assert.ok(read('tools/interval-data-analyzer/index.html').includes('143.6 kW'));
assert.ok(read('tools/ev-charger-speed/index.html').includes('3h 08m'));
console.log('Passed overnight charging, 96 interval replays, static examples and referral checks.');

// Synthetic logger tests only. Never commit a customer's workbook or meter data.
const {isPel,pelToIntervals,quarterCsv} = pureModule('intervals');
const demo5 = read('resources/sample-five-minute-load.csv');
assert.equal(isPel(demo5),true);
assert.equal(isPel('timestamp,demand_kw\n2026-01-01T00:00,15'),false);
assert.throws(()=>pelToIntervals(demo5,''),/Confirm/);
const five = analyze(pelToIntervals(demo5,'start'),15);
assert.equal(five.simulated,true);
assert.equal(five.minutes,5);
assert.equal(five.peak.kw,42);
assert.equal(five.quarters.peak.kw,28);
assert.equal(five.quarters.peak.label,'2026-04-08T09:15');
assert.equal(five.quarters.excluded,0);
const reimport = analyze(quarterCsv(five),5);
assert.equal(reimport.minutes,15);
assert.equal(reimport.rows,2);
assert.equal(reimport.simulated,true);
near(five.energy,reimport.energy);
assert.equal(reimport.peak.kw,28);
assert.equal(reimport.lowest,24);
const ends = analyze(pelToIntervals(demo5,'end'),5);
assert.equal(ends.first,'2026-04-08T08:55');
assert.equal(ends.quarters.excluded,3);
assert.equal(ends.quarters.rows.length,1);
const wide = [
  'Date,Time,P1 (W) (5 min),PT+ (W Load) (5 min),PT (W) (5 min),ST (VA) (5 min)',
  ',,W,W,W,VA',
  '3/1/2024,12:00:00 AM,200,10000,"6,000",15550',
  '3/1/2024,12:05 AM,200,999,0,411',
  '3/1/2024,12:10 AM,200,999,-3000,4000',
].join('\r\n');
const net = analyze(pelToIntervals(wide,'start'),60);
assert.equal(net.peak.kw,6);
assert.equal(net.lowest,-3);
assert.equal(net.quarters.peak.kw,1);
assert.equal(net.simulated,false);
assert.equal(analyze(pelToIntervals(wide,'end'),5).first,'2024-02-29T23:55');
assert.equal(analyze(pelToIntervals(wide.replaceAll(' AM',' PM'),'start'),5).first,'2024-03-01T12:00');
assert.throws(()=>pelToIntervals(wide.replace('PT (W)','PT+ (W Load)'),'start'),/PT/);
assert.throws(()=>pelToIntervals(wide.replace('12:05','12:00'),'start'),/repeat/);
assert.throws(()=>pelToIntervals(wide.replace('12:05','12:06'),'start'),/five-minute/);
assert.throws(()=>pelToIntervals(wide.replace('6,000','---'),'start'),/watts/);
assert.throws(()=>pelToIntervals(wide.replace('3/1/2024','2/30/2024'),'start'),/Invalid/);
const brokenFive = analyze(pelToIntervals(demo5.split('\n').filter(x=>!x.includes('9:05')).join('\n'),'start'),5);
assert.equal(brokenFive.gaps,1);
assert.equal(brokenFive.quarters.rows.length,1);
assert.equal(brokenFive.quarters.excluded,2);
assert.throws(()=>quarterCsv(profile), /complete/);
assert.ok(read('tools/interval-data-analyzer/index.html').includes('five-minute-demand'));
console.log('Passed PEL Summary CSV, quarter-hour averaging, clock boundaries, gaps, net watts and local CSV round-trip.');
