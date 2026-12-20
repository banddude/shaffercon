export type Reading = { label: string; ms: number; kw: number };
export type Profile = {
  rows: number;
  minutes: number;
  first: string;
  last: string;
  peak: Reading;
  mean: number;
  energy: number;
  lowest: number;
  gaps: number;
  hourly: (number | null)[];
  simulated: boolean;
  offset: boolean;
  wholeDays: boolean;
  quarters?: { rows: Reading[]; peak?: Reading; excluded: number };
};
const fail = (msg: string): never => {
  throw Error(msg);
};

// Deliberately narrow CSV format. Reject malformed rows and mixed channels
// instead of silently treating them as zero demand or summing separate meters.
function cells(line: string) {
  const fields: string[] = [];
  let buf = '',
    quoted = false;
  for (let i = 0; i < line.length; i++) {
    const c = line[i];
    if (c === '"') {
      if (quoted && line[i + 1] === '"') {
        buf += '"';
        i++;
      } else quoted = !quoted;
    } else if (c === ',' && !quoted) {
      fields.push(buf.trim());
      buf = '';
    } else buf += c;
  }
  if (quoted) fail('Unclosed CSV quote. Use a single row per reading.');
  return [...fields, buf.trim()];
}
function instant(value: string, index: number) {
  const parts = /^(\d{4})-(\d\d)-(\d\d)[ T](\d\d):(\d\d)(?::00)?(Z|[+-]\d\d:\d\d)?$/.exec(value);
  if (!parts) return fail('Row ' + index + ' needs an ISO start time, such as 2026-06-01T09:15-07:00.');
  const [, y, m, d, h, min, zone] = parts;
  const date = y + '-' + m + '-' + d;
  const t = Date.parse(date + 'T' + h + ':' + min + ':00' + (zone || 'Z'));
  if (!Number.isFinite(t) || +h > 23 || new Date(date + 'T00:00Z').toISOString().slice(0, 10) !== date)
    fail('Invalid date or time on row ' + index + '.');
  return { ms: t, hour: +h, offset: !!zone, zone: !zone || zone === 'Z' ? '+00:00' : zone };
}
// A PEL Summary CSV can include a title and units row. Match only the
// five-minute net active power total. PT+, PT-, phase watts and VA differ.
function pelHeading(lines: string[]) {
  const index = /^"?Summary"?(?:,|$)/i.test(lines[0]) ? 1 : 0;
  const header = cells(lines[index] || '');
  const pt = header.findIndex((h) => /^PT\s*\(W\)\s*\(5 min\)$/i.test(h));
  return { index, header, pt };
}

