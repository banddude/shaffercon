import { panels } from './panels';
import { useFields, Fields, Split, Note, Stat } from './Fields';
import s from './tools.module.css';

const sheet = 'https://www.ladwp.com/sites/default/files/documents/2022_ESR_Manual_Page_2_22i.pdf';
const normalize = (s: string) => s.replace(/[^a-z0-9]/gi, '').toUpperCase();
export function Finder() {
  const { v, word, pick } = useFields({
    query: '',
    make: 'All manufacturers',
    supply: 'Either',
    rating: 'All entries',
  });
  const rows = panels.filter(
    (p) =>
      (v.make === 'All manufacturers' || v.make === p.make) &&
      (v.supply === 'Either' || p.feed.includes(v.supply)) &&
      (v.rating === 'All entries' || (v.rating === '300 A devices' ? p.reduced : !p.reduced)) &&
      normalize(p.model).includes(normalize(v.query)),
  );
  return (
    <div className={s.reference}>
      <Fields>
        {word('query', 'Model number or part of it', 32, 'e.g. JA3042 or M400')}
        {pick('make', 'Manufacturer', [
          'All manufacturers',
          ...Array.from(new Set(panels.map((p) => p.make))),
        ])}
        {pick('supply', 'Feed', ['Either', ['UG', 'Underground'], ['OH', 'Overhead']])}
        {pick('rating', 'Class 320 sheet', ['All entries', '300 A devices', 'Exclude flagged 300 A'])}
      </Fields>
      <Note>
        Independent index of LADWP ESR 2-22i, retrieved December 20, 2026. Sheet dates vary from 2010 to
        2022. UG means underground and OH means overhead. Some models on this sheet have lower ratings.
        Check all suffixes, restrictions and production dates in the official PDF. Conversion kits are
        excluded.
      </Note>
      <div data-result>
        <h2 role="status">
          {rows.length} of {panels.length} models
        </h2>
        <p>
          Check current eligibility with LADWP. A match is a reference to the sheet, not a stock or approval
          guarantee. For Cooper B-Line, check the /22K restriction on sheet 2.
        </p>
        {!rows.length ? (
          <p data-block>
            No match in this edition. Try a shorter model prefix or clear a filter. A missing entry does not
            establish that a panel is prohibited.
          </p>
        ) : (
          <div className={s.listing}>
            <table className={s.table}>
              <thead>
                <tr>
                  <th>Model / manufacturer</th>
                  <th>Feed</th>
                  <th>Source</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((p) => (
                  <tr key={p.model}>
                    <td>
                      <strong>{p.model}</strong>
                      <br />
                      {p.make}
                      {p.note && <small>{p.note}</small>}
                    </td>
                    <td>{p.feed}</td>
                    <td>
                      <a
                        href={sheet + '#page=' + p.page}
                        aria-label={'LADWP sheet ' + p.page + ' for ' + p.model}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        PDF {p.page} ↗
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

const cities: Record<
  string,
  { office: string; url: string; utility: string; utilityUrl: string; advice: string }
> = {
  'Los Angeles': {
    office: 'LADBS electrical permits',
    url: 'https://dbs.lacity.gov/services/plan-review-permitting/electrical-permits',
    utility: 'LADWP service planning',
    utilityUrl: 'https://www.ladwp.com/construction-services/electric-services-faqs',
    advice:
      'Confirm the service location with LADWP. Single-family services up to 320 A have an online meter spot request path. Confirm with LADBS which permit or plan check applies.',
  },
  Glendale: {
    office: 'Glendale permit guidance',
    url: 'https://www.glendaleca.gov/government/departments/community-development/development-services/permit-guidance',
    utility: 'Glendale Water & Power',
    utilityUrl: 'https://www.glendaleca.gov/government/departments/glendale-water-and-power',
    advice:
      'For new or upgraded electrical service, contact GWP Engineering at (818) 548-3921 for approval before submitting the electrical permit application.',
  },
  Pasadena: {
    office: 'Pasadena Permit Center',
    url: 'https://www.cityofpasadena.net/planning/permit-center/',
    utility: 'Pasadena Water & Power',
    utilityUrl: 'https://pwp.cityofpasadena.net/electricusp/',
    advice:
      'Ask Building & Safety at (626) 744-7601 which plans are required. For a service change, ask PWP at (626) 744-4495 about meter location and engineering review.',
  },
  Burbank: {
    office: 'Burbank Building Division',
    url: 'https://www.burbankca.gov/web/community-development/building-permits',
    utility: 'Burbank Water and Power',
    utilityUrl: 'https://www.burbankwaterandpower.com/electric-service-planning-faq',
    advice:
      'The Building Division handles permits at (818) 238-5220. Confirm meter spot instructions and service scheduling separately with BWP.',
  },
};
export function Permit() {
  const { v, pick } = useFields({ city: 'Los Angeles', scope: 'Panel or service upgrade' });
  const city = cities[v.city];
  const ev = v.scope !== 'Panel or service upgrade',
    business = v.scope === 'Commercial or HOA charging';
  return (
    <Split
      result={
        <>
          <Stat label={v.city} value={v.scope} />
          <p>{city.advice}</p>
          <h3>Prepare before applying</h3>
          <ol>
            <li>
              Confirm the job address, building jurisdiction, service provider and owner authorization.
            </li>
            <li>
              {ev
                ? 'Gather charger specifications, proposed power, electrical load information and a route from the panel to the vehicle.'
                : 'Document the existing and requested service size, feed type, meter location and proposed loads.'}
            </li>
            {business && (
              <li>
                Prepare a site layout, parking details, one-line and load schedule for review. Check
                accessibility requirements.
              </li>
            )}
            <li>
              Confirm permit fees and plan review with the city. Coordinate any utility work and final
              inspection separately.
            </li>
          </ol>
          <div className={s.sources}>
            <a href={city.url} target="_blank" rel="noopener noreferrer">
              {city.office} ↗
            </a>
            <a href={city.utilityUrl} target="_blank" rel="noopener noreferrer">
              {city.utility} ↗
            </a>
            {v.city === 'Los Angeles' && ev && (
              <a
                href={
                  business
                    ? 'https://www.ladwp.com/sites/default/files/2024-07/EVSD%20Submittal%20Requirements%202024.pdf'
                    : 'https://www.ladwp.com/residential-services/programs-and-rebates-residential/electric-vehicles/charger-installation'
                }
                target="_blank"
                rel="noopener noreferrer"
              >
                LADWP charger {business ? 'submittal checklist' : 'installation guidance'} ↗
              </a>
            )}
          </div>
        </>
      }
    >
      <h2>Where is the work?</h2>
      {pick('city', 'City jurisdiction', Object.keys(cities))}
      {pick('scope', 'Project', [
        'Panel or service upgrade',
        'Home EV charger',
        'Commercial or HOA charging',
      ])}
      <Note>
        For properties in these four incorporated cities only. Check the city and utility links for changes
        before applying. This planning list does not file a permit.
      </Note>
    </Split>
  );
}
