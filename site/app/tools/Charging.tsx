import { Fields, Split, Note, Stat, Rows, Gauge, fmt, money, useFields } from './Fields';
import { chargePlan } from './math';
import s from './tools.module.css';

export function Budget() {
  const { field, pick, n, v } = useFields({
    length: '25',
    buried: '0',
    hardware: '0',
    patch: '0',
    panel: 'No added work assumed',
    service: '0',
    permit: '0',
    base: '950',
    rate: '45',
    dig: '90',
    margin: '20',
  });
  const hasPanel = v.panel === 'Include allowance';
  const underground = n('buried'),
    other = n('length') - underground;
  const extra = Math.max(0, other - 10) * n('rate');
  const trench = underground * n('dig');
  const circuit = n('base') + extra + trench;
  const fixed = n('permit') + n('hardware') + n('patch') + (hasPanel ? n('service') : 0);
  const spread = n('margin') / 100;
  const pending = v.panel === 'Needs inspection';
  return (
    <Split
      result={
        <>
          <Stat
            label={pending ? 'Budget before any panel work' : 'Illustrative installed budget'}
            value={money(circuit * (1 - spread) + fixed) + ' – ' + money(circuit * (1 + spread) + fixed)}
            detail={'Midpoint ' + money(circuit + fixed)}
          />
          <Rows
            rows={[
              ['Base installation', money(n('base'))],
              ['Extra accessible run', money(extra)],
              ['Underground run', money(trench)],
              ['Charger and permits', money(n('hardware') + n('permit'))],
              ['Restoration', money(n('patch'))],
              ['Panel allowance', pending ? 'Unknown' : money(hasPanel ? n('service') : 0)],
            ]}
          />
          <Note>
            One home Level 2 installation. The range varies the installation work only. Zero allowances
            exclude those costs. Confirm trench access, utility work, surface repair and local fees on site.
          </Note>
          <p>
            These editable assumptions illustrate a budget. They are not Shaffer rates, a bid or a
            prediction from our historical report.
          </p>
        </>
      }
    >
      <h2>From panel to parking space</h2>
      <Fields>
        {field('length', 'Total route (ft)', 1, 2000)}
        {field('buried', 'Underground portion (ft)', 0, Math.max(0, n('length')))}
        {field('hardware', 'Charger purchase ($)')}
        {field('permit', 'Permit allowance ($)')}
        {field('patch', 'Repair and paving ($)')}
        {pick('panel', 'Panel scope', ['No added work assumed', 'Needs inspection', 'Include allowance'])}
        {hasPanel && field('service', 'Panel work ($)', 1)}
      </Fields>
      <h2>Budget assumptions</h2>
      <p>
        Use figures from your installer when available. The base covers setup and the first 10 accessible
        feet. Underground footage replaces accessible footage and is counted once.
      </p>
      <Fields>
        {field('base', 'Base installation ($)', 1)}
        {field('rate', 'Extra accessible ($/ft)', 0, 1000)}
        {field('dig', 'Underground incl. wiring ($/ft)', 0, 5000)}
        {field('margin', 'Range either side (%)', 0, 90)}
      </Fields>
      <Note>
        Example allowances are rounded planning inputs informed by local published costs. No rebates or
        utility fees assumed. Concrete and landscaping repairs go in the separate repair field.
      </Note>
    </Split>
  );
}

export function Capacity() {
  const { field, n } = useFields({ budget: '50', kw: '7.2', ports: '12', hours: '10', target: '25' });
  const c = chargePlan(n('budget'), n('kw'), n('ports'), n('hours'));
  const margin = c.energy - n('target');
  return (
    <Split
      result={
        <>
          <Stat
            label="At full input power"
            value={fmt(c.full) + ' ports'}
            detail="Using the assigned EV power budget"
          />
          <h3>{fmt(n('ports'))} ports sharing power</h3>
          <Gauge
            label="Planned draw compared with connected power"
            percent={(c.draw * 100) / c.connected}
          />
          <Rows
            rows={[
              ['Unmanaged draw', fmt(c.connected) + ' kW'],
              ['With shared limit', fmt(c.draw) + ' kW'],
              ['Equal share per port', fmt(c.average) + ' kW'],
              ['Per session at the wall', fmt(c.energy) + ' kWh'],
            ]}
          />
          <Note>
            {margin < 0
              ? 'The session falls ' +
                fmt(-margin) +
                ' kWh short per port. Compare a longer window, fewer simultaneous vehicles or a higher approved budget.'
              : 'The modeled window covers the entered energy target at the wall.'}
          </Note>
          <p>
            Equal sharing assumes all cars are present throughout the window, equipment accepts the assigned
            power and controls enforce the limit. Minimum current, taper, losses and turnover can reduce
            delivery.
          </p>
        </>
      }
    >
      <h2>Charging scenario</h2>
      <Fields>
        {field('budget', 'Assigned EV power (kW)', 0.01, 100000)}
        {field('kw', 'Input per port (kW)', 0.01, 2000, 0.01)}
        {field('ports', 'Planned active ports', 1, 10000, 1)}
        {field('hours', 'Charging window (hours)', 0.1, 24)}
        {field('target', 'Target per car at wall (kWh)', 0.1, 5000)}
      </Fields>
      <Note>
        Use an example or a verified EV allocation. This does not find available capacity from the main
        breaker or determine permissible connected load.
      </Note>
    </Split>
  );
}

