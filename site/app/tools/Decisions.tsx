import Link from 'next/link';
import { useFields, Split, Fields, Stat, Note, Rows } from './Fields';
import { studyReview, compareQuotes, options, rebuildComparison } from './decisionLogic';
import s from './tools.module.css';

export function StudyChecker() {
  const { v, pick } = useFields({ goal: 'ev', point: 'unknown', records: 'none', use: 'unknown' });
  const result = studyReview(v);
  return (
    <Split result={<>
      <Stat label="Where to start" value={result.prep} detail={result.why} />
      <h3>Four questions to send your electrician</h3>
      <ol>{result.questions.map(q => <li key={q}>{q}</li>)}</ol>
      {result.analyzer && <p><Link href="/tools/interval-data-analyzer/" prefetch={false}>Check a CSV for peaks and gaps</Link></p>}
      {v.goal === 'specified' && <p><Link href="/electrical-load-studies/30-day-planner/" prefetch={false}>Plan recording dates and locations</Link></p>}
      {v.goal === 'ev' && <p><Link href="/tools/ev-charger-speed/" prefetch={false}>Check how much charging time you need</Link></p>}
      {v.goal === 'equipment' && <p><Link href="/tools/electrical-load-letter-template/" prefetch={false}>List the new equipment and loads</Link></p>}
      <Note>This checklist cannot clear a service for more load. Ask the reviewer which records or measurements they accept.</Note>
      <Link prefetch={false} href={v.goal === 'trouble' ? '/contact-us/?service=general_electrical' : '/contact-us/?service=load-study'}>
        {v.goal === 'trouble' ? 'Ask for electrical troubleshooting' : 'Request a load study review in Los Angeles'}
      </Link>
    </>}>
      <h2>What do you already have?</h2>
      <p>No upload or account number needed. Pick the closest answer and save the questions as a PDF.</p>
      {pick('goal','Why are you checking demand?',[
        ['ev','Adding EV charging'], ['equipment','New equipment or tenant'],
        ['specified','A reviewer asked for monitoring'], ['trouble','Trips or flickering lights'],
      ])}
      {pick('point','Where do you need the answer?',[
        ['unknown','I’m not sure yet'], ['service','Whole service at the meter'],
        ['branch','One panel, building meter only'], ['matched','One feeder with its own data'],
      ])}
      {pick('records','What records can you get?',[
        ['none','No readings yet'], ['energy','Monthly energy only (kWh)'],
        ['demand','Bills with peak demand (kW)'], ['interval','Readings with dates and times'],
      ])}
      {pick('use','What affects the readings?',[
        ['unknown','I’m not sure'], ['normal','Typical operations'],
        ['changed','Vacancy or equipment changes'], ['solar','Solar or battery storage'],
      ])}
      <Note>Use existing records and drawings. Leave panels closed.</Note>
    </Split>
  );
}

const currency = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const cost = (cents: number | null) => cents === null ? 'Unpriced' : currency.format(cents / 100);

export function EVQuotes() {
  const { v, put, pick } = useFields({
    fixed:'',fixedFee:'',managed:'',managedFee:'',upgrade:'',upgradeFee:'',scope:'unknown',
  });
  const { rows, count, spread } = compareQuotes(v);
  function price(key: string, name: string, monthly: boolean) {
    const field = key + (monthly ? 'Fee' : '');
    const limit = monthly ? 10000 : 1000000;
    return (
      <label data-field>
        <span><span className="sr-only">{name} · </span>{monthly ? 'Monthly fee ($)' : 'Installed total ($)'}</span>
        <input type="number" min={0} max={limit} step="0.01" inputMode="decimal" value={v[field]}
          placeholder={monthly ? 'If none, enter 0' : 'Unpriced'} autoComplete="off"
          onChange={e => put(field, e.target.value)} />
        <small className={s.error}>Use $0 to {currency.format(limit)} with up to two decimal places.</small>
      </label>
    );
  }
  return (
    <Split result={<>
      {spread === null
        ? <Stat label="Five-year comparison" value={count ? 'One quote priced' : 'Ready for quotes'} detail="Enter the installed total and monthly fee for at least two options to see the difference." />
        : <Stat label="Five-year difference" value={cost(spread)} detail={'Highest minus lowest across ' + count + ' fully priced options. Check what each contractor includes before choosing.'} />}
      {rows.map(row => (
        <div key={row.key}>
          <h3>{row.label}</h3>
          {row.five === null ?
            <p>{row.start === null && row.fee === null ? 'No price entered.' : row.start === null ? 'Missing installed price.' : 'Missing monthly fee. Enter 0 only if confirmed.'}</p>
            : <Rows rows={[['Year 1',cost(row.year)],['Through year 5',cost(row.five)]]} />}
        </div>
      ))}
      <h3>Before you sign</h3>
      {v.scope !== 'same' && <Note>Some work may still be outside the price. Ask for the same charger location, route, permit, utility fees and surface repairs on every bid.</Note>}
      <ul>
        <li>What charging rate can I expect overnight? Ask for the calculation behind the proposed setup.</li>
        <li>For managed charging, what happens if the monitor or network goes offline? Is support included?</li>
        <li>Does the upgrade price include the charger installation? Does it change the utility service or just replace the panel?</li>
      </ul>
      <p>Each total adds 12 or 60 unchanged monthly fees to the installed price. Electricity, future repairs, financing and incentives are excluded.</p>
      <Link prefetch={false} href="/contact-us/?service=residential_ev_charging">Request an LA home charging quote</Link>
    </>}>
      <h2>Compare written offers</h2>
      <p>Leave an option blank if you don’t have a quote. Include the charger, controls and all site work in each installed total. Enter 0 for a confirmed zero fee.</p>
      {options.map(([key,name]) => (
        <fieldset key={key}>
          <legend>{name}</legend>
          <Fields>{price(key,name,false)}{price(key,name,true)}</Fields>
        </fieldset>
      ))}
      {pick('scope','Do the bids cover the same site work?', [
        ['unknown','Still checking'], ['same','Yes, confirmed in writing'], ['different','No, some work is excluded'],
      ])}
      <Link href="/tools/electrical-bid-checklist/?project=ev" prefetch={false}>Check for missing items in an EV bid</Link>
    </Split>
  );
}

