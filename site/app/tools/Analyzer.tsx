import Link from 'next/link';
import { useState } from 'react';
import { SAMPLE_CSV, SAMPLE_REPORT } from '../config';
import { analyze, compareStarts, type Profile } from './intervals';
import { Fields, Split, Note, Stat, Rows, fmt, useFields } from './Fields';
import s from './tools.module.css';

const clock = (h: number) => (h % 12 || 12) + (h < 12 ? ' AM' : ' PM');

function ShiftResults({ profile, power, hours, start }: {
  profile: Profile; power: number; hours: number; start: number;
}) {
  const data = compareStarts(profile, power, hours);
  if (!data) return null;
  const { peaks, min, best } = data;
  const selected = peaks[start];
  const span = Math.max(...peaks) - profile.peak.kw;
  return (
    <section className={s.shifts}>
      <h3>{profile.simulated ? 'Simulated charging comparison' : 'Proposed charging comparison'}</h3>
      <p>Add {fmt(power)} kW for {hours} hours each day ({fmt(power * hours)} kWh). All times follow the file’s clock.</p>
      <Rows rows={[
        ['Peak with a ' + clock(start) + ' start', fmt(selected) + ' kW'],
        ['Increase over recorded peak', fmt(selected - profile.peak.kw) + ' kW'],
        ['Lowest modeled peak', fmt(min) + ' kW'],
        ['Difference from selected start', fmt(selected - min) + ' kW'],
      ]} />
      <p>{best.length === 24 ? 'All start times give the same peak.' :
        'Lowest peak at ' + best.map(clock).join(', ') + '.'}</p>
      <div className={s.slotChart} aria-hidden="true">
        {peaks.map((v,h) => (
          <span key={h} data-selected={h === start} title={clock(h) + ' · ' + fmt(v) + ' kW'}
            style={{ height: (span > 0 ? 100 * (v - profile.peak.kw) / span : 0) + '%' }} />
        ))}
      </div>
      <div className={s.axis} aria-hidden="true"><span>12 AM</span><span>6 AM</span><span>Noon</span><span>6 PM</span><span>11 PM</span></div>
      <Note>Bar height shows the increase over the measured peak for each start hour. The outlined bar marks your choice. This comparison assumes the new load runs every day at steady power. It does not establish safe capacity or predict a utility bill.</Note>
      <details>
        <summary>All 24 start times and combined peaks</summary>
        <Rows rows={peaks.map((v,h) => [clock(h), fmt(v) + ' kW'])} />
      </details>
    </section>
  );
}

function View({ p, shift }: { p: Profile; shift: React.ReactNode }) {
  const high = p.peak.kw;
  return (
    <>
      <Stat
        label={(p.simulated ? 'Simulated · ' : '') + 'Highest recorded demand'}
        value={fmt(high) + ' kW'}
        detail={p.peak.label}
      />
      {p.gaps > 0 && (
        <Note>
          Incomplete series. {fmt(p.gaps)} missing intervals between first and last readings. The true peak
          may be higher. Energy excludes gaps.
        </Note>
      )}
      <Rows
        rows={[
          ['Readings', fmt(p.rows)],
          ['Interval', p.minutes + ' min'],
          ['Missing inside series', fmt(p.gaps)],
          ['Mean of records', fmt(p.mean) + ' kW'],
          ['Recorded net energy', fmt(p.energy) + ' kWh'],
          [
            'Load factor',
            high > 0 && p.lowest >= 0 && !p.gaps ? fmt((100 * p.mean) / high) + '%' : 'Unavailable',
          ],
          ['First start', p.first],
          ['Last start', p.last],
        ]}
      />
      {shift}
      {high > 0 && (
        <>
          <h3>Highest kW by start hour</h3>
          <div className={s.bars} aria-hidden="true">
            {p.hourly.map((a, i) => (
              <span
                key={i}
                title={i + ':00 · ' + (a === null ? 'No reading' : fmt(a) + ' kW')}
                style={{ height: (100 * Math.max(a || 0, 0)) / high + '%' }}
              />
            ))}
          </div>
          <div className={s.axis}>
            <span>00</span>
            <span>06</span>
            <span>12</span>
            <span>18</span>
            <span>23</span>
          </div>
          <details>
            <summary>View hourly peaks</summary>
            <Rows rows={p.hourly.map((a, i) => [i + ':00', a === null ? 'No reading' : fmt(a) + ' kW'])} />
          </details>
        </>
      )}
      <Note>
        {p.offset
          ? 'Times use the offsets in the file.'
          : 'No time zone offsets supplied. Clock changes may look like gaps.'}{' '}
        {p.lowest < 0 ? 'Signed readings can include export. ' : ''}Recorded kW does not establish spare
        service capacity.
      </Note>
    </>
  );
}

