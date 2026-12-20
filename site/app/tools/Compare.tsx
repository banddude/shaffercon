import { useState } from 'react';
import Link from 'next/link';
import { Note } from './Fields';
import s from './tools.module.css';

const checklist = [
  [
    'Panel and service rating',
    'Are both the main breaker rating and any change in service size spelled out?',
  ],
  ['Meter location', 'Can the meter stay in place? What changes if the utility requires a move?'],
  [
    'Utility coordination',
    'Who requests the meter location, arranges the shutoff and pays any utility charges?',
  ],
  ['Permit and inspection', 'Who pulls the permit, pays the fees and handles corrections?'],
  ['Grounding and bonding', 'Which grounding and bonding work is included in the price?'],
  ['Breaker and circuit work', 'Are replacement breakers, circuit extensions and labeling included?'],
  ['Wall and surface repair', 'Who repairs stucco, drywall, concrete or paint after the electrical work?'],
  [
    'EV charger or new loads',
    'Is a charging circuit or another new load a separate line item? Does it include the equipment?',
  ],
  ['Trenching and conduit', 'How much of the route is included, and who restores the surface?'],
  [
    'Subpanel or other extras',
    'Is there a separate allowance for a subpanel or other work outside the main panel?',
  ],
];
const answers = ['Ask', 'Included', 'Extra', 'Allowance', 'N/A'];
const usd = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
const letters = ['A', 'B', 'C'];
const blank = () => ({ total: '', extras: '', items: checklist.map(() => answers[0]) });

