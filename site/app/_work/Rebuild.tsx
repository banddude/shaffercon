import Link from 'next/link';
import { Choices } from './Trade';
import { ServiceSchema } from '@/app/components/schemas/ServiceSchema';

const areas = {
  altadena:{
    name:'Altadena', fire:'Eaton Fire',
    title:'Altadena Electrician & Eaton Fire Rebuilds | Shaffer',
    description:'Plan electrical work for an Altadena rebuild after the Eaton Fire. Get help with temporary power, SCE service, panel planning, takeoffs and reconstruction bids.',
    intro:'We help Altadena homeowners and builders price temporary power, permanent service and wiring after the Eaton Fire. We also handle panel work, repairs and EV charging.',
    items:[
      ['Confirm the rebuild plans','Use LA County’s One-Stop Permit Center to check the permit path for your parcel. Bring the current site plan and note changes to the footprint, detached garage or accessory dwelling.'],
      ['Ask SCE about the service route','Confirm overhead or underground service for your specific address before pricing trenching or setting the meter location. Show the utility route, other planned utilities and work on private property separately.'],
      ['Separate temporary and permanent work','If the builder needs construction power, allow for installation and removal. Price permanent service, feeders to other structures, house wiring, inspection coordination and restoration as separate items.'],
    ],
    resources:[
      ['LA County permit centers','https://recovery.lacounty.gov/rebuilding/one-stop-permit-centers/'],
      ['County rebuild permits','https://recovery.lacounty.gov/rebuilding/apply-for-permits/'],
      ['SCE electric rebuild guide','https://www.sce.com/customer-service-center/electric-rebuild-progress'],
    ],
  },
  'pacific-palisades':{
    name:'Pacific Palisades', fire:'Palisades Fire',
    title:'Pacific Palisades Electrician & Fire Rebuilds | Shaffer',
    description:'Electrical reconstruction in Pacific Palisades after the Palisades Fire. Plan LADWP temporary power, meter location, permanent service, wiring and a rebuild bid.',
    intro:'We help owners and contractors plan power after the Palisades Fire, from a temporary construction service to permanent wiring. We also quote EV chargers, repairs and panels.',
    items:[
      ['Start with City plans','Check the City of Los Angeles rebuild resources for your address and current review stage. Match the site plan to the latest architectural set before ordering a takeoff.'],
      ['Plan construction power','Identify where the crew needs power and when. Check temporary service options with LADWP and price access, equipment, inspection coordination and removal in the construction budget.'],
      ['Confirm the permanent meter spot','Compare LADWP’s meter location with retaining walls, driveways and the future garage. Clarify who provides the service route, excavation, restoration and future EV or battery provisions before finishes go in.'],
    ],
    resources:[
      ['City of LA rebuild resources','https://recovery.lacity.gov/rebuilding'],
      ['LADWP power rebuilding guide','https://www.ladwp.com/community/restoration-and-rebuilding-efforts/power-rebuilding'],
    ],
  },
};
export function rebuildFor(slug:string) {
  if (slug==='altadena' || slug==='pacific-palisades') return areas[slug];
}

export default function Rebuild({slug}:{slug:string}) {
  const area = rebuildFor(slug);
  if(!area) return null;
  return <section className="sc-shell py-10" id="rebuild">
    <ServiceSchema serviceName={area.fire+' electrical reconstruction in '+area.name} description={area.description} areaServed={area.name} url={'https://shaffercon.com/service-areas/'+slug+'/'}/>
    <p className="sc-eyebrow">{area.fire} recovery</p>
    <h2 className="sc-heading">Planning electrical reconstruction in {area.name}</h2>
    <p className="sc-intro max-w-3xl">For an early budget, share your plan stage and any instructions from the utility. For a full bid, identify the latest drawings and list upgrades separately from replacement work.</p>
    <Choices items={area.items}/>
    <div className="mt-8 border-y py-5" style={{borderColor:'var(--sc-border)'}}>
      <h3 className="font-bold">Official rebuilding resources</h3>
      <div className="flex flex-wrap gap-x-7 gap-y-3 mt-2">
        {area.resources.map(([title,url])=><a className="sc-link" key={url} href={url}>{title} ↗</a>)}
      </div>
    </div>
    <h3 className="mt-7 text-xl font-bold">Comparing reconstruction estimates?</h3>
    <p className="mt-2 max-w-3xl">Use the same dated plans for each bid. We can prepare an <Link className="underline" href="/precon/electrical-estimating/" prefetch={false}>electrical estimate</Link>, a <Link className="underline" href="/precon/electrical-takeoffs/" prefetch={false}>quantity takeoff</Link> or <Link className="underline" href="/precon/electrical-drafting/" prefetch={false}>shop drawings</Link>. Confirm the permit path and service requirements with the agencies for your parcel.</p>
    <div className="sc-actions">
      <Link prefetch={false} className="sc-button" href={'/contact-us/?service=general_construction&scope='+slug}>Request a rebuild estimate</Link>
      <Link prefetch={false} className="sc-link" href="/tools/compare-electrical-rebuild-bids/">Compare prices and allowances →</Link>
      <Link prefetch={false} className="sc-link" href="/tools/electrical-bid-checklist/?project=rebuild">Rebuild bid checklist →</Link>
    </div>
  </section>;
}
