import Link from 'next/link';
import { useFields, Fields, Split, Rows, Note, Stat, Gauge, fmt } from './Fields';
import { dwelling, drop, wireOptions, gauges, fill, trades } from './math';

export function PanelReview() {
  const { v, n, pick, put } = useFields({
    type: 'One home',
    main: 'Unknown',
    condition: 'Unsure',
    space: 'Unsure',
    change: 'EV charging',
    amps: '32',
    hvac: 'Unsure',
    loads: 'Unsure',
    demand: '',
  });
  const ev = v.change === 'EV charging';
  const known = v.main !== 'Unknown';
  const eligible = v.type === 'One home' && known && n('main') >= 100;
  const missing = !known || v.demand === '';
  const above = known && !missing && n('demand') >= n('main');
  const needsInspection = v.condition === 'Visible damage or corrosion';
  const heading = needsInspection
    ? 'Inspection first'
    : above
      ? 'Review service capacity'
      : !known
        ? 'Identify your service'
        : !eligible
          ? 'Site review needed'
          : missing
            ? 'Calculate demand first'
            : 'Verify the equipment';
  return (
    <Split
      result={
        <>
          <Stat label="Your next step" value={heading} />
          {needsInspection && (
            <Note>
              Keep away from damaged equipment. Have a licensed electrician inspect it before planning new
              loads.
            </Note>
          )}
          <Rows
            rows={[
              ['Service', known ? v.main + ' A' : 'Unconfirmed'],
              ['Proposed work', v.change],
              ...(ev
                ? [['Charger at 240 V', fmt((240 * n('amps')) / 1000) + ' kW'] as [string, string]]
                : []),
              ['Breaker spaces', v.space],
            ]}
          />
          <h3>Ask for these checks</h3>
          <ul>
            <li>
              {above
                ? 'Your entered demand meets or exceeds the rating. Discuss load controls, changing the proposed load and a service upgrade.'
                : missing
                  ? 'Get a demand calculation that includes the proposed work.'
                  : 'Have the service rating and calculation confirmed before relying on the comparison.'}
            </li>
            {v.space !== 'Available' && (
              <li>
                Check breaker compatibility, panel listing and whether a subpanel would help with physical
                space.
              </li>
            )}
            {v.hvac !== 'None' && <li>Include cooling, heating and backup heat nameplates.</li>}
            {v.loads !== 'None' && (
              <li>List electric cooking, drying, water heating and other fixed loads.</li>
            )}
            {ev && (
              <li>
                Compare lower charging power and listed load management options with your daily driving
                needs.
              </li>
            )}
            {!eligible && (
              <li>
                Confirm which service and feeder supply the planned work. Ask whether actual demand records
                can be used.
              </li>
            )}
          </ul>
          <Link
            prefetch={false}
            href={eligible ? '/tools/electrical-load-calculator/' : '/electrical-load-studies/'}
          >
            {eligible ? 'Open the dwelling worksheet' : 'Explore measured load studies'} →
          </Link>
          <Note>This checklist cannot establish that a panel is safe or that an upgrade is required.</Note>
        </>
      }
    >
      <h2>Existing equipment</h2>
      <Fields>
        {pick('type', 'Property', ['One home', 'Condo or apartment', 'Commercial building'])}
        {pick('main', 'Service rating (A)', [
          'Unknown',
          '60',
          '100',
          '125',
          '150',
          '200',
          '225',
          '320',
          '400',
        ])}
        {pick('space', 'Spare breaker spaces', ['Unsure', 'Available', 'Panel full'])}
        {pick('condition', 'Visible condition', [
          'Unsure',
          'No visible issue',
          'Visible damage or corrosion',
        ])}
        {pick('hvac', 'Electric HVAC', ['Unsure', 'Cooling', 'Heating and cooling', 'None'])}
        {pick('loads', 'Large electric appliances', ['Unsure', 'One', 'Several', 'None'])}
      </Fields>
      <h2>Proposed work</h2>
      <Fields>
        {pick('change', 'New load', [
          'EV charging',
          'Electric heating',
          'Appliances',
          'Addition or ADU',
          'Panel replacement',
        ])}
        {ev && pick('amps', 'Charger current (A)', ['16', '24', '32', '40', '48', '64', '80'])}
        {known && (
          <label data-field>
            <span>Calculated total after work (A)</span>
            <input
              type="number"
              min="0.01"
              max="5000"
              step="any"
              placeholder="Optional"
              value={v.demand}
              onChange={(e) => {
                const value = e.target.value;
                put('demand', value);
              }}
            />
            <small>Use a reviewed calculation including the new load. Do not sum breaker handles.</small>
          </label>
        )}
      </Fields>
      <Note>Use records or visible labels only. Leave covers in place. If unsure, select Unknown.</Note>
    </Split>
  );
}

