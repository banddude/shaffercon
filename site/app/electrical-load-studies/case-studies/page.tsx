import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { STUDY_URL, STUDY_QUOTE, COMPANY_SHARE_IMAGE, ENGINEER_URL } from '../../config';
import { BreadcrumbSchema } from '../../components/schemas/BreadcrumbSchema';
import s from './Cases.module.css';

const title = 'Electrical Load Study Case Studies | 5 vs. 15 Minute Peaks';
const description = 'Two anonymous field studies show how a short recording and missing readings can change peak demand. See how to check electrical load data before sizing new loads.';
const url = 'https://shaffercon.com/electrical-load-studies/case-studies/';
export const metadata: Metadata = {
  title: {absolute: title}, description, alternates: {canonical: url},
  openGraph: {type:'article', url, title, description, images:[COMPANY_SHARE_IMAGE]},
  twitter: {card:'summary_large_image', title, description, images:[COMPANY_SHARE_IMAGE]},
};
const org = { '@type':'Organization', '@id':'https://shaffercon.com/#organization', name:'Shaffer Construction, Inc.' };
const report = {
  '@context':'https://schema.org', '@type':'Article', url, mainEntityOfPage:url, headline:title,
  description, datePublished:'2026-12-20', dateModified:'2026-12-20', author:org, publisher:org,
  about: {'@type':'Service', '@id':'https://shaffercon.com/electrical-load-studies/#service', name:'Electrical load studies'},
};
const studies = [
  {
    anchor:'recording-window', label:'01  /  Recording length', title:'The first week missed the peak',
    headline:'The first seven days captured about 90% of the highest five-minute reading in the full record.',
    intro:'The team was asked to measure an existing panel for a proposed addition. Five-minute readings continued for more than a month without a missing interval. The panel was the measurement point. Other loads on the building service were outside that measurement.',
    rows:[['First week, highest five minutes',90],['Full record, highest five minutes',100],['Highest complete quarter hour',95]] as const,
    result:'Demand stayed elevated on either side of the peak. Averaging complete 15-minute periods kept the highest average within 5% of the highest five-minute reading.',
    takeaway:'If a contractor offers a shorter recording, ask which operating cycles it covers. A week that looks normal can still miss the highest period. Check the measurement point on the one-line before applying the result to another part of the building.',
  },
  {
    anchor:'missing-intervals', label:'02  /  Data quality', title:'A gap changed the comparison',
    headline:'The highest complete 15-minute average was about half the highest reported five-minute value.',
    intro:'In this separate recording, 5–10% of expected readings were unavailable. The largest reported value occurred at the edge of the record near a gap. There were too few consecutive readings to form a full quarter hour containing it.',
    rows:[['Highest reported five minutes',100],['Highest complete quarter hour',50]] as const,
    result:'The quarter-hour calculation left out the block containing the largest value. The difference reflects both missing coverage and the averaging period. It cannot establish how long that peak lasted or what the utility measured.',
    takeaway:'Flag the reading for review. Check the logger setup and the original record, then ask whether more monitoring is needed. Never fill missing power measurements with zeros or treat the lower number as available capacity.',
  },
];
export default function FieldStudies() {
  return <main className="sc-light">
    <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify(report)}} />
    <BreadcrumbSchema items={[{label:'Home',href:'/'},{label:'Electrical load studies',href:STUDY_URL},{label:'Field case studies'}]}/>
    <section className="sc-dark sc-section">
      <div className={'sc-shell '+s.hero}>
        <div>
          <Link href={STUDY_URL} className="sc-eyebrow" prefetch={false}>Electrical load studies</Link>
          <h1 className="sc-display">What a peak reading can miss</h1>
          <p className="sc-intro">Two real electrical load studies from Shaffer Construction. One shows what a short test can miss. The other shows why gaps matter when comparing five-minute and 15-minute demand.</p>
        </div>
        <div className={s.legend}>
          <p>How to read the figures</p>
          <strong>100%</strong>
          <p>Each panel’s highest reported five-minute value is its own 100%. The bars compare readings within each study. They never show percent of panel capacity.</p>
          <a className="sc-link" href="#method">See the calculation <ArrowRight size={16}/></a>
        </div>
      </div>
    </section>
    {studies.map(c=><section id={c.anchor} key={c.anchor} className={'sc-shell sc-section '+s.entry}>
      <div>
        <p className="sc-eyebrow">Case {c.label}</p>
        <h2 className="sc-heading">{c.title}</h2>
        <p className="sc-intro">{c.headline}</p>
        <p>{c.intro}</p>
      </div>
      <figure>
        <figcaption>Peak comparison · rounded to 5 percentage points</figcaption>
        {c.rows.map(([label,n])=><div key={label} className={s.bar}>
          <div><span>{label}</span><strong>{n}%</strong></div>
          <div aria-hidden="true" className={s.track}><span style={{width:n+'%'}} /></div>
        </div>)}
        <p>{c.result}</p>
      </figure>
      <aside><strong>What to ask before using the data</strong><p>{c.takeaway}</p></aside>
    </section>)}
    <section className={'sc-section '+s.method} id="method">
      <div className={'sc-shell '+s.hero}>
        <div>
          <p className="sc-eyebrow">Source and method</p>
          <h2 className="sc-heading">How we checked the readings</h2>
          <p>We reviewed total active power in two field logger exports from separate Shaffer projects. We checked timestamp spacing, the phase totals and the recorded energy totals. A recorded zero counted as a reading. A missing measurement stayed missing.</p>
          <p>For each file we divided the peak for each comparison by that file’s highest reported five-minute value. Each quarter hour uses three consecutive five-minute averages in a complete clock block. We checked both start and end timestamp conventions. The rounded quarter-hour comparisons held under both.</p>
          <p>We withheld identifying project details, dates, actual power levels and raw logs. These are two individual examples. Neither record alone establishes an upgrade decision, cost savings, permit approval or spare capacity.</p>
          <p>Shaffer Construction, Inc. · Published December 20, 2026</p>
        </div>
        <aside>
          <h3>Try it with a simulated file</h3>
          <p>Use the six sample readings in our free analyzer. Compare the peaks and download the resulting quarter-hour CSV. Your own files stay in your browser.</p>
          <Link className="sc-button" href="/tools/interval-data-analyzer/" prefetch={false}>Analyze a CSV <ArrowRight size={16}/></Link>
          <Link className="sc-link" href={ENGINEER_URL} prefetch={false}>Sample report for engineers</Link>
          <Link className="sc-link" href={STUDY_URL+'30-day-planner/'} prefetch={false}>Plan a 30-day recording</Link>
        </aside>
      </div>
    </section>
    <section className="sc-shell sc-section">
      <h2 className="sc-heading">Need measured demand in Los Angeles?</h2>
      <div className="sc-actions"><Link className="sc-button" prefetch={false} href={STUDY_QUOTE}>Request a load study <ArrowRight size={16}/></Link><Link className="sc-link" href={STUDY_URL} prefetch={false}>Field monitoring services</Link></div>
    </section>
  </main>
}
