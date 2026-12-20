import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowRight, ArrowUpRight, ChevronRight } from 'lucide-react';
import { BreadcrumbSchema } from '../../components/schemas/BreadcrumbSchema';
import { STUDY_URL, PLANNER_URL, ENGINEER_URL } from '../../config';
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
  return (
    <main className={'sc-light ' + s.tools}>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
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
        <section className={s.more}>
          <div>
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
              <h2>Planning a project in Los Angeles?</h2>
              <p>
                Shaffer Construction installs EV chargers, upgrades panels and performs electrical load
                studies across Greater LA.
              </p>
              <Link prefetch={false} className="sc-button" href={'/contact-us/?service=' + t.service}>
                Request a quote <ArrowRight size={17} />
              </Link>
            </div>
          </div>
          <aside>
            <h2>Related tools</h2>
            {t.related.map((id) => (
              <Link prefetch={false} key={id} href={url(id)}>
                {lookup(id)!.title}
                <ArrowRight size={17} />
              </Link>
            ))}
            {[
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
