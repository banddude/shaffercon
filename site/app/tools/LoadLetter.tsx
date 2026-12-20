import { useState } from 'react';
import Link from 'next/link';
import { Fields, Note, useFields } from './Fields';
import s from './tools.module.css';

const formatRating = new Intl.NumberFormat('en-US', { maximumFractionDigits: 3 });
const statuses = ['Proposed', 'Existing', 'To remove'];
const units = ['kW', 'kVA', 'A'];
const blank = () => ({ item: '', qty: '1', condition: statuses[0], value: '', unit: units[0], supply: '' });
type LoadRow = ReturnType<typeof blank>;

export function LoadLetter() {
  const { v, word, pick } = useFields({
    project: '',
    provider: '',
    service: '',
    timing: '',
    reason: 'Add equipment',
    records: 'Unknown',
    comments: '',
  });
  const [rows, set] = useState(() => [blank(), blank()]);
  const partial = (row: LoadRow) =>
    !!(row.item.trim() || row.value || row.supply.trim() || row.qty !== '1');
  const used = rows.filter(partial);
  const confirmed = used.filter(
    (r) => r.item.trim() && Number(r.value) > 0 && Number(r.qty) >= 1 && Number.isInteger(Number(r.qty)),
  );
  const totals = statuses.flatMap((status) =>
    units.slice(0, 2).flatMap((unit) => {
      const items = confirmed.filter((r) => r.condition === status && r.unit === unit);
      if (!items.length) return [];
      return [
        status +
          ' · ' +
          formatRating.format(items.reduce((t, r) => t + Number(r.value) * Number(r.qty), 0)) +
          ' ' +
          unit,
      ];
    }),
  );
  const needs = used.some((r) => r.unit === 'A');
  const questions = [
    'Which utility form, signatures and equipment cut sheets are required?',
    'Which service or feeder supplies these loads? Confirm the existing and proposed ratings.',
    ...(v.records === 'Unknown' || v.records === 'Monthly bills only'
      ? ['Do I need interval data, a service calculation or a field load study?']
      : ['Do the demand records cover the right service and a representative period?']),
    ...(needs
      ? ['Ask the designer to review loads given in amps with voltage, phase and power factor.']
      : []),
    'Should the submission show connected load, calculated demand or both?',
  ];
  const missing = used.length - confirmed.length;
  const line = (row: LoadRow) =>
    [
      row.condition,
      row.item.trim() || 'Equipment to confirm',
      (row.qty || '?') + ' × ' + (row.value ? row.value + ' ' + row.unit : 'rating unknown'),
      row.supply || 'verify V/phase',
    ].join(' · ');
  return (
    <div className={s.report}>
      <h2>What goes in an electrical load letter?</h2>
      <p>
        A load letter summarizes the electrical service a project will need. Start with the existing
        service, what will change, equipment ratings and target date. Your utility may require its own form
        and a design professional’s calculations.
      </p>
      <p>
        <a href="/resources/electrical-load-letter-worksheet.pdf" download>
          Download a blank load letter worksheet (PDF)
        </a>
      </p>
      <div className={s.split + ' ' + s.letter}>
        <div className={s.editor}>
          <h3>Project details</h3>
          <Fields>
            {word('project', 'Project label', 42, 'Example: Garage expansion')}
            {word('provider', 'Utility', 32, 'Confirm provider')}
            {word('service', 'Service and voltage', 40, 'From project records')}
            {word('timing', 'Target date', 28)}
            {pick('reason', 'Scope', [
              'Add equipment',
              'New service',
              'Tenant improvement',
              'Service change',
              'EV charging',
            ])}
            {pick('records', 'Available demand records', [
              'Unknown',
              'Monthly bills only',
              'Interval data',
              'Field monitoring report',
            ])}
          </Fields>
          {word('comments', 'Operating hours or controls', 80, 'List planned schedules or limits')}
          <h3>Equipment list</h3>
          <p>
            Use the electrical input on the nameplate or manufacturer sheet. Keep separate rows for new
            equipment and equipment to be removed. Leave unknown values blank.
          </p>
          {rows.map((row, i) => {
            const change = (key: keyof LoadRow, value: string) =>
              set(rows.map((r, k) => (k === i ? { ...r, [key]: value } : r)));
            return (
              <fieldset key={i}>
                <legend>Equipment {i + 1}</legend>
                <label>
                  Equipment name
                  <input
                    value={row.item}
                    maxLength={36}
                    placeholder="Example: EV charger"
                    onChange={(e) => change('item', e.target.value)}
                  />
                </label>
                <Fields>
                  <label>
                    Status
                    <select value={row.condition} onChange={(e) => change('condition', e.target.value)}>
                      {statuses.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                  <label>
                    Quantity
                    <input
                      type="number"
                      min="1"
                      required
                      step="1"
                      max="10000"
                      inputMode="numeric"
                      value={row.qty}
                      onChange={(e) => change('qty', e.target.value)}
                    />
                  </label>
                  <label>
                    Input per unit
                    <input
                      type="number"
                      min="0.001"
                      max="1000000"
                      step="0.001"
                      inputMode="decimal"
                      value={row.value}
                      onChange={(e) => change('value', e.target.value)}
                    />
                  </label>
                  <label>
                    Unit
                    <select value={row.unit} onChange={(e) => change('unit', e.target.value)}>
                      {units.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </label>
                </Fields>
                <label>
                  Voltage and phase
                  <input
                    value={row.supply}
                    maxLength={32}
                    placeholder="Check equipment sheet"
                    onChange={(e) => change('supply', e.target.value)}
                  />
                </label>
                {rows.length > 1 && (
                  <button type="button" onClick={() => set(rows.filter((_, k) => k !== i))}>
                    Remove item {i + 1}
                  </button>
                )}
              </fieldset>
            );
          })}
          {rows.length < 10 && (
            <button type="button" className={s.addItem} onClick={() => set([...rows, blank()])}>
              + Add equipment
            </button>
          )}
        </div>
        <div className={s.result} data-result aria-live="polite">
          <p className={s.kicker}>Draft for review</p>
          <div data-worksheet>
            <h3>{v.project || 'Project details'}</h3>
            <p>
              {v.reason} · Utility {v.provider || 'to confirm'} · Target {v.timing || 'to confirm'}
            </p>
            <p>Existing service · {v.service || 'To verify'}</p>
            <p>Operating hours or controls · {v.comments || 'To verify'}</p>
            <p>Demand records · {v.records}</p>
            <h3>Connected equipment</h3>
            {used.length ? (
              used.map((row, i) => <p key={i}>{line(row)}</p>)
            ) : (
              <p>List proposed, existing and removed equipment separately.</p>
            )}
            {missing > 0 && (
              <p>
                {missing} incomplete {missing === 1 ? 'item is' : 'items are'} excluded from the subtotals.
              </p>
            )}
            {!!totals.length && <h3>Nameplate subtotals</h3>}
            {totals.map((t) => (
              <p key={t}>{t}</p>
            ))}
            <p>
              Each subtotal multiplies quantity by input rating for one group. Amps stay separate. Connected
              ratings cannot establish demand or spare capacity.
            </p>
            <h3>Questions for the utility and designer</h3>
            {questions.map((q) => (
              <p key={q}>{q}</p>
            ))}
            <p>
              Preparation worksheet only. A qualified designer must verify the loads, calculations and
              required signatures before any utility submission.
            </p>
          </div>
          <Link href="/electrical-load-studies/for-engineers/" prefetch={false}>
            See what a measured load study includes
          </Link>
        </div>
      </div>
      <Note>
        Use records you already have. Leave panel covers in place. No account numbers, addresses or personal
        details are needed. Your PDF includes the text you enter.
      </Note>
    </div>
  );
}
