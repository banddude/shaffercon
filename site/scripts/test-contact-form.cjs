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
  await React.act(async () => root.unmount());
  dom.window.close();
  console.log('Contact form behavior: fast submit, duplicate guard, malformed response, rejected receipt, provider failure, retained draft, analytics isolation and study attribution passed.');
})().catch(error => { console.error(error); process.exitCode = 1; dom.window.close(); });
