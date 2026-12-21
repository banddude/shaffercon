import Link from 'next/link';
import { Fields, Split, Note, Stat, Rows, fmt, useFields } from './Fields';
import { chargingCosts, exampleDrive } from './chargingCosts';
import common from './tools.module.css';
import s from './ChargingCost.module.css';

const dollars = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' });
const usd = (n: number) => dollars.format(n);
const difference = (n: number) => Math.abs(n) < .005 ? 'the same cost' :
  usd(Math.abs(n)) + (n > 0 ? ' less' : ' more');

export default function ChargingCost() {
  const { v, field, pick, put } = useFields(exampleDrive);
  const plan = chargingCosts(v);
  const timed = v.mode === 'tou';
  function percent(key: 'homeShare' | 'offPeakShare', name: string) {
    return (
      <label className={s.slider} data-field>
        <span>{name} (%)</span>
        <b aria-hidden="true">{v[key]}%</b>
        <input type="range" min={0} max={100} step={1} value={v[key]}
          aria-valuetext={v[key] + '%'} onChange={e => put(key, e.target.value)} />
      </label>
    );
  }
  const high = plan ? Math.max(plan.mixed, plan.allPublic, plan.gas) : 0;
  function bar(label: string, value: number) {
    return (
      <div>
        <dt>{label}</dt>
        <dd>{usd(value)}
          <span className={s.track} aria-hidden="true">
            <span style={{width: high ? value / high * 100 + '%' : '0%'}} />
          </span>
        </dd>
      </div>
    );
  }
  return (
    <Split result={plan && <>
      <div className={s.target} id="monthly-cost" tabIndex={-1}>
        <Stat label="Monthly EV charging cost" value={usd(plan.mixed)}
          detail={usd(plan.home) + ' on your electric bill and ' + usd(plan.away) + ' at public chargers.'} />
      </div>
      <p>For {fmt(Number(v.miles))} miles a month, that’s {difference(plan.gas - plan.mixed)} compared with gas.</p>
      <dl className={s.chart} aria-label="Monthly cost for the same miles">
        {bar('Your charging mix', plan.mixed)}
        {bar('Public charging only', plan.allPublic)}
        {bar('Gasoline', plan.gas)}
      </dl>
      <Rows rows={[
        ['Monthly home charging', fmt(plan.homeKWh) + ' kWh'],
        ['EV per mile', fmt(plan.per100) + '¢'],
        ['Gas per mile', fmt(plan.gasPer100) + '¢'],
        ['EV per 100 miles', usd(plan.per100)],
        ['Gas per 100 miles', usd(plan.gasPer100)],
        ['Year of charging', usd(plan.mixed * 12)],
        ['Year of gasoline', usd(plan.gas * 12)],
      ]} />
      {timed && plan.homeKWh > 0 && <p>Moving all home charging to off-peak hours would mean {difference(plan.allOffPeakChange)} per month.</p>}
      <h3>When does electricity cost as much as gas?</h3>
      <p>At an average of {fmt(plan.parityRate * 100)} cents per kWh, the two vehicles cost the same to fuel per mile.</p>
      <h3>Would a home charger pay for itself?</h3>
      <p>Compared with public charging only, your mix costs {difference(plan.avoided)} each month.{' '}
        {plan.install === null ?
          'Add your installation quote to check the payback time.' :
          plan.install === 0 ? 'You entered no upfront cost to recover.' :
          plan.payback === null ? 'At these prices and this home share, the energy savings are too small to recover the installation cost.' :
          plan.payback > 240 ? 'At these prices, the installation would take over 20 years to recover from energy savings alone.' :
          'You would recover ' + usd(plan.install) + ' in about ' + plan.payback + (plan.payback === 1 ? ' month.' : ' months.')}
      </p>
      <Link href="/contact-us/?service=residential_ev_charging&tool=ev-charging-cost-calculator" prefetch={false}>Request an LA home charger quote</Link>
      <Note>Starting prices are examples. Calculations assume the same billed kWh per mile at both locations and repeat one month for a year. Actual efficiency and rates vary. Fixed fees, financing, vehicle costs and changes to other household rates are excluded.</Note>
    </>}>
      <h2>How much do you drive?</h2>
      <p>Prices are examples. Replace them with your own rates.</p>
      {plan && <div className={s.jump}><Link href="#monthly-cost" prefetch={false}>See monthly cost · {usd(plan.mixed)} ↓</Link></div>}
      <Fields>
        {field('miles','Miles per month',1,50000)}
        {field('consumption','EV kWh per 100 miles',5,200)}
      </Fields>
      <p>Use the kWh per 100 miles on the EPA label. It already includes charging losses.</p>
      <h3>Where do you charge?</h3>
      {percent('homeShare','Energy charged at home')}
      {pick('mode','Home pricing', [['flat','One rate or average'],['tou','Peak and off-peak']])}
      <Fields>
        {field('homeRate',timed ? 'Off-peak ($/kWh)' : 'Home ($/kWh)',0,5)}
        {field('publicRate','Public ($/kWh)',0,5)}
      </Fields>
      {timed && <>
        {field('peakRate','Peak ($/kWh)',0,5)}
        {percent('offPeakShare','Home charging off-peak')}
      </>}
      <Note>Enter 25 cents as 0.25. Include delivery and generation for each added kWh. For tiered or multi-period plans, use a weighted average for your charging hours.</Note>
      <h3>Compare with a gas car</h3>
      <Fields>
        {field('mpg','Miles per gallon',1,300)}
        {field('gasRate','Gas ($/gallon)',0,30)}
      </Fields>
      <label data-field>
        <span>Installed price after rebates ($, optional)</span>
        <input type="number" inputMode="decimal" min={0} max={1000000} step="0.01"
          value={v.install} placeholder="Enter a quote" onChange={e => put('install',e.target.value)} />
        <small className={common.error}>Enter a price from $0 to $1,000,000 with up to two decimal places.</small>
      </label>
      <Link href="/tools/ev-charger-installation-cost/" prefetch={false}>Estimate the installation cost</Link>
    </Split>
  );
}