export function Compare() {
  const [bids, set] = useState(() => letters.map(blank));
  const [third, show] = useState(false);
  const list = bids.slice(0, third ? 3 : 2);
  const totals = list.map((b) =>
    b.total === '' ? null : Math.round((Number(b.total) + Number(b.extras)) * 100) / 100,
  );
  const ready = totals.every((n) => n !== null && n > 0 && Number.isFinite(n));
  const spread = ready
    ? Math.round((Math.max(...(totals as number[])) - Math.min(...(totals as number[]))) * 100) / 100
    : 0;
  const differences = checklist.map((_, i) => new Set(list.map((b) => b.items[i])).size > 1);
  const clarify = checklist.filter(
    (_, i) => differences[i] || list.some((b) => b.items[i] === 'Allowance' || b.items[i] === 'Extra'),
  );
  const undecided = checklist.filter((_, i) => list.some((b) => b.items[i] === 'Ask')).length;
  function amount(i: number, key: 'total' | 'extras') {
    return (
      <input
        aria-label={'Quote ' + letters[i] + (key === 'total' ? ' total' : ' known extras')}
        type="number"
        inputMode="decimal"
        min={key === 'total' ? 0.01 : 0}
        max="10000000"
        step="0.01"
        value={list[i][key]}
        placeholder={key === 'total' ? '$ amount' : 'Optional'}
        onChange={(e) => set(bids.map((b, k) => (k === i ? { ...b, [key]: e.target.value } : b)))}
      />
    );
  }
  const messages = clarify.length
    ? clarify.map((row) => row[1])
    : [
        'Do all prices cover the same panel rating, meter location and new circuits?',
        'Which fees or repairs could be billed later, and what would trigger a change order?',
      ];
  const question = ready
    ? spread
      ? usd.format(spread) + ' between totals'
      : 'The entered totals match'
    : 'What’s missing from each bid?';
  return (
    <div className={s.report}>
      <div className={s.compareBar}>
        <h2>What does each quote cover?</h2>
        <button type="button" onClick={() => show(!third)}>
          {third ? 'Hide quote C' : '+ Add quote C'}
        </button>
      </div>
      <p>
        Start with the written bids. Add only confirmed extra costs outside each total. You can leave prices
        blank and use the list on its own.
      </p>
      <p>
        <a download href="/resources/panel-upgrade-quote-checklist.pdf">
          Get the blank three-bid checklist (PDF)
        </a>
      </p>
      <div className={s.compare} data-columns={list.length}>
        <div className={s.compareRow}>
          <span>Project cost</span>
          {list.map((_, i) => (
            <b key={i}>Quote {letters[i]}</b>
          ))}
        </div>
        <div className={s.compareRow}>
          <span>Quoted total ($)</span>
          {list.map((_, i) => (
            <label key={i}>{amount(i, 'total')}</label>
          ))}
        </div>
        <div className={s.compareRow}>
          <span>Known extras ($)</span>
          {list.map((_, i) => (
            <label key={i}>{amount(i, 'extras')}</label>
          ))}
        </div>
        <div className={s.compareRow + ' ' + s.subtotals}>
          <span>Known total</span>
          {totals.map((t, i) => (
            <b key={i}>{t === null ? 'Pending' : usd.format(t)}</b>
          ))}
        </div>
        <p>
          Choose <b>Ask</b> if the bid is silent, <b>Extra</b> if paid separately, <b>Allowance</b> for an
          estimated amount or <b>N/A</b> for work you don’t need.
        </p>
        {checklist.map(([name], row) => (
          <div className={s.compareRow} data-different={differences[row]} key={name}>
            <span>
              {name}
              {differences[row] && <small>Different scope</small>}
            </span>
            {list.map((bid, i) => (
              <label key={i}>
                <span className={s.bidName}>Quote {letters[i]}</span>
                <select
                  aria-label={'Quote ' + letters[i] + ' · ' + name}
                  value={bid.items[row]}
                  onChange={(e) =>
                    set(
                      bids.map((b, k) =>
                        i === k
                          ? { ...b, items: b.items.map((v, j) => (row === j ? e.target.value : v)) }
                          : b,
                      ),
                    )
                  }
                >
                  {answers.map((a) => (
                    <option key={a}>{a}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        ))}
      </div>
      <div role="alert" className={s.amountError}>
        Use positive quote totals and nonnegative extras, with up to two decimal places.
      </div>
      <div data-result className={s.result} aria-live="polite">
        <h2>{question}</h2>
        <p>
          {differences.filter(Boolean).length} rows differ. {undecided} need clarification. The comparison
          uses only the amounts you enter. Unpriced work could change the difference.
        </p>
        <h3>Questions for your electrician</h3>
        <ul>
          {messages.map((m) => (
            <li key={m}>{m}</li>
          ))}
        </ul>
      </div>
      <h2>Why quotes for the same panel can look so different</h2>
      <p>
        Three of six 200A main panel proposals we reviewed in LA County also included an EV circuit or
        outlet. Moving the service, adding a garage subpanel or repairing a wall can change the scope again.
        Ask for a separate price for each addition so you can compare the panel work itself.
      </p>
      <Note>
        Our December 2026 review used one written Shaffer proposal per project, dated March through October.
        The six scopes varied too much to establish a typical price for the panel alone.
      </Note>
      <p>
        <Link prefetch={false} href="/tools/panel-upgrade-checker/">
          Check what to ask before upgrading
        </Link>
      </p>
      <div hidden data-worksheet>
        <h3>Written bids</h3>
        {list.map((b, i) => (
          <p key={i}>
            Quote {letters[i]} · Bid {b.total ? usd.format(+b.total) : '________'} · Known extras{' '}
            {b.extras ? usd.format(+b.extras) : '________'} · Total{' '}
            {totals[i] === null ? '________' : usd.format(totals[i]!)}
          </p>
        ))}
        {ready && <p>{question}. Only entered amounts are included.</p>}
        <h3>Scope by quote</h3>
        {checklist.map(([label], i) => (
          <p key={label}>
            {label} / {list.map((b, k) => letters[k] + ' ' + b.items[i]).join('    ·    ')}
          </p>
        ))}
        <h3>Questions for the electrician</h3>
        {messages.map((m) => (
          <p key={m}>{m}</p>
        ))}
        <p>
          Ask about unpriced work, fees and allowances before comparing totals. Confirm the same scope in
          writing.
        </p>
      </div>
    </div>
  );
}