export function Load() {
  const { v, n, field, pick } = useFields({
    service: '100',
    ft: '1600',
    small: '2',
    laundry: '1',
    water: '0',
    range: '0',
    dry: '0',
    fixed: '3000',
    air: '4800',
    heat: '0',
    supp: '0',
    mode: 'Storage / full heat',
    ev: '32',
    other: '0',
  });
  const hp = v.mode.startsWith('Heat pump');
  const heat = hp
    ? v.mode.endsWith('interlock')
      ? Math.max(n('heat'), 0.65 * n('supp'))
      : n('heat') + 0.65 * n('supp')
    : n('heat') * (v.mode.startsWith('1–3') ? 0.65 : v.mode.startsWith('4+') ? 0.4 : 1);
  const hvac = Math.max(heat, n('air'));
  const d = dwelling(
    n('ft'),
    n('small'),
    n('laundry'),
    n('water') + n('range') + n('dry') + n('fixed') + (n('other') > 0 ? Math.max(n('other'), 7200) : 0),
    hvac,
    n('ev') * 240,
  );
  return (
    <Split
      result={
        <>
          <Stat
            label="Estimated service demand"
            value={fmt(d.amps) + ' A'}
            detail={fmt(d.total) + ' VA at 240 V'}
          />
          <Gauge percent={(d.amps / n('service')) * 100} label="Estimated demand relative to service" />
          <Rows
            rows={[
              ['General before new EV', fmt(d.general) + ' VA'],
              ['Proposed EV input', fmt(d.ev) + ' VA'],
              ['After general demand factor', fmt(d.total - hvac) + ' VA'],
              ['Larger HVAC selection', fmt(hvac) + ' VA'],
              ['Before new EV', fmt(d.before) + ' A'],
              ['Service reference', v.service + ' A'],
            ]}
          />
          <Note>
            {d.amps >= n('service')
              ? 'Demand meets or exceeds the reference. Discuss load management or a service review.'
              : 'Demand is below the selected reference. Panel suitability, branch circuits and actual service capacity still require verification.'}
          </Note>
          <h3>How this works</h3>
          <p>
            Allow 3 VA per square foot and 1,500 VA per small appliance or laundry circuit. Count each
            included EV charger at the larger of 7,200 VA and its nameplate. Apply 100% to the first 10,000
            general VA and 40% to the balance, then add the larger HVAC load.
          </p>
          <p>
            For independent space heat use 65% with fewer than four controls or 40% with four or more. For a
            heat pump add 65% of supplemental heat to compressor VA, or compare those values separately when
            interlocked.
          </p>
        </>
      }
    >
      <h2>One dwelling · 120/240 V</h2>
      <p>
        Example values are filled in. Replace all entries, including zeros. Use the 2025 California optional
        worksheet only if your reviewer accepts this method.
      </p>
      <Fields>
        {pick('service', 'Service rating (A)', ['100', '125', '150', '175', '200', '225', '300', '400'])}
        {field('ft', 'Dwelling area (ft²)', 1, 100000, 1, 'Exclude garage and open porches.')}
        {field('small', 'Small appliance circuits', 2, 100, 1)}
        {field('laundry', 'Laundry circuits', 1, 100, 1)}
      </Fields>
      <h2>Nameplate loads</h2>
      <Fields>
        {field('water', 'Water heater (VA)')}
        {field('range', 'Cooking appliances (VA)')}
        {field('dry', 'Dryer (VA)')}
        {field(
          'fixed',
          'Other fixed loads (VA)',
          0,
          1000000,
          'any',
          'Include motors, pool and built-in appliances. Exclude HVAC and EV.',
        )}
        {field('other', 'One existing EV charger (VA)')}
        {field('ev', 'New 240 V charger (A)', 0, 80, 'any', 'Enter 0 for none. No load controls assumed.')}
      </Fields>
      <h2>Heating and cooling</h2>
      {pick('mode', 'Electric heat type', [
        'Storage / full heat',
        '1–3 independently controlled units',
        '4+ independently controlled units',
        'Heat pump',
        'Heat pump with interlock',
      ])}
      <Fields>
        {field('air', 'Air conditioning (VA)')}
        {field('heat', hp ? 'Compressor (VA)' : 'Space heat (VA)')}
        {hp && field('supp', 'Supplemental heat (VA)')}
      </Fields>
      <Note>
        For complex combinations, shared services, additional chargers or managed loads, obtain a
        project-specific calculation.
      </Note>
    </Split>
  );
}

