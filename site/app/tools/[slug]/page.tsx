import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, ChevronRight, Phone } from 'lucide-react';
import { BreadcrumbSchema } from '../../components/schemas/BreadcrumbSchema';
import { STUDY_URL, PLANNER_URL, ENGINEER_URL, SAMPLE_CSV } from '../../config';
import { origin, lookup, toolMeta, publisher, url, hub, published } from '../catalog';
import catalog from '../catalog.json';
import Workspace from '../Workspace';
import s from '../tools.module.css';

type Props = { params: Promise<{ slug: string }> };
export const dynamicParams = false;
export const generateStaticParams = () => catalog.map(({ slug }) => ({ slug }));
export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const t = lookup(slug);
  if (!t) notFound();
  return toolMeta(t.title, t.description, url(slug));
}
export default async function ToolPage({ params }: Props) {
  const { slug } = await params;
  const t = lookup(slug);
  if (!t) notFound();
  const fullUrl = origin + url(slug);
  const schema = {
    '@context': 'https://schema.org',
    name: t.title,
    url: fullUrl,
    description: t.description,
    publisher,
    dateModified: published,
    '@type': 'WebApplication',
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any',
    isAccessibleForFree: true,
    offers: { '@type': 'Offer', price: 0, priceCurrency: 'USD' },
  };
  const faqSchema = t.question && t.answer ? {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [{
      '@type': 'Question',
      name: t.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: t.answer,
      },
    }],
  } : null;
  return (
    <main className={'sc-light ' + s.tools}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      {faqSchema && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqSchema) }} />}
      <BreadcrumbSchema
        items={[{ label: 'Home', href: '/' }, { label: 'Electrical tools', href: hub }, { label: t.title }]}
      />
      <div className="sc-shell">
        <div className={s.heading}>
          <nav aria-label="Breadcrumb">
            <Link href={hub} prefetch={false}>
              Free electrical tools
            </Link>
            <ChevronRight size={16} />
            {t.group}
          </nav>
          <h1 className="sc-heading">{t.title}</h1>
          <p>{t.description}</p>
        </div>
        <Workspace key={slug} slug={slug} title={t.title} />
        <section className={`${s.more} sc-embed-hide`}>
          <div>
            {slug === 'interval-data-analyzer' && (
              <section className={s.finding} id="charging-example">
                <h2>How much can EV charging change peak demand?</h2>
                <p>
                  In Shaffer’s simulated June load study, eight 7.2 kW chargers starting at noon
                  increased peak demand from 86 to 143.6 kW. Starting at midnight kept the peak at
                  86 kW. Both schedules added 230.4 kWh a day.
                </p>
                <table className={s.speedTable}>
                  <caption>Simulated building peak over 30 days</caption>
                  <thead><tr><th>Start time</th><th>Peak</th><th>Increase</th></tr></thead>
                  <tbody>
                    <tr><th scope="row">Noon</th><td>143.6 kW</td><td>57.6 kW</td></tr>
                    <tr><th scope="row">6 PM</th><td>96.6 kW</td><td>10.6 kW</td></tr>
                    <tr><th scope="row">Midnight</th><td>86 kW</td><td>0 kW</td></tr>
                  </tbody>
                </table>
                <p>
                  <strong>How to check the example.</strong> Start with 2,880 simulated quarter-hour readings
                  from June 2026, Pacific time. Add 57.6 kW to each interval during the same four hours
                  every day. Take the highest combined reading, then repeat for each start hour.
                  The original peak occurred June 17 at 2:30 PM.
                </p>
                <p>
                  The file represents a fictional building. Actual site loads, charging schedules and
                  billing rules vary. A lower modeled peak alone cannot establish available capacity.
                </p>
                <div className={s.sources}>
                  <Link prefetch={false} href={SAMPLE_CSV} download>Download the original readings (CSV)</Link>
                  <Link prefetch={false} href="/resources/ev-start-time-comparison.csv" download>Download all 24 results (CSV)</Link>
                </div>
              </section>
            )}
            {slug === 'interval-data-analyzer' && (
              <section className={s.finding} id="five-minute-demand">
                <h2>Why is the 15-minute peak lower than my logger’s peak?</h2>
                <p>
                  A short spike can fall inside a quieter quarter hour. In this simulated example,
                  three five-minute averages of 12, 42 and 18 kW give a 15-minute average of
                  24 kW. The next three readings are 28 kW each. The highest quarter hour is
                  therefore 28 kW, even though the highest five-minute reading was 42 kW.
                </p>
                <p>
                  To check your own data, save the PEL 103 Summary sheet as a CSV or use the
                  standard format above. We average three complete readings per clock quarter.
                  LADWP describes a 15-minute maximum demand measure for certain commercial
                  rates. Check your specific rate and meter before using the result for billing.
                </p>
                <div className={s.sources}>
                  <Link prefetch={false} href="/resources/sample-five-minute-load.csv" download>Download the six simulated readings (CSV)</Link>
                  <Link prefetch={false} href="/electrical-load-studies/case-studies/">Compare two real, anonymized load studies</Link>
                </div>
              </section>
            )}
            <h2>{t.question}</h2>
            <p>{t.answer}</p>
            {t.sources.length > 0 && (
              <div className={s.sources}>
                <h3>Sources · December 2026</h3>
                {t.sources.map(([name, link]) => (
                  <a key={link} target="_blank" rel="noopener noreferrer" href={link}>
                    {name} <ArrowUpRight size={15} />
                  </a>
                ))}
              </div>
            )}
            <div className={s.cta}>
              <h2>{slug === 'compare-electrical-rebuild-bids' ? 'Need an electrical rebuild estimate in Los Angeles?' :
                slug === 'load-study-checker' ? 'Need someone to review your records in LA?' :
                slug === 'generator-demand-sizing-calculator' ? 'Need a calibrated PEL 103 generator sizing, bill-audit or CRE due-diligence study?' :
                slug === 'power-quality-harmonics-checker' ? 'Need a calibrated PEL 103 power quality or harmonic study in California?' :
                slug === 'nec-220-87-checker' || slug === 'green-button-load-study-calculator' ? 'Need a 30-day NEC 220.87 load study anywhere in California?' :
                slug === 'hazardous-panel-checker' ? 'Need a Zinsco, FPE or hazardous panel replaced in LA?' :
                slug === 'compare-ev-charger-quotes' ? 'Want a second EV installation quote in LA?' :
                'Planning a project in Los Angeles?'}</h2>
              <p>
                {slug === 'compare-electrical-rebuild-bids' ? 'Include your plan date, project area and whether you need temporary power, permanent wiring or both.' :
                  slug === 'load-study-checker' ? 'Tell us which equipment you plan to add and what the reviewer asked for. Keep account numbers off your request.' :
                  slug === 'generator-demand-sizing-calculator' ? 'We deploy calibrated AEMC PEL 103 loggers statewide across California for 7–30 day NEC 702 generator sizing, tenant bill audits, CRE due diligence and BESS peak-shaving profiles.' :
                  slug === 'power-quality-harmonics-checker' ? 'We deploy calibrated AEMC PEL 103 loggers statewide across California for 7–30 day H1–H50 harmonics, power factor, phase imbalance and voltage sag diagnostics.' :
                  slug === 'nec-220-87-checker' || slug === 'green-button-load-study-calculator' ? 'We deploy calibrated 30-day power loggers (AEMC PEL 103 & Hioki 3169-20) statewide across California—from Los Angeles, OC, IE and San Diego to Bay Area and Sacramento—and deliver AHJ-ready CSV and PDF reports.' :
                  slug === 'hazardous-panel-checker' ? 'We replace Zinsco, Federal Pacific Stab-Lok, Challenger, Pushmatic and fuse boxes with UL-listed 200A/400A panels, full permits and insurance documentation.' :
                  slug === 'compare-ev-charger-quotes' ? 'Tell us your daily mileage, where you park and what else you plan to electrify. We can price the work for your home.' :
                  t.service==='precon' ? 'Get help with electrical estimating, marked takeoffs and contractor shop drawings.' :
                  'Shaffer Construction handles load studies, EV installations, panel upgrades, rewiring and rebuilds across Greater LA.'}
              </p>
              <div className="sc-actions">
                <a className="sc-button" href="tel:+13236428509">
                  <Phone size={17} aria-hidden="true" /> Call (323) 642-8509
                </a>
                <Link prefetch={false} className="sc-button sc-button--outline" href={'/contact-us/?service=' + t.service + '&tool=' + slug}>
                  Request a quote <ArrowRight size={17} />
                </Link>
              </div>
            </div>
          </div>
          <aside>
            {slug === 'compare-electrical-rebuild-bids' && <>
              <h2>Electrical reconstruction</h2>
              <Link prefetch={false} href="/service-areas/altadena/#rebuild">Altadena and Eaton Fire <ArrowRight size={17}/></Link>
              <Link prefetch={false} href="/service-areas/pacific-palisades/#rebuild">Pacific Palisades <ArrowRight size={17}/></Link>
              <Link prefetch={false} href="/precon/electrical-estimating/">Electrical estimating <ArrowRight size={17}/></Link>
            </>}
            <h2>Related tools</h2>
            {t.service === 'precon' && <Link prefetch={false} href="/precon/electrical-takeoffs/">Electrical takeoff services <ArrowRight size={17}/></Link>}
            {(t.service === 'panel_upgrades' || [
              'compare-ev-charger-quotes',
              'electrical-permits',
              'ev-charger-installation-cost',
              'ev-charger-speed',
              'electrical-load-letter-template',
              'load-study-checker',
              'compare-electrical-rebuild-bids',
              'hoa-ev-charging',
            ].includes(slug)) && <Link prefetch={false} href="/electrical-services/panel-upgrades/">Los Angeles panel upgrades <ArrowRight size={17}/></Link>}
            {t.service === 'residential_ev_charging' && <Link prefetch={false} href="/residential-ev-charger/">Home EV charger installation <ArrowRight size={17}/></Link>}
            {t.service === 'commercial_ev_charging' && <Link prefetch={false} href="/commercial-electric-vehicle-chargers/">Commercial EV charging <ArrowRight size={17}/></Link>}
            {t.related.map((id) => (
              <Link prefetch={false} key={id} href={url(id)}>
                {lookup(id)!.title}
                <ArrowRight size={17} />
              </Link>
            ))}
            {[
              'ev-charger-speed',
              'ev-charger-installation-cost',
              'ev-site-planner',
              'panel-upgrade-checker',
              'los-angeles-electrical-cost-report',
            ].includes(slug) && (
              <Link href="/industry-insights/ev-charger-installation-guide/" prefetch={false}>
                Four garage and driveway layouts <ArrowRight size={17} />
              </Link>
            )}
            <h2>Electrical load studies</h2>
            <Link prefetch={false} href={STUDY_URL}>
              LA monitoring services <ArrowRight size={17} />
            </Link>
            <Link prefetch={false} href={PLANNER_URL}>
              Plan 30 days of recording <ArrowRight size={17} />
            </Link>
            <Link prefetch={false} href={ENGINEER_URL}>
              Sample report and data <ArrowRight size={17} />
            </Link>
          </aside>
        </section>
      </div>
    </main>
  );
}
