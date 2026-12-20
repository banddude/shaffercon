"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import { ENGINEER_URL, STUDY_URL } from "@/app/config";
import readings from "./example-day.json";
import styles from "./ChargingExample.module.css";

function time(index: number) {
  const hour = Math.floor(index / 4);
  return `${hour % 12 || 12}:${String(index % 4 * 15).padStart(2, "0")} ${hour < 12 || hour === 24 ? "AM" : "PM"}`;
}

const original = Math.max(...readings);
const grid = [0, 6, 12, 18, 24];
const x = (index: number) => 46 + 5 * index;
const format = (kw: number) => Number(kw.toFixed(1)) + " kW";

export default function ChargingExample() {
  const [ports, setPorts] = useState(8);
  const [kw, setKw] = useState(7.2);
  const [hour, setHour] = useState(12);
  // Work in tenths of a kW so equal interval averages stay equal.
  const added = ports * Math.round(kw * 10);
  const load = readings.map((value, i) => (value * 10 + (i >= hour * 4 && i < (hour + 4) * 4 ? added : 0)) / 10);
  const peak = Math.max(...load);
  const slot = load.indexOf(peak);
  const top = Math.ceil((original + added / 10) / 40) * 40;
  const y = (value: number) => 190 - 172 * value / top;
  const path = (values: number[]) => values.map((value, i) =>
    `${i === 0 ? "M" + x(i) + " " : "V"}${y(value).toFixed(2)}H${x(i + 1)}`).join("");

  return (
    <section data-study-tool="ev_example" className={styles.tool} aria-labelledby="example-title" id="ev-load-example">
      <h2 id="example-title">When would charging raise the peak?</h2>
      <p>Try four hours of steady charging on the same simulated day. Switch from noon to midnight and compare the highest 15-minute average.</p>
      <div className={styles.fields}>
        <label>Active ports<select value={ports} onChange={e => setPorts(Number(e.target.value))}>
          {[1, 2, 4, 6, 8, 10, 12, 16, 20, 24].map(n => <option key={n}>{n}</option>)}
        </select></label>
        <label>Input per port<select value={kw} onChange={e => setKw(Number(e.target.value))}>
          {[3.6, 6.2, 7.2, 9.6, 11.5, 19.2].map(n => <option key={n} value={n}>{n} kW</option>)}
        </select></label>
        <label>Starting at<select value={hour} onChange={e => setHour(Number(e.target.value))}>
          {Array.from({length: 21}, (_, h) => <option key={h} value={h}>{time(4 * h)}</option>)}
        </select></label>
      </div>
      <div className={styles.output} role="status" aria-atomic="true">
        <div>Charging load<strong>{format(added / 10)}</strong></div>
        <div>Daily peak with EVs<strong>{format(peak)}</strong></div>
        <div>Peak starts<strong>{time(slot)}</strong></div>
      </div>
      <figure>
        <svg viewBox="0 0 540 228" aria-hidden="true">
          {[0, 1, 2, 3, 4].map(t => {
            const level = top * t / 4;
            return <g key={t}>
              <line x1={x(0)} x2={x(96)} y1={y(level)} y2={y(level)} stroke="var(--sc-border)" />
              <text x="36" y={y(level) + 5} textAnchor="end">{level}</text>
            </g>;
          })}
          {grid.map(h => <text key={h} x={x(4 * h)} y="217" textAnchor={h === 24 ? "end" : "middle"}>{h}:00</text>)}
          <rect x={x(hour * 4)} y="18" width="80" height="172" fill="var(--primary)" opacity=".1" />
          <path d={path(load)} fill="none" stroke="var(--primary)" strokeWidth="3" />
          <path d={path(readings)} fill="none" stroke="var(--sc-ink)" strokeWidth="2" strokeDasharray="5 3" />
          <circle cx={x(slot) + 2.5} cy={y(peak)} r="5" fill="var(--primary)" />
        </svg>
        <figcaption>Simulated demand in kW, June 17, Pacific time. The dashed line shows the building alone, with an {original} kW peak. Blue shows the combined load. Shading marks the charging window.</figcaption>
      </figure>
      <p>This example assumes all selected ports draw full input for four hours. Actual vehicle demand varies. Use site readings and an electrical design review for equipment sizing and permits.</p>
      <div className="sc-actions">
        <Link prefetch={false} className="sc-button" href={STUDY_URL}>Plan an EV load study <ArrowRight size={16} /></Link>
        <Link prefetch={false} className="sc-link" href="/tools/interval-data-analyzer/">Compare all 24 start times with your meter data</Link>
        <Link prefetch={false} className="sc-link" href={ENGINEER_URL + "#example"}>See the source CSV</Link>
      </div>
    </section>
  );
}
