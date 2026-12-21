// Real component behavior in jsdom; the delivery and analytics edges are mocked.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const Module = require('node:module');
const ts = require('typescript');
const { JSDOM } = require('jsdom');
const dom = new JSDOM('<div id="root"></div>', { url: 'https://shaffercon.com/contact-us/' });
for (const key of ['window', 'document', 'HTMLElement', 'HTMLInputElement', 'HTMLTextAreaElement', 'Event', 'MouseEvent']) global[key] = dom.window[key];
global.IS_REACT_ACT_ENVIRONMENT = true;
const React = require('react');
const { createRoot } = require('react-dom/client');
let analyticsThrows = false;
const leads = [];
const filename = path.join(__dirname, '../app/components/ContactForm.tsx');
function compile(file) {
  return ts.transpileModule(fs.readFileSync(file, 'utf8'), {
    compilerOptions: { module: ts.ModuleKind.CommonJS, jsx: ts.JsxEmit.ReactJSX, target: ts.ScriptTarget.ES2022 },
  }).outputText;
}
const compiled = compile(filename);
// Use the same date and scope logic as the form. Node's isolated test
// harness does not resolve the Next.js @/ alias or transpile imported TS.
const plannerFile = path.join(__dirname, '../app/electrical-load-studies/30-day-planner/window.ts');
const planner = new Module(plannerFile, module);
planner._compile(compile(plannerFile), plannerFile);
const { planWindow } = planner.exports;
assert.equal(planWindow('3', '').intervals, 8640);
assert.match(planWindow('2', '2027-02-24').end, /10\sAM PDT/);
assert.match(planWindow('2', '2027-10-25').end, /8\sAM PST/);
for (const invalid of ['0', '1.5', '101', '-1', '3 panels']) assert.equal(planWindow(invalid, ''), null);
assert.equal(planWindow('2', '2027-02-30'), null);
const component = new Module(filename, module);
component.filename = filename;
component.paths = Module._nodeModulePaths(path.dirname(filename));
const originalRequire = component.require.bind(component);
component.require = name => {
  if (name === '@/app/electrical-load-studies/30-day-planner/window') return planner.exports;
  if (name === 'next/navigation') return { useSearchParams: () => new URLSearchParams(window.location.search) };
  if (name === '@/app/lib/analytics') return {
    serviceCategoryForPath: () => 'general',
    trackFormSubmit: () => { if (analyticsThrows) throw Error('analytics unavailable'); },
    trackGenerateLead: (...args) => leads.push(['generate_lead', ...args]),
    trackStudyInquiry: (...args) => leads.push(['load_study_inquiry', ...args]),
  };
  return originalRequire(name);
};
component._compile(compiled, filename);
const ContactForm = component.exports.default;
const root = createRoot(document.getElementById('root'));
let sends = 0;
let resolveFetch, lastPayload;
global.fetch = (_url, opts) => { lastPayload = JSON.parse(opts.body); sends++; return new Promise(resolve => { resolveFetch = resolve; }); };
const config = { contact: { email: 'hello@shaffercon.com' } };
async function fill(id, value) {
  const input = document.getElementById(id);
  assert.ok(input, id);
  const proto = input.tagName === 'TEXTAREA' ? HTMLTextAreaElement.prototype : HTMLInputElement.prototype;
  await React.act(async () => {
    Object.getOwnPropertyDescriptor(proto, 'value').set.call(input, value);
    input.dispatchEvent(new Event('input', { bubbles: true }));
  });
}
async function submit() {
  await React.act(async () => { document.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
}
async function respond(body, status = 200) {
  await React.act(async () => { resolveFetch(new Response(body, { status })); });
}
(async () => {
  const started = Date.now();
  await React.act(async () => { root.render(React.createElement(ContactForm, { siteConfig: config })); });
  await fill('firstName', 'Synthetic'); await fill('lastName', 'Customer'); await fill('email', 'customer@example.com'); await fill('message', 'Fixture inquiry');
  assert.ok(Date.now() - started < 3000, 'fixture must exercise the old fast-submit failure');
  await submit();
  assert.equal(sends, 1, 'autofill-speed submission must actually send');
  assert.equal(document.querySelector('button[type="submit"]').disabled, true);
  await submit(); assert.equal(sends, 1, 'pending submission must not duplicate');
  await respond('not json');
  assert.match(document.querySelector('[role="alert"]').textContent, /couldn’t confirm delivery/);
  assert.equal(document.getElementById('message').value, 'Fixture inquiry');
  assert.equal(document.querySelector('button[type="submit"]').disabled, false);
  assert.doesNotMatch(document.body.textContent, /Thank you for your submission/);
  await submit(); await respond(JSON.stringify({ success: true, accepted: false }));
  assert.match(document.querySelector('[role="alert"]').textContent, /couldn’t confirm delivery/);
  await submit(); await respond(JSON.stringify({ error: 'synthetic delivery failure' }), 502);
  assert.equal(document.getElementById('email').value, 'customer@example.com');
  assert.ok(document.querySelector('[role="alert"] a').href.startsWith('mailto:hello@shaffercon.com'));
  assert.equal(leads.length, 0, 'failed attempts must not generate leads');
  analyticsThrows = true;
  await submit(); await respond(JSON.stringify({ success: true, accepted: true }));
  assert.match(document.body.textContent, /Thank you for your submission/);
  assert.equal(document.querySelector('[role="alert"]'), null, 'analytics failure is not a delivery failure');
  assert.equal(document.getElementById('message').value, '');
  assert.equal(sends, 4);
  analyticsThrows = false;
  window.history.pushState(null, '', '/contact-us/?service=load-study');
  window.sessionStorage.setItem('shaffercon_landing_service_category','electrical_load_studies');
  window.sessionStorage.setItem('shaffercon_landing_page', 'https://shaffercon.com/electrical-load-studies/for-engineers/?utm_source=scope_sheet&utm_medium=qr');
  await React.act(async () => { root.render(React.createElement(ContactForm, { siteConfig: config })); });
  assert.equal(document.getElementById('service').value, 'electrical_load_studies');
  assert.ok(document.getElementById('propertyType'));
  await fill('firstName', 'Synthetic'); await fill('lastName', 'Customer'); await fill('email', 'customer@example.com');
  await fill('message', 'Two panels'); await fill('newLoadType', 'Refrigeration');
  await submit();
  assert.equal(lastPayload.attribution.serviceCategory, 'electrical_load_studies');
  assert.equal(lastPayload.attribution.utmSource, 'scope_sheet');
  assert.equal(lastPayload.attribution.utmMedium, 'qr');
  assert.equal(lastPayload.loadStudyIntake.newLoadType, 'Refrigeration');
  assert.equal(lastPayload.message, 'Electrical load study\nTwo panels');
  await respond(JSON.stringify({ success: true, accepted: true }));
  assert.equal(document.activeElement.getAttribute('role'), 'status');
  assert.equal(document.getElementById('service').value, 'electrical_load_studies');
  assert.equal(document.getElementById('newLoadType').value, '');
  assert.deepEqual(leads, [
    ['generate_lead', 'contact_form', '/contact-us/', 'electrical_load_studies', 'electrical_load_studies', ''],
    ['load_study_inquiry', '/contact-us/'],
  ]);
  const renderPlan = async query => {
    window.history.pushState(null, '', '/contact-us/?service=load-study&' + query);
    await React.act(async () => { root.render(React.createElement(ContactForm, { siteConfig: config })); });
  };
  await renderPlan('points=2&start=2027-02-30');
  assert.equal(document.getElementById('message').value, '');
  await renderPlan('points=3&start=2027-06-01');
  const draft = document.getElementById('message').value;
  assert.match(draft, /3 simultaneous points/);
  assert.match(draft, /Jun 1, 2027/);
  await fill('message', 'Keep this draft');
  await renderPlan('points=4');
  assert.equal(document.getElementById('message').value, 'Keep this draft');
  assert.equal(sends, 5, 'the planner must not submit the form');
  // Changing from a tool to a trade page should preselect the deliverable
  // while preserving the user's draft and the original landing category.
  window.history.pushState(null,'','/contact-us/?service=precon&scope=takeoff');
  await React.act(async()=>{root.render(React.createElement(ContactForm,{siteConfig:config}));});
  assert.equal(document.getElementById('preconDeliverable').value,'Electrical quantity takeoff');
  assert.equal(document.getElementById('message').value,'Keep this draft');
  await fill('firstName','Synthetic'); await fill('lastName','Customer'); await fill('email','customer@example.com');
  await submit();
  assert.match(lastPayload.message,/Electrical quantity takeoff/);
  assert.equal(lastPayload.attribution.serviceCategory,'precon');
  assert.equal(leads.length,2,'no lead until accepted');
  await respond(JSON.stringify({success:true,accepted:true}));
  assert.equal(leads.length,3);
  assert.deepEqual(leads.at(-1),['generate_lead','contact_form','/contact-us/','precon','electrical_load_studies','Electrical quantity takeoff']);
  assert.doesNotMatch(JSON.stringify(leads),/customer@example|Keep this draft|Synthetic/);
  window.history.pushState(null,'','/contact-us/?service=general_construction&scope=altadena');
  await React.act(async()=>{root.render(React.createElement(ContactForm,{siteConfig:config}));});
  assert.equal(document.getElementById('address').value,'Altadena');
  await fill('address','Existing city');
  window.history.pushState(null,'','/contact-us/?service=general_construction&scope=pacific-palisades');
  await React.act(async()=>{root.render(React.createElement(ContactForm,{siteConfig:config}));});
  assert.equal(document.getElementById('address').value,'Existing city');
  const tools = require('../app/tools/catalog.json').map(({slug,title,service}) => ({slug,title,service}));
  const renderTool = async query => {
    window.history.pushState(null, '', '/contact-us/?' + query);
    await React.act(async () => { root.render(React.createElement(ContactForm, { siteConfig:config, tools })); });
  };
  const selectService = async value => {
    const picker = document.getElementById('service');
    await React.act(async () => {
      picker.value = value;
      picker.dispatchEvent(new Event('change', {bubbles:true}));
    });
  };
  const source = () => document.querySelector('input[name="includeTool"]');
  const query = 'service=load-study&tool=load-study-checker';
  const sentBeforeTools = sends;
  await renderTool(query+'&points=3&title=private_notes&reading=private_peak#secret');
  assert.equal(document.getElementById('message').value,'', 'a tool cannot set a planner draft');
  assert.equal(document.querySelectorAll('input[required]').length,3);
  assert.equal(source().checked,true);
  assert.match(document.body.textContent,/Do I need a load study/);
  assert.match(document.body.textContent,/public tool link/);
  assert.doesNotMatch(document.body.textContent,/private_notes/);
  await submit();
  assert.equal(sends,sentBeforeTools, 'do not send incomplete contact details');
  assert.equal(document.querySelector('form').dataset.attempted,'true');
  await fill('firstName','Synthetic'); await fill('lastName','Customer'); await fill('email','customer@example.com');
  await fill('message','Review my meter records');
  window.sessionStorage.setItem('shaffercon_landing_page','https://shaffercon.com/tools/load-study-checker/?reading=private_peak&utm_source=tools#secret');
  await submit();
  assert.equal(lastPayload.message,'Electrical load study\nReview my meter records\nDo I need a load study?\nhttps://shaffercon.com/tools/load-study-checker/');
  assert.equal(lastPayload.attribution.utmSource,'tools');
  assert.equal(lastPayload.attribution.landingPage,'https://shaffercon.com/tools/load-study-checker/');
  assert.doesNotMatch(JSON.stringify(lastPayload),/private_peak|private_notes|secret|points=3/);
  await respond('{}',429);
  assert.match(document.querySelector('[role="alert"]').textContent,/ten minutes/);
  assert.equal(document.getElementById('message').value,'Review my meter records');
  await React.act(async () => {source().click();});
  assert.equal(source().checked,false);
  await submit();
  assert.doesNotMatch(JSON.stringify(lastPayload),/load-study-checker|private_peak|private_notes/);
  await respond('{}',413);
  assert.match(document.querySelector('[role="alert"]').textContent,/shortening/);
  await selectService('residential_ev_charging');
  assert.equal(source(),null);
  await submit();
  assert.equal(lastPayload.message,'Home EV charger\nReview my meter records');
  assert.equal(lastPayload.attribution.serviceCategory,'residential_ev_charging');
  assert.equal(lastPayload.loadStudyIntake,null);
  assert.doesNotMatch(JSON.stringify(lastPayload),/load-study-checker|private_peak|private_notes/);
  await respond(JSON.stringify({success:true,accepted:true}));
  assert.equal(document.querySelector('form').dataset.attempted,'false');
  for(const q of ['tool=__proto__','tool=made-up','tool=https%3A%2F%2Fexample.org','tool=load-study-checker&tool=wire-sizing','service=rewiring&tool=load-study-checker']) {
    await renderTool(q);
    assert.equal(source(),null,q);
  }
  // Every public tool works even if only its ID is provided.
  for(const item of tools){
    await renderTool('tool='+item.slug);
    assert.ok(source(),item.slug);
    assert.equal(document.getElementById('service').value,item.service==='load-study'?'electrical_load_studies':item.service);
  }
  await renderTool('service=panel_upgrades&tool=panel-upgrade-checker');
  await fill('firstName','Synthetic'); await fill('lastName','Customer'); await fill('email','customer@example.com');
  const beforeTrap = sends;
  const beforeAnalytics = leads.length;
  await fill('website','autofill');
  await submit();
  assert.equal(sends,beforeTrap);
  assert.equal(leads.length,beforeAnalytics);
  assert.equal(document.querySelector('[role="status"]'),null);
  assert.match(document.querySelector('[role="alert"]').textContent,/hidden field/);
  assert.equal(document.getElementById('website').value,'');
  // A native autofill change without a React change event is still authoritative.
  document.getElementById('service').value='commercial_electrical';
  await submit();
  assert.equal(lastPayload.message,'Commercial electrical work');
  assert.equal(lastPayload.attribution.serviceCategory,'commercial_electrical');
  assert.equal(lastPayload.attribution.landingServiceCategory,'electrical_load_studies');
  await respond(JSON.stringify({success:true,accepted:true}));
  assert.equal(leads.at(-1)[3],'commercial_electrical');
  assert.doesNotMatch(JSON.stringify(leads), /customer@example|private_peak|private_notes|Synthetic|Review my meter records/);
  console.log('Verified '+tools.length+' public tool routes, opt-out, safe attribution, validation, autofill and delivery recovery.');
  await React.act(async () => root.unmount());
  dom.window.close();
  console.log('Contact form behavior: fast submit, duplicate guard, malformed response, rejected receipt, provider failure, retained draft, analytics isolation and study attribution passed.');
})().catch(error => { console.error(error); process.exitCode = 1; dom.window.close(); });
