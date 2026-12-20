import Link from 'next/link';
import { ArrowRight, Download } from 'lucide-react';
import plans from '../../tools/layouts.json';
import s from './layout-guide.module.css';

const file = (key: string) => '/resources/ev-layouts/' + key + '.png';
const origin = 'https://shaffercon.com';
const page = origin + '/industry-insights/ev-charger-installation-guide/';
const schema = {
  '@context': 'https://schema.org',
  '@graph': [
    ...plans.map((p) => ({
      '@type': 'ImageObject',
      '@id': page + '#image-' + p.key,
      name: p.caption,
      contentUrl: origin + file(p.key),
      caption: p.alt,
      width: 1500,
      height: 1000,
      creditText: 'Shaffer Construction, Inc.',
      creator: { '@type': 'Organization', name: 'Shaffer Construction, Inc.' },
      isPartOf: { '@id': page },
    })),
    {
      '@type': 'DigitalDocument',
      name: 'Home EV charger layouts',
      url: origin + '/resources/ev-charger-layouts.pdf',
      encodingFormat: 'application/pdf',
      isAccessibleForFree: true,
      description: 'Four parking sketches and questions to ask before choosing a charger location.',
    },
  ],
};

export function LayoutGuide() {
  return (
    <section className={s.plans} aria-label="Home charging layout gallery">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }} />
      <p className={s.intro}>
        Where should you put a home EV charger? Park as you normally do and find the car’s charging port.
        Look for a spot where the cord can reach without crossing the path to the house. Then compare the
        electrical route back to the panel.
      </p>
      <nav className={s.tiles} aria-label="Choose a parking layout">
        {plans.map((p, i) => (
          <Link key={p.key} href={'#' + p.key} prefetch={false}>
            <img width={1500} height={1000} src={file(p.key)} alt="" />
            <span>
              <b>0{i + 1}</b>
              {p.title}
            </span>
          </Link>
        ))}
      </nav>
      <a className="sc-button" href="/resources/ev-charger-layouts.pdf" download>
        <Download size={17} aria-hidden />
        Download all four layouts (PDF)
      </a>
      <p className={s.legend}>
        P marks the panel and C marks the charger. The blue line is a possible wiring route. Dots trace the
        cord to the car’s inlet. These sketches illustrate placement only. Verify distances and clearances
        on site.
      </p>
      {plans.map((p, i) => (
        <section key={p.key} id={p.key} className={s.example}>
          <div className={s.badge}>
            0{i + 1} / {p.title}
          </div>
          <h2>{p.caption}</h2>
          <figure>
            <img width={1500} height={1000} src={file(p.key)} alt={p.alt} loading="lazy" />
            <figcaption>
              <Link prefetch={false} href={'/tools/ev-site-planner/?layout=' + p.key}>
                Edit this layout <ArrowRight size={16} aria-hidden />
              </Link>
              <a href={file(p.key)} download>
                Download PNG <Download size={16} aria-hidden />
              </a>
            </figcaption>
          </figure>
          <p>{p.context}</p>
          <p className={s.ask}>
            <strong>Ask your installer</strong> {p.ask}
          </p>
          {i === 1 && (
            <Link className="sc-link" href="/tools/ev-charger-capacity/" prefetch={false}>
              Compare shared and full-power charging <ArrowRight size={17} aria-hidden />
            </Link>
          )}
          {i === 3 && (
            <Link className="sc-link" href="/tools/ev-charger-installation-cost/" prefetch={false}>
              Compare route and trench costs <ArrowRight size={17} aria-hidden />
            </Link>
          )}
        </section>
      ))}
    </section>
  );
}