export function Board() {
  const { field, n, word, v } = useFields({
    name: 'Board discussion',
    homes: '40',
    drivers: '12',
    shared: '4',
    common: '20000',
    per: '2400',
    operate: '35',
    price: '0.25',
    kwh: '180',
    hours: '10',
    kw: '7.2',
    budget: '40',
  });
  const compare = (count: number) => {
    const sum = n('common') + n('per') * count;
    const drivers = n('drivers');
    const plan = chargePlan(n('budget'), n('kw'), count, n('hours'));
    return {
      sum,
      homes: sum / n('homes'),
      driver: sum / drivers,
      month: (n('operate') * count) / drivers + n('kwh') * n('price'),
      kw: plan.draw,
      energy: (plan.energy * count * 30) / drivers,
    };
  };
  const a = compare(n('shared')),
    b = compare(n('drivers'));
  const rows = [
    ['Upfront total', money(a.sum), money(b.sum)],
    ['Split by all units', money(a.homes), money(b.homes)],
    ['Split by drivers', money(a.driver), money(b.driver)],
    ['Monthly / driver', money(a.month), money(b.month)],
    ['Charging limit', fmt(a.kw) + ' kW', fmt(b.kw) + ' kW'],
    ['Monthly energy ceiling per driver (kWh)', fmt(a.energy), fmt(b.energy)],
  ];
  return (
    <Split
      result={
        <>
          <Stat
            label={v.name || 'Board discussion'}
            value={money(Math.abs(b.sum - a.sum))}
            detail="Upfront difference between layouts"
          />
          <table className={s.table}>
            <thead>
              <tr>
                <th>Option</th>
                <th>Shared</th>
                <th>Assigned</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row[0]}>
                  {row.map((label, i) => (
                    <td key={i}>{label}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          <Note>
            {a.energy < n('kwh') ? 'Shared layout falls below requested energy. ' : ''}
            {b.energy < n('kwh') ? 'Assigned layout falls below requested energy. ' : ''}Ceiling assumes 30
            identical days of full use. Check availability and turnover.
          </Note>
          <h3>Board decisions</h3>
          <ul>
            <li>How will shared spaces be reserved and vacated?</li>
            <li>Who pays for maintenance, networking and upgrades?</li>
            <li>Can the first phase serve more residents later?</li>
          </ul>
          <p>
            Upfront splits are alternative scenarios. Monthly figures cover power and port fees only.
            Excludes financing, demand charges, rebates and legal allocations.
          </p>
        </>
      }
    >
      <h2>Board packet</h2>
      {word('name', 'Project label')}
      <Fields>
        {field('homes', 'Units', 1, 5000, 1)}
        {field('drivers', 'Participating units', 1, Math.max(1, n('homes')), 1)}
        {field('shared', 'Shared ports', 1, Math.max(1, n('drivers')), 1)}
        {field('common', 'Common infrastructure ($)', 0, 100000000)}
        {field('per', 'Installed cost per port ($)')}
        {field('operate', 'Monthly fee per port ($)')}
        {field('price', 'Energy price ($/kWh)', 0, 100)}
        {field('kwh', 'Monthly kWh per driver', 1, 10000)}
        {field('hours', 'Hours per day', 0.1, 24)}
        {field('kw', 'Power per port (kW)', 0.01, 500, 0.01)}
        {field('budget', 'Assigned EV power (kW)', 0.01, 10000)}
      </Fields>
      <Note>
        Replace the sample numbers with your bids. Assigned parking assumes one port per participating unit.
        Both options use the same common infrastructure allowance.
      </Note>
    </Split>
  );
}

export function CostReport() {
  return (
    <article className={s.report} data-result>
      <p className={s.kicker}>Field report / December 20, 2026</p>
      <div className={s.highlights}>
        <Stat label="Median proposed total" value="$6,150" detail="Per project including associated work" />
        <Stat label="Distinct projects" value="6" detail="200A main panel scopes" />
        <Stat
          label="Included EV work"
          value="3 of 6"
          detail="An EV circuit or outlet in the same proposal"
        />
      </div>
      <h2>What a panel quote actually covers</h2>
      <p>
        The median for these six LA County projects was $6,150. Half of the proposals also included EV work.
        One project moved the service and added a garage subpanel. Another combined a service upgrade with
        rooftop air conditioning work. A quote for a like-for-like swap can cover considerably less work.
      </p>
      <h3>Compare these items before choosing a bid</h3>
      <ol>
        <li>Confirm the main breaker size and whether the service or meter location changes.</li>
        <li>Separate the main panel from subpanels, new circuits and EV equipment.</li>
        <li>Ask who covers the permit, utility coordination, grounding, stucco and paint.</li>
      </ol>
      <h3>Method and limits</h3>
      <p>
        We reviewed 2026 Shaffer Construction estimates through December 20. This small case series covers
        six distinct LA County projects with a confirmed location and an explicit 200A main replacement or
        upgrade. The proposals were dated March through October. We used one non-draft estimate per project,
        including accepted, converted, sent and declined proposals. We excluded subpanel-only work,
        different service ratings and separate optional prices.
      </p>
      <p>
        We sorted the six full proposed totals and averaged the two middle values. These are offered prices
        in nominal dollars. We did not verify final amounts paid. This is a single contractor’s sample with
        different scopes. We have too few comparable standalone EV installations to report a local median
        for those jobs.
      </p>
      <Note>
        Suggested citation • Shaffer Construction, Inc., 2026 Los Angeles electrical cost report, December
        20, 2026.
      </Note>
    </article>
  );
}