export function isPel(csv: string) {
  const { header } = pelHeading(csv.trim().split(/\r?\n/, 2));
  return (
    header.some((h) => /^date$/i.test(h)) &&
    header.some((h) => /^time$/i.test(h)) &&
    header.some((h) => /^PT[+-]?\s*\(/i.test(h))
  );
}

export function pelToIntervals(csv: string, stamp: string) {
  if (stamp !== 'start' && stamp !== 'end')
    fail('Confirm whether timestamps mark the start or end of each five-minute interval.');
  const lines = csv.trim().split(/\r?\n/);
  const { index, header, pt } = pelHeading(lines);
  const date = header.findIndex((h) => /^date$/i.test(h));
  const time = header.findIndex((h) => /^time$/i.test(h));
  const type = header.findIndex((h) => /^data_type$/i.test(h));
  if (
    date < 0 ||
    time < 0 ||
    pt < 0 ||
    header.filter((h) => /^PT\s*\(W\)\s*\(5 min\)$/i.test(h)).length !== 1 ||
    header.filter((h) => /^(date|time)$/i.test(h)).length !== 2 ||
    header.some((h) => /^(meter|point|channel|session|serial)(?:$|[ _])/i.test(h))
  )
    fail(
      'Use one PEL Summary with Date, Time and a single PT (W) (5 min) column. Check the units and interval.',
    );
  if (lines.length > 110004) fail('Use at most 110,000 readings.');
  const out = ['timestamp,demand_kw,interval_minutes,data_type'];
  let prev = -Infinity;
  for (let i = index + 1; i < lines.length; i++) {
    const row = cells(lines[i]);
    if (i === index + 1 && !row[date] && !row[time] && row[pt] === 'W') continue;
    if (row.length !== header.length) fail('Check the PEL column count on row ' + (i + 1) + '.');
    const d = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(row[date]);
    const t = /^(\d{1,2}):(\d{2})(?::00)?\s*(AM|PM)?$/i.exec(row[time]);
    if (!d || !t || Number(d[3]) < 1900 || +t[2] % 5 || (t[3] && (+t[1] < 1 || +t[1] > 12)) || +t[1] > 23)
      return fail('Expected M/D/YYYY and five-minute clock times on row ' + (i + 1) + '.');
    const hour = t[3] ? (+t[1] % 12) + (t[3].toUpperCase() === 'PM' ? 12 : 0) : +t[1];
    const label =
      d[3] +
      '-' +
      d[1].padStart(2, '0') +
      '-' +
      d[2].padStart(2, '0') +
      'T' +
      String(hour).padStart(2, '0') +
      ':' +
      t[2];
    const { ms } = instant(label, i + 1);
    if (ms <= prev)
      fail(
        'PEL clock times repeat or run backwards. Check for daylight saving changes or a second session. Use an ISO file with UTC offsets if needed.',
      );
    prev = ms;
    const start = new Date(ms - (stamp === 'end' ? 300000 : 0)).toISOString().slice(0, 16);
    const watts = row[pt];
    if (!/^[+-]?(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d+)?$/.test(watts))
      fail('Missing or invalid total watts on row ' + (i + 1) + '. Check the logger export for a gap. Leave missing intervals out of the working copy and preserve their time gap. Never fill an unknown reading with zero.');
    const kw = Number(watts.replaceAll(',', '')) / 1000;
    const kind = type >= 0 && /simulat/i.test(row[type]) ? 'SIMULATED' : 'LOGGER';
    out.push([start, kw, 5, kind].join(','));
  }
  return out.join('\n');
}

// Only contiguous readings within a clock quarter belong together. A gap
// never produces an invented zero, and partial edges stay in the raw summary.
function quarters(data: Reading[]) {
  const rows: Reading[] = [];
  let peak: Reading | undefined;
  for (let i = 0; i + 2 < data.length; i++) {
    const a = data[i],
      b = data[i + 1],
      c = data[i + 2];
    if (+a.label.slice(14, 16) % 15 || b.ms - a.ms !== 300000 || c.ms - b.ms !== 300000) continue;
    const row = { ...a, kw: (a.kw + b.kw + c.kw) / 3 };
    rows.push(row);
    if (!peak || row.kw > peak.kw) peak = row;
    i += 2;
  }
  return { rows, peak, excluded: data.length - 3 * rows.length };
}

export function quarterCsv(profile: Profile) {
  if (!profile.quarters?.rows.length) return fail('No complete quarter hours.');
  const mode = profile.simulated ? 'SIMULATED' : 'DERIVED';
  const lines = profile.quarters.rows.map((r) => [r.label, r.kw.toFixed(6), 15, mode].join(','));
  return ['timestamp,demand_kw,interval_minutes,data_type', ...lines].join('\r\n') + '\r\n';
}

export function analyze(csv: string, defaultMinutes: number): Profile {
  const lines = csv.trim().split(/\r?\n/);
  if (lines.length < 3 || lines.length > 110001) fail('Use a header and between 2 and 110,000 readings.');
  const head = cells(lines[0]).map((x) => x.toLowerCase().trim().replace(/[ -]+/g, '_'));
  const column = (options: string[]) => {
    const matches = head.map((h, i) => (options.includes(h) ? i : -1)).filter((i) => i >= 0);
    if (matches.length > 1)
      fail('Ambiguous columns. Use one timestamp, one measurement and at most one interval length.');
    return matches[0] ?? -1;
  };
  const time = column([
    'interval_start_local',
    'timestamp',
    'interval_start',
    'start',
    'datetime',
    'date_time',
  ]);
  const kwCol = column(['demand_kw', 'kw', 'power_kw', 'average_kw']);
  const energyCol = column(['kwh', 'energy_kwh', 'usage_kwh', 'interval_kwh']);
  const period = column(['interval_minutes', 'minutes']);
  const ids = head
    .map((h, i) =>
      ['point_id', 'meter', 'meter_id', 'channel', 'channel_id', 'meter_number'].includes(h) ? i : -1,
    )
    .filter((i) => i >= 0);
  const type = column(['data_type']);
  if (time < 0 || (kwCol < 0 && energyCol < 0))
    fail('Add a timestamp column and one demand_kw or energy_kwh column. See the sample CSV.');
  if ((kwCol >= 0 && energyCol >= 0) || new Set(head).size !== head.length)
    fail('Use a single demand or energy column and unique headings.');
  const ix = kwCol >= 0 ? kwCol : energyCol;
  let point = '',
    minutes = 0,
    firstZone = '',
    fixedClock = true,
    simulated = false,
    offset = false;
  const data: Reading[] = [];
  const hourly: (number | null)[] = Array(24).fill(null);
  for (let i = 1; i < lines.length; i++) {
    const row = cells(lines[i]);
    if (row.length !== head.length) fail('Check the column count on row ' + (i + 1) + '.');
    const label = row[time];
    const { ms, hour, offset: z, zone } = instant(label, i + 1);
    const duration = period < 0 ? defaultMinutes : Number(row[period]);
    if (![5, 10, 15, 30, 60].includes(duration)) fail('Choose 5, 10, 15, 30 or 60 minute intervals.');
    const pointKey = JSON.stringify(ids.map((idx) => row[idx]));
    if (i === 1) {
      point = pointKey;
      minutes = duration;
      offset = z;
      firstZone = zone;
    }
    if (zone !== firstZone) fixedClock = false;
    if (point !== pointKey) fail('Multiple meters found. Export one measurement point at a time.');
    if (minutes !== duration || z !== offset)
      fail('Interval length and use of time zone offsets must be consistent.');
    const value = Number(row[ix]);
    if (!/^[+-]?(?:\d+\.?\d*|\.\d+)$/.test(row[ix]) || !Number.isFinite(value) || Math.abs(value) > 1e9)
      fail('Missing or invalid measurement on row ' + (i + 1) + '.');
    const kw = energyCol >= 0 ? (value * 60) / minutes : value;
    simulated ||= type >= 0 && /simulat/i.test(row[type]);
    hourly[hour] = Math.max(hourly[hour] ?? -Infinity, kw);
    data.push({ label, ms, kw });
  }
  data.sort((a, b) => a.ms - b.ms);
  let total = 0,
    correction = 0,
    gaps = 0,
    peak = data[0],
    lowest = Infinity;
  for (let i = 0; i < data.length; i++) {
    const r = data[i];
    if (i) {
      const steps = (r.ms - data[i - 1].ms) / (60000 * minutes);
      if (steps === 0)
        fail(
          'Duplicate timestamp. Check meter IDs and include UTC offsets across daylight saving changes.',
        );
      if (!Number.isInteger(steps))
        fail('Timestamp spacing does not match the interval length. Check the selected minutes.');
      gaps += steps - 1;
    }
    // Compensated summation keeps the last displayed decimal stable for long series.
    const term = r.kw - correction;
    const next = total + term;
    correction = next - total - term;
    total = next;
    if (r.kw > peak.kw) peak = r;
    lowest = Math.min(lowest, r.kw);
  }
  return {
    quarters: minutes === 5 && fixedClock ? quarters(data) : undefined,
    wholeDays:
      fixedClock &&
      gaps === 0 &&
      (data.length * minutes) % 1440 === 0 &&
      data[0].label.slice(11, 16) === '00:00',
    first: data[0].label,
    last: data[data.length - 1].label,
    peak,
    lowest,
    mean: total / data.length,
    energy: (total * minutes) / 60,
    gaps,
    hourly,
    rows: data.length,
    minutes,
    simulated,
    offset,
  };
}

// A rectangular block starts on an hour boundary. Every interval in the
// same clock hour gets the same addition, so the 24 hourly maxima suffice.
export function compareStarts(profile: Profile, power: number, hours: number) {
  if (
    !profile.wholeDays ||
    profile.lowest < 0 ||
    profile.hourly.some((x) => x === null) ||
    !Number.isFinite(power) ||
    power <= 0 ||
    !Number.isInteger(hours) ||
    hours < 1 ||
    hours > 24
  )
    return null;
  const peaks = profile.hourly.map((_, start) =>
    Math.max(...profile.hourly.map((kw, h) => Number(kw) + ((h - start + 24) % 24 < hours ? power : 0))),
  );
  const min = Math.min(...peaks);
  const best = peaks.flatMap((kw, h) => (Math.abs(kw - min) < 1e-9 ? [h] : []));
  return { peaks, best, min };
}
