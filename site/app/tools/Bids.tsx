import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { Fields, Note, Rows, Split, Stat, useFields, fmt } from './Fields';

const projects = {
  rewire: {
    label: 'House rewiring', service: 'rewiring',
    tasks: [
      ['Rooms and outbuildings','Which rooms, attic circuits, exterior outlets and detached structures are covered?'],
      ['Wiring that stays','Which circuits will remain in use and how will they be documented?'],
      ['Access and occupancy','Where will openings be made and what power will be available each evening?'],
      ['Panel and new circuits','Are the service, panel and new appliance circuits priced separately?'],
      ['Finish repairs','Who patches openings, matches plaster or texture and repaints the room?'],
      ['Completion','Who handles permits, inspection corrections and the updated circuit directory?'],
    ],
  },
  ev: {
    label: 'Home EV charger', service: 'residential_ev_charging',
    tasks: [
      ['Equipment','Who buys the charger and any necessary energy management equipment?'],
      ['Capacity','What charging rate is proposed, and what review supports it?'],
      ['Route','What distance and wiring route are included? How are extra feet priced?'],
      ['Trenching','Who handles locating, excavation, backfill and spoils?'],
      ['Restoration','Who replaces paving, landscaping, stucco or drywall?'],
      ['Handoff','Who handles the permit, inspection and charger setup?'],
    ],
  },
  shared: {
    label: 'Condo or shared garage', service: 'commercial_ev_charging',
    tasks: [
      ['Permission','Who prepares the garage plan for the association or property manager?'],
      ['Metering','Which meter supplies the charger and who pays for energy?'],
      ['Shared infrastructure','Who pays for common equipment versus the run to the stall?'],
      ['Routing','Does the quote cover long runs, penetrations and required firestopping?'],
      ['Controls','Who provides communications, power sharing and any ongoing billing plan?'],
      ['Future stalls','What can be reused for the next car and what will need to change?'],
      ['Closeout','Who coordinates permits, inspections, testing and access credentials?'],
    ],
  },
  rebuild: {
    label: 'Fire rebuild or reconstruction', service: 'general_construction',
    tasks: [
      ['Plan basis','Which dated plans, utility instructions and revisions were priced?'],
      ['Temporary power','Who supplies, maintains and removes temporary equipment?'],
      ['Permanent service','Who handles the meter location, service equipment and utility application?'],
      ['Underground work','Who covers trenching, conduit, backfill and surface repair?'],
      ['Equipment and finishes','Which fixtures, appliance connections and exterior circuits are included?'],
      ['Future loads','Which EV, battery and additional dwelling provisions are priced now?'],
      ['Allowances','Which costs are allowances, what do they cover and how will credits or overages be handled?'],
      ['Changes to the original home','Can the bidder separate replacement work from additions and price each option?'],
      ['Plan notes','If the plans show solar, batteries or fire protection equipment, which connections are included and which are by others?'],
      ['Documentation','Who handles inspection coordination, revised drawings and closeout?'],
    ],
  },
  bid: {
    label: 'Commercial bid', service: 'precon',
    tasks: [
      ['Bid documents','Which sheets, specifications and addenda apply?'],
      ['Supply','Which fixtures, controls and equipment are by others?'],
      ['Connections','Who covers feeders, disconnects, control wiring and final terminations?'],
      ['Work windows','Are shutdowns, after-hours work and temporary feeds included?'],
      ['Other trades','Who handles access, core drilling, firestopping and patching?'],
      ['Closeout','Are testing, commissioning, training and record drawings included?'],
    ],
  },
};
const states = ['Unclear', 'Included', 'Allowance', 'Excluded', 'By others', 'Does not apply'];
export function BidChecklist() {
  const {pick,v,put} = useFields({kind:'rewire',...Object.fromEntries(Object.entries(projects).flatMap(([k,p])=>p.tasks.map((_,i)=>[k+'-'+i,states[0]])))});
  const applied = useRef(false);
  useEffect(()=>{
    if (applied.current) return;
    applied.current = true;
    const project = new URLSearchParams(window.location.search).get('project');
    if(project && Object.hasOwn(projects,project)) put('kind',project);
  },[put]);
  const project = projects[v.kind as keyof typeof projects];
  const key = (i:number) => v.kind + '-' + i;
  const status = (i:number) => v[key(i)] || states[0];
  const open = project.tasks.flatMap(([,question],i)=>{
    const value = status(i);
    if (value === 'Included' || value === 'Does not apply') return [];
    const tail = value === 'Allowance' ? ' Confirm the amount and overage terms.' :
      value === 'Excluded' || value === 'By others' ? ' Name the responsible party and get a separate price.' : '';
    return [question + tail];
  });
  return <Split result={<>
    <Stat label={project.label} value={open.length + (open.length === 1 ? ' question' : ' questions')} detail="Items to confirm in writing" />
    {open.length ? <ol className="list-decimal pl-5 space-y-3">{open.map(q=><li key={q}>{q}</li>)}</ol> :
      <Note>Check the written proposal against your selections before comparing the price.</Note>}
    {v.kind==='rebuild' && <p><Link href="/tools/compare-electrical-rebuild-bids/" prefetch={false}>Compare two rebuild bids and allowances</Link></p>}
    {v.kind==='ev' && <p><Link href="/tools/compare-ev-charger-quotes/" prefetch={false}>Compare EV prices over five years</Link></p>}
    <Note>This is a planning checklist. It does not certify that a bid covers every requirement.</Note>
    <Link className="sc-link" prefetch={false} href={'/contact-us/?service='+project.service}>Request pricing for this project</Link>
  </>}>
    {pick('kind','Project type',Object.entries(projects).map(([k,p])=>[k,p.label] as [string,string]))}
    <p>Use one copy per bid. Mark only what the written proposal covers. Switching project types keeps your selections here until reset or reload.</p>
    {project.tasks.map(([label],i)=>pick(key(i),label,states))}
  </Split>;
}

