import Link from 'next/link';
import {
  ArrowRight,
  ArrowUpRight,
  Activity,
  Ruler,
  FileText,
  ClipboardList,
  Calculator,
  HousePlug,
} from 'lucide-react';
import { BreadcrumbSchema } from '../components/schemas/BreadcrumbSchema';
import { PLANNER_URL, STUDY_URL, ENGINEER_URL } from '../config';
import catalog from './catalog.json';
import { hub, url, origin, toolMeta, publisher } from './catalog';
import s from './tools.module.css';
import finder from './ToolFinder.module.css';
import ToolFinder from './ToolFinder';

const title = 'Free electrical tools for panels, load studies & EV charging';
const description =
  'Plan an EV installation, calculate residential demand, make a panel directory or analyze interval readings. Free tools with PDF downloads from a Los Angeles contractor.';
export const metadata = toolMeta(title, description, hub);
const groups = Array.from(new Set(catalog.map((t) => t.group)));
const icons = [HousePlug, Activity, ClipboardList, Calculator];
const index = {
  '@context': 'https://schema.org',
  '@type': 'CollectionPage',
  name: title,
  url: origin + hub,
  description,
  publisher,
  mainEntity: {
    '@type': 'ItemList',
    itemListElement: catalog.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.title,
      url: origin + url(t.slug),
    })),
  },
};

export default function ToolIndex() {
  return (
    <main className={'sc-light ' + s.tools}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(index) }} />
      <BreadcrumbSchema items={[{ label: 'Home', href: '/' }, { label: 'Electrical tools' }]} />
      <div className={['sc-shell',s.lead,finder.lead].join(' ')}>
        <section className={finder.intro}>
          <p className="sc-eyebrow">Shaffer Construction · Los Angeles</p>
          <h1 className="sc-display">
            Free electrical <br />
            tools
          </h1>
          <p className="sc-intro">
            Choose from {catalog.length} calculators, checklists and drawing tools. Save your results as a PDF without signing up.
          </p>
          <ToolFinder tools={catalog.map(({title,description,slug}) => ({title,description,slug}))} />
          <nav className={s.pills} aria-label="Jump to tool category">
            {groups.map((g, i) => (
              <Link prefetch={false} key={g} href={'#group-' + i}>
                {g}
              </Link>
            ))}
          </nav>
        </section>
        <Link href={url('ev-site-planner')} prefetch={false} className={s.feature + ' ' + finder.feature}>
          <span className={s.kicker}>
            <Ruler size={17} /> Featured tool
          </span>
          <svg viewBox="0 0 420 202" aria-hidden="true">
            <g stroke="currentColor" strokeWidth="1.4" fill="none">
              <path d="M21 23H398V178H21Z M21 40H140V122H21M65 40V78H21M89 122a30 30 0 0 0-30-30V122M140 60H220V23M209 94V178M253 94V178M297 94V178M341 94V178M385 94V178M209 94H385" />
              {[218, 262, 350].map((x) => (
                <g key={x} transform={'translate(' + x + ' 107)'}>
                  <rect x="0" width="26" height="57" rx="8" />
                  <path d="M3 13H23L21 23H5ZM4 44L6 38H20L22 44Z" />
                </g>
              ))}
              <path strokeDasharray="4 4" d="M10 11H410V190H10Z" />
              <path stroke="var(--primary)" strokeWidth="4" d="M140 93H179V76H319V94M231 76V94M275 76V94" />
            </g>
            {[
              [140, 93],
              [231, 94],
              [275, 94],
              [319, 94],
            ].map(([x, y]) => (
              <rect key={x} x={x - 7} y={y - 7} width="14" height="14" fill="var(--primary)" />
            ))}
            <g fontSize="10" fontWeight="800" fill="currentColor">
              <text x="88" y="96">
                PANEL
              </text>
              <text x="240" y="63">
                EV 01 – 03
              </text>
              <text x="48" y="158">
                SITE / 01
              </text>
            </g>
          </svg>
          <strong>
            EV charger site planner <ArrowUpRight />
          </strong>
          <span>Place equipment and sketch a route on your site.</span>
        </Link>
      </div>
      <div className="sc-shell">
        {groups.map((group, i) => {
          const Icon = icons[i];
          return (
            <section className={s.group} key={group} id={'group-' + i}>
              <h2>
                <Icon size={25} />
                {group}
              </h2>
              <div className={s.tiles}>
                {catalog
                  .filter((t) => t.group === group)
                  .map((t) => (
                    <Link key={t.slug} prefetch={false} href={url(t.slug)}>
                      <strong>
                        {t.title}
                        <ArrowUpRight size={19} />
                      </strong>
                      <span>{t.description}</span>
                    </Link>
                  ))}
              </div>
            </section>
          );
        })}
        <section className={finder.service}>
          <div>
            <h2>Need an electrician in Los Angeles?</h2>
            <p>Tell us where the work is and what you’re adding. Mention any plans or estimates you already have.</p>
          </div>
          <div>
            <Link href="/contact-us/" prefetch={false} className="sc-button">Request a quote <ArrowRight size={17} /></Link>
            <Link href="/games/" prefetch={false} className="sc-link">Play the electrician arcade <ArrowUpRight size={17} /></Link>
          </div>
        </section>
        <section className={s.group}>
          <h2>
            <FileText />
            Field resources
          </h2>
          <div className={s.tiles}>
            {[
              [
                '/industry-insights/ev-charger-installation-guide/',
                'Four home charging layouts and printable drawings',
              ],
              [PLANNER_URL, '30-day load study planner'],
              [ENGINEER_URL, 'Sample report and 15-minute CSV'],
              [STUDY_URL, 'Load study services in Los Angeles'],
            ].map(([path, label]) => (
              <Link key={path} href={path} prefetch={false}>
                <strong>
                  {label} <ArrowRight size={18} />
                </strong>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
