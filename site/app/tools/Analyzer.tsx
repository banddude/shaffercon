import Link from 'next/link';
import { useState } from 'react';
import { SAMPLE_CSV, SAMPLE_REPORT } from '../config';
import { analyze, type Profile } from './intervals';
import { Split, Note, Stat, Rows, fmt } from './Fields';
import s from './tools.module.css';

function View({ p }: { p: Profile }) {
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
          <View p={p} />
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
                example to find a simulated 86 kW peak on June 17.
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
