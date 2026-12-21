import Link from 'next/link';
import { Choices } from './Trade';

export function BidServices() {
  return <section className="sc-shell sc-section" id="bid-services">
    <p className="sc-eyebrow">Bids and reconstruction</p>
    <h2 className="sc-heading">Which part of the bid do you need?</h2>
    <Choices items={[
      ['Electrical takeoffs','Get counts and measured lengths by sheet or system, with assumptions and revisions called out.','/precon/electrical-takeoffs/'],
      ['Electrical estimating','Turn quantities into a budget or bid with labor, materials, supplier pricing and alternates.','/precon/electrical-estimating/'],
      ['CAD drafting','Prepare shop drawings, coordinated layouts and record drawings from approved plans and redlines.','/precon/electrical-drafting/'],
    ]}/>
    <div className="sc-actions">
      <Link className="sc-link" href="/tools/takeoff-change-calculator/" prefetch={false}>Compare drawing revisions →</Link>
      <Link className="sc-link" href="/tools/electrical-bid-checklist/?project=bid" prefetch={false}>Check a commercial bid →</Link>
    </div>
  </section>;
}
export function EVScope({home}:{home:boolean}) {
  return <section className="sc-shell sc-section" id="charging-plan">
    <p className="sc-eyebrow">{home?'Home charging':'Multifamily and fleet charging'}</p>
    <h2 className="sc-heading">{home?'Can I charge at home with a 100 amp panel?':'Who pays for power in a shared garage?'}</h2>
    <p className="sc-intro max-w-3xl">{home?
      'Possibly. Your daily driving, hours parked, existing loads and charger settings all matter. Ask for a capacity review before assuming you need a larger service.':
      'First identify which meter feeds the charger. In a condo garage, compare a route from the resident’s panel with a shared system on the building meter. Decide how the association will allocate energy costs, maintenance and network fees.'}</p>
    <Choices items={home?[
      ['Start with daily miles','For example, 30 miles at 3 miles per kWh uses 10 kWh of battery energy. Over ten hours parked, that averages 1 kW before losses. Compare that with a short overnight window after a long drive.','/tools/ev-charger-speed/'],
      ['Check the panel','Ask an electrician to compare a lower charging setting, compatible load management and a service upgrade against the capacity review. A free breaker space alone cannot settle this.','/electrical-services/panel-upgrades/'],
      ['Walk the route','Mark where the cable needs to reach on the car. For a detached garage, compare surface routing and trenching. Ask who restores paving, stucco or landscaping and who handles the permit.','/tools/ev-site-planner/'],
    ]:[
      ['Assign the costs','Map the assigned spaces and shared areas. Separate building infrastructure from individual stall work and decide who owns each part when a resident moves.','/tools/hoa-ev-charging/'],
      ['Test a busy night','List arrival times, energy needed and departure deadlines. Compare simultaneous charging with a shared power limit. For fleets, check the first vehicle due back on the road.','/tools/ev-charger-capacity/'],
      ['Plan the second phase','Price installed ports separately from spare raceway and future capacity. Check whether a future expansion would reopen pavement or require a change to distribution equipment.','/tools/ev-site-planner/'],
    ]}/>
    <div className="sc-actions">
      {home && <Link className="sc-link" prefetch={false} href="/tools/ev-charging-cost-calculator/">Compare home charging, public charging and gas →</Link>}
      <Link className="sc-link" prefetch={false} href={'/tools/electrical-bid-checklist/?project='+(home?'ev':'shared')}>Check an installation quote →</Link>
      {home ? <Link className="sc-link" prefetch={false} href="/tools/compare-ev-charger-quotes/">Compare managed charging with a panel upgrade →</Link> :
        <Link className="sc-link" prefetch={false} href="/tools/load-study-checker/">Check whether you need a load study →</Link>}
      {home?<a className="sc-link" href="https://www.ladwp.com/residential-services/programs-and-rebates-residential/electric-vehicles/charger-installation">LADWP charger guidance ↗</a>:
        <Link className="sc-link" prefetch={false} href="/electrical-load-studies/case-studies/">How to read a peak demand measurement →</Link>}
    </div>
  </section>;
}
