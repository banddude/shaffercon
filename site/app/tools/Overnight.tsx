import { Fields, Note, Stat, fmt, useFields } from './Fields';
import { overnight } from './overnight';
import s from './tools.module.css';

function duration(h: number) {
  const min = Math.ceil(h * 60 - 1e-8);
  return Math.floor(min / 60) + 'h ' + String(min % 60).padStart(2, '0') + 'm';
}

export default function Overnight() {
  const { n, field, pick, put } = useFields({ miles:'40', hours:'8', rate:'30', limit:'7.2', volts:'240' });
  const plan = overnight(n('miles'), n('hours'), n('rate'), n('limit'), n('volts'));
  const first = plan?.first;
  return (
    <div className={s.split}>
      <div className={s.editor}>
        <h2>How far do you drive between charges?</h2>
        <p>Count the whole round trip. If you plug in every other night, include both days.</p>
        <div className={s.trips} aria-label="Example distances" role="group">
          {[20, 40, 80, 120].map(miles =>
            <button key={miles} type="button" aria-pressed={n('miles') === miles}
              onClick={() => put('miles', String(miles))}>{miles} mi</button>)}
        </div>
        <Fields>
          {field('miles', 'Miles to replace', 1, 600)}
          {field('hours', 'Hours available', 0.25, 24)}
          {field('rate', 'kWh per 100 miles', 5, 150)}
          {field('limit', 'Car AC limit (kW)', 0.5, 30)}
          {pick('volts', 'Level 2 supply', [['240','240 V'],['208','208 V']])}
        </Fields>
        <h3>Where do I find those numbers?</h3>
        <p>Use kWh per 100 miles from the vehicle’s EPA label. It includes charging losses. The dashboard may show energy from the battery instead.</p>
        <p>Look for the onboard AC charging rate in your car’s specifications. A DC fast charging rating is a different number. Use 208 V only if that supply is confirmed.</p>
      </div>
      <div className={s.bad} role="alert">Complete the highlighted fields to compare charging times.</div>
      <div className={s.result} data-result aria-live="polite">
        {plan && <>
          <Stat label="Average power needed" value={fmt(plan.required) + ' kW'}
            detail={fmt(plan.kwh) + ' kWh to replace in ' + fmt(n('hours')) + ' hours'} />
          <p>{first
            ? 'The lowest option shown that covers this drive is ' + first.volts + ' V at ' + first.amps + ' A. Allow about ' + duration(first.time) + ' at steady power.'
            : 'None of these examples covers the trip in the time available. Try a longer charging window or more frequent charging.'}</p>
          <table className={s.speedTable}>
            <caption>Time to replace {fmt(n('miles'))} miles</caption>
            <thead><tr><th>EV charging</th><th>Time</th><th>Fits?</th></tr></thead>
            <tbody>
              {plan.options.map(r => (
                <tr key={r.amps} data-first={r === first}>
                  <th scope="row">{r.volts} V · {r.amps} A <span>{fmt(r.kw)} kW{r.capped ? ' (car limit)' : ''}</span></th>
                  <td>{duration(r.time)}</td><td>{r.fits ? 'Yes' : 'No'}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <Note>Times assume steady AC power and round up to the next minute. Temperature, battery limits and power sharing can slow charging. Amps shown are charging current. Have an electrician verify the circuit and panel.</Note>
        </>}
      </div>
    </div>
  );
}
