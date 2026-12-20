import { useState, type ReactNode } from 'react';
import s from './tools.module.css';

const num = new Intl.NumberFormat('en-US', { maximumFractionDigits: 2 });
export const fmt = (n: number) => (Number.isFinite(n) ? num.format(n) : '—');
export const money = (n: number) => '$' + fmt(Math.round(n));
export type Values = Record<string, string>;
export function useFields(defaults: Values) {
  const [v, set] = useState(defaults);
  const put = (name: string, value: string) => set((prev) => ({ ...prev, [name]: value }));
  const n = (key: string) => +v[key];
  const field = (
    name: string,
    label: string,
    min = 0,
    max = 1000000,
    step: number | 'any' = 'any',
    hint?: string,
  ) => (
    <label data-field key={name}>
      <span>{label}</span>
      <input
        type="number"
        inputMode={step === 1 ? 'numeric' : 'decimal'}
        value={v[name]}
        required
        min={min}
        max={max}
        step={step}
        onChange={(e) => put(name, e.target.value)}
      />
      <small className={s.error}>
        Enter {step === 1 ? 'a whole number' : 'a value'} from {fmt(min)} to {fmt(max)}.
      </small>
      {hint && <small>{hint}</small>}
    </label>
  );
  const pick = (name: string, label: string, opts: (string | [string, string])[]) => (
    <label key={name} data-field>
      <span>{label}</span>
      <select value={v[name]} onChange={(e) => put(name, e.target.value)}>
        {opts.map((option) => {
          const [id, text] = typeof option === 'string' ? [option, option] : option;
          return (
            <option key={id} value={id}>
              {text}
            </option>
          );
        })}
      </select>
    </label>
  );
  const word = (name: string, label: string, limit = 36, placeholder = '') => (
    <label key={name} data-field>
      <span>{label}</span>
      <input
        type="text"
        autoComplete="off"
        maxLength={limit}
        placeholder={placeholder}
        value={v[name]}
        onChange={(e) => put(name, e.target.value)}
      />
    </label>
  );
  return { v, n, field, pick, word, put };
}

export function Fields({ children }: { children: ReactNode }) {
  return <div className={s.fields}>{children}</div>;
}
export function Stat({ label, value, detail }: { label: string; value: ReactNode; detail?: ReactNode }) {
  return (
    <div className={s.stat}>
      <p>{label}</p>
      <strong>{value}</strong>
      {detail && <p>{detail}</p>}
    </div>
  );
}
export function Rows({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className={s.rows}>
      {rows.map(([key, val]) => (
        <div key={key}>
          <dt>{key}</dt>
          <dd>{val}</dd>
        </div>
      ))}
    </dl>
  );
}
export function Gauge({ percent, label }: { percent: number; label: string }) {
  return (
    <div className={s.gauge} role="img" aria-label={label}>
      <span style={{ width: Math.min(100, Math.max(0, percent)) + '%' }} />
    </div>
  );
}
export function Note({ children }: { children: ReactNode }) {
  return <p className={s.note}>{children}</p>;
}
export function Split({ children, result }: { children: ReactNode; result: ReactNode }) {
  return (
    <div className={s.split}>
      <div className={s.editor}>{children}</div>
      <div className={s.bad} role="alert">
        Complete the highlighted fields to see results.
      </div>
      <div className={s.result} data-result aria-live="polite">
        {result}
      </div>
    </div>
  );
}