export function Voltage() {
  const { v, n, pick, field } = useFields({
    g: '6',
    metal: 'Copper',
    legs: '1',
    length: '75',
    amps: '40',
    volts: '240',
  });
  const loss = drop(v.g, v.metal, n('legs'), n('length'), n('amps'));
  const pct = (100 * loss) / n('volts');
  return (
    <Split
      result={
        <>
          <Stat
            label="Estimated voltage drop"
            value={fmt(pct) + '%'}
            detail={fmt(loss) + ' V over this run'}
          />
          <Rows
            rows={[
              ['At source', v.volts + ' V'],
              ['At load', loss >= n('volts') ? 'Outside model' : fmt(n('volts') - loss) + ' V'],
            ]}
          />
          <Note>
            Uses K × current × one-way distance × phase multiplier ÷ circular mils. K at 75°C is 12.9 for
            copper and 21.2 for aluminum. Ignores reactance, upstream losses and starting current. Check
            ampacity separately.
          </Note>
        </>
      }
    >
      <h2>Conductor run</h2>
      <Fields>
        {pick('legs', 'Phase', [
          ['1', 'Single-phase'],
          ['3', 'Balanced three-phase'],
        ])}
        {field('volts', 'Source voltage (V)', 1, 600)}
        {field('length', 'One-way length (ft)', 0.1, 10000)}
        {field('amps', 'Load current (A)', 0.01, 2000)}
        {pick('metal', 'Conductor', ['Copper', 'Aluminum'])}
        {pick('g', 'Size (AWG)', gauges)}
      </Fields>
    </Split>
  );
}
export function Wire() {
  const { v, n, pick, field } = useFields({ temp: '60', amps: '60', factor: '100' });
  const options = wireOptions(n('temp'), n('factor'));
  const fit = options.find((x) => x.limit >= n('amps'));
  return (
    <Split
      result={
        <>
          <Stat
            label="First matching table row"
            value={fit ? '#' + fit.g + ' AWG' : 'Beyond 1/0'}
            detail="90°C copper insulation"
          />
          {fit && (
            <Rows
              rows={[
                ['Terminal column', fmt(fit.terminal) + ' A'],
                ['Adjusted 90°C ampacity', fmt(fit.adjusted) + ' A'],
                ['Screening limit', fmt(fit.limit) + ' A'],
              ]}
            />
          )}
          <Note>
            For comparison only. The lower of the terminal column and adjusted 90°C value controls here. For
            #14, #12 and #10 copper the screen also caps results at 15, 20 and 30 A respectively.
          </Note>
        </>
      }
    >
      <h2>Copper ampacity comparison</h2>
      <Fields>
        {field('amps', 'Required ampacity (A)', 0.1, 1000)}
        {pick('temp', 'Lowest terminal rating (°C)', ['60', '75'])}
        {field(
          'factor',
          'Combined factor (%)',
          1,
          100,
          'any',
          '100 assumes 30°C ambient and no more than three current-carrying conductors. Enter the reviewed correction × adjustment percentage for other conditions.',
        )}
      </Fields>
      <p>
        For individual 90°C copper conductors in raceway. Excludes cables, parallel runs, dwelling service
        allowances and special equipment rules. Have a professional confirm the factors, installation and
        protection.
      </p>
      <details>
        <summary>Compare all ten sizes</summary>
        <Rows rows={options.map((o) => ['#' + o.g + ' AWG', fmt(o.limit) + ' A'])} />
      </details>
    </Split>
  );
}
export function Fill() {
  const { v, n, field, pick } = useFields({
    trade: '3/4',
    a: '6',
    b: '10',
    c: '12',
    d: '14',
    na: '2',
    nb: '1',
    nc: '0',
    nd: '0',
  });
  const x = fill(
    v.trade,
    ['a', 'b', 'c', 'd'].map((id) => [v[id], n('n' + id)]),
  );
  return (
    <Split
      result={
        <>
          <Stat
            label="Occupied area"
            value={fmt((x.area / x.inside) * 100) + '%'}
            detail={x.pass ? 'Within area limit' : 'Exceeds area limit'}
          />
          <Gauge label="Fraction of allowed fill used" percent={(x.area / x.inside / x.limit) * 100} />
          <Rows
            rows={[
              ['Total wires', x.count],
              ['Fill limit', fmt(x.limit * 100) + '%'],
              ['Area used', x.area.toFixed(4) + ' in²'],
              ['Area allowed', (x.inside * x.limit).toFixed(4) + ' in²'],
              ['First size in range', x.first ? x.first + ' in' : 'Beyond 2 in'],
            ]}
          />
          <Note>
            Compares actual area with 53% for one wire, 31% for two or 40% for three or more. No nipple
            allowance or rounding exceptions. Verify pulling space, bends and thermal limits separately.
          </Note>
        </>
      }
    >
      <h2>Electrical metallic tubing</h2>
      {pick('trade', 'EMT trade size (in)', trades)}
      <h2>THHN conductors</h2>
      <p>Enter a count for each size, including insulated ground wires. Use zero to skip a row.</p>
      <Fields>
        {['a', 'b', 'c', 'd'].map((id, i) => [
          pick(id, 'Group ' + (i + 1) + ' (AWG)', gauges),
          field('n' + id, 'Count ' + (i + 1), i ? 0 : 1, 500, 1),
        ])}
      </Fields>
    </Split>
  );
}