const currency = new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'});
const cash = (cents:number) => currency.format(cents/100);
const defaults = Object.fromEntries(Array.from({length:12},(_,i)=>Object.entries({
  item:'',unit:'each',base:'0',next:'0',rate:'0',
}).map(([k,x])=>[k+i,x])).flat());
export function TakeoffChanges() {
  const {field,word,pick,v,n,put} = useFields({...defaults,from:'',to:''});
  const [count,setCount] = useState(1);
  const items = Array.from({length:count},(_,i)=>{
    const delta = n('next'+i)-n('base'+i);
    const cents = delta * Math.round(n('rate'+i)*100);
    const name = v['item'+i].trim() || 'Item';
    return {label:(i+1)+'. '+name, delta, cents, unit:v['unit'+i]};
  });
  const increases = items.reduce((a,b)=>a+Math.max(0,b.cents),0);
  const credits = items.reduce((a,b)=>a+Math.min(0,b.cents),0);
  const unpriced = items.filter(row=>row.delta && !row.cents).length;
  function remove() {
    const i=count-1;
    if ((v['item'+i] || n('base'+i) || n('next'+i) || n('rate'+i)) && !window.confirm('Remove the last line and its quantities?')) return;
    for (const key of ['item','unit','base','next','rate']) put(key+i,defaults[key+i]);
    setCount(i);
  }
  return <Split result={<>
    <Stat label={unpriced ? 'Net change on priced lines only' : 'Net change at your rates'} value={cash(increases+credits)}
      detail="Revised quantity minus original quantity, multiplied by the rate on each line." />
    {unpriced > 0 && <Note>{unpriced} changed {unpriced===1?'line has':'lines have'} a zero rate. No value is included for those changes.</Note>}
    <Rows rows={[['Added value',cash(increases)],['Deductions',cash(credits)]]}/>
    <h3>Changes by item</h3>
    <Rows rows={items.map(a=>[a.label,(a.delta>0?'+':'')+fmt(a.delta)+' '+a.unit+' · '+cash(a.cents)])}/>
    <Note>Use separate lines for removals and additions if credit rates differ. Quantities stay in their own units. Only amounts built into your rates are included.</Note>
  </>}>
    <Fields>{word('from','Original set',30,'Bid set')}{word('to','Revised set',30,'Addendum 1')}</Fields>
    <p>Enter whole counts or whole feet. Leave prices at zero for a quantity-only check.</p>
    {items.map((a,i)=><fieldset key={i}>
      <legend>Line {i+1}</legend>
      {word('item'+i,'Item and sheet',46,'Type A fixtures, E2.1')}
      <Fields>
        {pick('unit'+i,'Unit',['each','ft','set'])}
        {field('rate'+i,'Price per unit ($)',0,1000000,0.01)}
        {field('base'+i,'Original quantity',0,1000000,1)}
        {field('next'+i,'Revised quantity',0,1000000,1)}
      </Fields>
    </fieldset>)}
    <button type="button" disabled={count>=12} onClick={()=>setCount(count+1)}>Add line</button>{' '}
    {count>1 && <button type="button" onClick={remove}>Remove last line</button>}
  </Split>;
}