export default function Analyzer() {
  const [csv, setCsv] = useState(''),
    [period, setPeriod] = useState('15'),
    [error, setError] = useState(''),
    [p, setProfile] = useState<Profile>(),
    [loading, busy] = useState(false);
  const { n, field, pick, v } = useFields({ extra: '57.6', duration: '4', start: '12', compare: 'No' });
  const eligible = p?.wholeDays && p.lowest >= 0;
  const compare = eligible && v.compare === 'Yes';
  function compute(source: string, mins: string) {
    setProfile(undefined);
    setError('');
    try {
      setProfile(analyze(source, Number(mins)));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Check the file format.');
    }
  }
  async function open(file?: File) {
    busy(true);
    setProfile(undefined);
    setError('');
    setCsv('');
    try {
      if (file && file.size > 8 * 1024 * 1024) throw Error('Please use a CSV under 8 MB.');
      const source = file
        ? await file.text()
        : await fetch(SAMPLE_CSV).then((r) => {
            if (!r.ok) throw Error('Sample unavailable. Try the download below.');
            return r.text();
          });
      setCsv(source);
      compute(source, period);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Could not open the file.');
    } finally {
      busy(false);
    }
  }
  return (
    <Split
      result={
        p ? (
          <View p={p} shift={compare &&
            <ShiftResults profile={p} power={n('extra')} hours={n('duration')} start={n('start')} />
          } />
        ) : (
          <div data-block>
            <Stat
              label="Interval profile"
              value={loading ? 'Reading…' : error ? 'Check the file' : 'Ready for data'}
            />
            {error ? (
              <p role="alert">{error}</p>
            ) : (
              <p>
                See the highest recorded interval, total energy, hourly peaks and missing records. Try the
                example, then choose Yes under “Compare charging start times” to test a new load.
              </p>
            )}
          </div>
        )
      }
    >
      <h2>Analyze one meter</h2>
      <p>Use a CSV of interval readings. A photo or PDF of your bill will not work. No file is uploaded.</p>
      <label>
        <span>Choose a local CSV · 8 MB max</span>
        <input
          type="file"
          accept=".csv,text/csv"
          disabled={loading}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) void open(f);
            e.target.value = '';
          }}
        />
      </label>
      <button type="button" disabled={loading} onClick={() => open()}>
        Try the simulated 30-day file
      </button>
      <label>
        <span>Minutes if the file omits interval_minutes</span>
        <select
          disabled={loading}
          value={period}
          onChange={(e) => {
            setPeriod(e.target.value);
            if (csv) compute(csv, e.target.value);
          }}
        >
          {['5', '10', '15', '30', '60'].map((v) => (
            <option key={v}>{v}</option>
          ))}
        </select>
      </label>
      {p && (
        <>
          <h3>When would EV charging raise the peak?</h3>
          {eligible ? (
            <>
              {pick('compare', 'Compare charging start times', ['No','Yes'])}
              {compare && (
                <>
                  <p>Enter the combined AC input from all new chargers. The example uses eight ports at 7.2 kW each.</p>
                  <Fields>
                    {field('extra', 'Added power (kW)', 0.1, 100000, 0.1)}
                    {field('duration', 'Hours per day', 1, 24, 1)}
                    {pick('start', 'Start time', Array.from({length:24}, (_,h) => [String(h),clock(h)] as [string,string]))}
                  </Fields>
                </>
              )}
            </>
          ) : (
            <Note>For timing comparisons use complete days beginning at midnight, one fixed clock offset, no gaps and no negative readings. Your recorded statistics remain available.</Note>
          )}
        </>
      )}
      <h3>File format</h3>
      <p>
        Use ISO interval starts and one measurement column. For energy per interval, replace demand_kw with
        energy_kwh. We divide kWh by interval hours to calculate average kW.
      </p>
      <pre>
        timestamp,demand_kw{'\n'}2026-06-01T09:00-07:00,32.1{'\n'}2026-06-01T09:15-07:00,34.7
      </pre>
      <p>
        Load factor divides average by peak kW. The gap check only covers the first through last readings.
      </p>
      <div className={s.sources}>
        <Link prefetch={false} href={SAMPLE_CSV} download>
          Download sample CSV
        </Link>
        <Link prefetch={false} href={SAMPLE_REPORT} target="_blank">
          Compare sample report ↗
        </Link>
      </div>
    </Split>
  );
}