export function RebuildQuotes() {
  const { v, put } = useFields({});
  const { bids, spread, reversed } = rebuildComparison(v);
  const parts = [
    ['Base','Written bid'],
    ['Allowance','Allowances in bid'],
    ['Expected','Revised allowance items'],
    ['Missing','Other excluded work'],
  ];
  return (
    <Split result={<>
      <Stat label="Adjusted price difference" value={spread === null ? 'Waiting for prices' : cost(spread)}
        detail={reversed ? 'The lower written bid has the higher adjusted cost. Check the allowances and exclusions with both contractors.' :
          spread === null ? 'Fill in both bids before comparing. A blank amount stays unpriced.' : 'These totals cover the items you entered. Compare the same work in both columns.'} />
      {bids.map(bid => (
        <div key={bid.key}>
          <h3>Bid {bid.key}</h3>
          {bid.problem ? <p role="alert" data-block="">The allowances included in bid {bid.key} exceed its written amount. Check those entries.</p> :
            <Rows rows={[
              ['Written amount',cost(bid.base)],
              ['Change in allowances',cost(bid.delta)],
              ['Other excluded work',cost(bid.missing)],
              ['Adjusted total',cost(bid.total)],
            ]}/>}
        </div>
      ))}
      <h3>What to verify in writing</h3>
      <ul>
        <li>Do both bids use the same drawing revision and the same house, garage and accessory dwelling scope?</li>
        <li>Who covers temporary power, the permanent service, trenching and surface repair?</li>
        <li>Which fixtures and controls are allowances? How are labor, markup and tax handled when selections change?</li>
        <li>Which items restore what was there and which are optional upgrades?</li>
      </ul>
      <p>Adjusted total = written bid − included allowances + revised cost of those items + other excluded work. An allowance change can increase or decrease the total.</p>
      <Link href="/tools/electrical-bid-checklist/?project=rebuild" prefetch={false}>Make a list of questions for each bidder</Link>
    </>}>
      <h2>Put both rebuild bids on the same basis</h2>
      <p>Use the electrical portion of each bid. For allowance items, enter the full expected cost of those same items, including any agreed fees. An allowance is money already in the bid for something you still have to choose.</p>
      <p>For other excluded work, add separate quotes for missing items once. Enter 0 for confirmed none. Leave unknowns blank. All amounts are in dollars.</p>
      {bids.map(({key}) => (
        <fieldset key={key}>
          <legend>Bid {key}</legend>
          <Fields>{parts.map(([id,name]) => (
            <label data-field key={id}>
              <span><span className="sr-only">Bid {key} · </span>{name}</span>
              <input type="number" inputMode="decimal" min={0} max={10000000} step="0.01"
                value={v[key+id] || ''} onChange={e => put(key+id,e.target.value)} placeholder="Unpriced" />
              <small className={s.error}>Use $0 to $10,000,000 with up to two decimal places.</small>
            </label>
          ))}</Fields>
        </fieldset>
      ))}
      <Note>For an unknown allowance, get the missing price before making a decision. Ask each contractor how changes are charged.</Note>
    </Split>
  );
}
