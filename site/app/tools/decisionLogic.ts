// This screens records. It cannot calculate service capacity or determine permit acceptance.
export function studyReview(v: Record<string, string>) {
  const specific = v.point === 'branch';
  const empty = v.records === 'none' || v.records === 'energy';
  const detail = v.records === 'interval';
  const matched = v.point === 'service' || v.point === 'matched';
  const prep = v.goal === 'specified'
    ? 'Confirm the recording scope'
    : v.goal === 'trouble'
      ? 'Start with troubleshooting'
      : specific
        ? 'Check the measurement point'
        : !matched
          ? 'Identify the equipment first'
          : empty
            ? 'Ask for a load calculation'
            : v.use === 'changed'
              ? 'Check what the readings missed'
              : 'Review the records first';

  const why = v.goal === 'specified'
    ? 'Get the written request before scheduling a recorder. Ask which equipment, dates, interval length and report format the reviewer needs.'
    : v.goal === 'trouble'
      ? 'A demand report can miss a brief trip or flicker. Describe what happened and when to a licensed electrician so they can choose the right diagnostic visit.'
      : specific
        ? 'One building meter can serve several panels. Its total alone cannot tell you how much a particular feeder or panel carried.'
        : !matched
          ? 'Ask which service, feeder or panel would supply the new equipment. Then match that point to the available records.'
          : empty
            ? 'Ask whether a calculation using the existing equipment and proposed loads answers the question before paying for field monitoring.'
            : v.use === 'changed'
              ? 'An empty unit, seasonal load or recent change can make the old peak misleading. Tell the reviewer what has changed and what will run together.'
              : 'Have the designer check the records against the project requirements before scheduling field monitoring.';

  const records = ({
    none: 'What dates of actual demand or timestamped readings can the utility provide for this meter?',
    energy: 'The bill shows total energy in kWh. Can I get measured peak kW and the averaging interval or download the readings?',
    demand: 'Can you verify the actual peak, date and averaging interval behind the billed demand?',
    interval: 'An hourly average can hide a shorter peak. Can you verify the units, time zone, interval length and any gaps?',
  } as Record<string,string>)[v.records];
  const point = specific
    ? 'Can we measure at the requested panel or feeder, or is there a separate meter for it?'
    : v.point === 'matched'
      ? 'Does this recorder cover every circuit on the requested feeder for the same period?'
      : v.point === 'service'
        ? 'Does the meter cover the entire service, including separate tenants or common areas?'
        : 'Which equipment label on the one-line drawing matches the request?';
  const use = ({
    normal: 'Do the records include the busiest season and normal operating hours?',
    changed: 'Which tenants, equipment or operating hours changed during or after the period?',
    solar: 'Can we compare net grid use with solar and battery records to see what the building used?',
    unknown: 'Who can confirm which equipment was operating when the readings were taken?',
  } as Record<string,string>)[v.use];
  const goal = ({
    ev: 'Would a lower fixed charging rate or managed charging meet my driving needs within the available capacity?',
    equipment: 'Which equipment ratings and operating schedules should I send for the proposed addition?',
    specified: 'Who reviews the report, and do they need per-phase readings, source data or a signed calculation?',
    trouble: 'Could the timing of the problem call for different equipment or a shorter recording interval?',
  } as Record<string,string>)[v.goal];
  return { prep, why, questions: [point, records, use, goal], analyzer: detail && matched && v.goal !== 'trouble' };
}

export const options = [
  ['fixed', 'Fixed charging rate'],
  ['managed', 'Managed charging'],
  ['upgrade', 'Panel or service upgrade'],
] as const;

// Blank means unpriced. A confirmed zero must be explicit even for recurring fees.
// Calculate in cents so 0.29 and 0.30 are not compared as floating-point dollar amounts.
function dollars(raw: string, limit: number) {
  if (typeof raw !== 'string' || !/^([0-9]+(\.[0-9]{0,2})?|\.[0-9]{1,2})$/.test(raw.trim())) return null;
  const n = Number(raw);
  return n <= limit ? Math.round(n * 100) : null;
}

export function compareQuotes(v: Record<string, string>) {
  const rows = options.map(([key, label]) => {
    const start = dollars(v[key], 1000000);
    const fee = dollars(v[key+'Fee'], 10000);
    const total = (months:number) => start === null || fee === null ? null : start + fee * months;
    return { key, label, start, fee, year: total(12), five: total(60) };
  });
  const priced = rows.map(r => r.five).filter((n): n is number => n !== null);
  const spread = priced.length >= 2 ? Math.max(...priced) - Math.min(...priced) : null;
  return { rows, spread, count: priced.length };
}

// Only replace an allowance when both its original and revised amounts
// are known. Do not silently value exclusions or blank fields at zero.
export function rebuildComparison(v: Record<string, string>) {
  const bids = ['A','B'].map(key => {
    const base = dollars(v[key+'Base'], 10000000);
    const allowance = dollars(v[key+'Allowance'], 10000000);
    const expected = dollars(v[key+'Expected'], 10000000);
    const missing = dollars(v[key+'Missing'], 10000000);
    const problem = base !== null && allowance !== null && allowance > base;
    const delta = allowance === null || expected === null ? null : expected - allowance;
    const total = problem || base === null || delta === null || missing === null ? null : base + delta + missing;
    return {key, base, delta, missing, total, problem};
  });
  const [a,b] = bids;
  const spread = a.total === null || b.total === null ? null : Math.abs(a.total - b.total);
  const reversed = a.base !== null && b.base !== null && a.total !== null && b.total !== null &&
    (a.base - b.base) * (a.total - b.total) < 0;
  return { bids, spread, reversed };
}
