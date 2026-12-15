import { Activity } from "lucide-react";
import readings from "@/app/electrical-load-studies/example-day.json";
import styles from "./DemandProfile.module.css";

const peak = Math.max(...readings);
const peakIndex = readings.indexOf(peak);
const peakTime = Math.floor(peakIndex / 4) + ":" + String((peakIndex % 4) * 15).padStart(2, "0");
const x = (index: number) => index * 5 + 42;
const y = (value: number) => 190 - 1.75 * value;
const line = readings.map((value, index) => `${x(index)},${y(value)}`).join(" ");

export function DemandProfile() {
  return (
    <figure className={styles.report}>
      <div className={styles.heading}>
        <Activity aria-hidden="true" size={23} /> Electrical demand
        <span>Example</span>
      </div>
      <div className={styles.peak}>
        <strong>{peak} kW</strong> <span>Peak at {peakTime}</span>
      </div>
      <svg viewBox="0 0 540 232" aria-hidden="true" className={styles.chart}>
        <defs>
          <linearGradient id="demand-area" x1="0" y1="0" x2="0" y2="1">
            <stop stopColor="var(--primary)" stopOpacity=".38" />
            <stop offset="1" stopColor="var(--primary)" stopOpacity=".02" />
          </linearGradient>
        </defs>
        {[0, 25, 50, 75, 100].map(kw => (
          <g key={kw}>
            <line x1="42" x2="522" y1={y(kw)} y2={y(kw)} stroke="var(--sc-border)" />
            <text x="30" y={y(kw) + 5} textAnchor="end">{kw}</text>
          </g>
        ))}
        {[0, 6, 12, 18, 24].map(hour => (
          <text key={hour} x={x(hour * 4)} y="218" textAnchor={hour === 24 ? "end" : "middle"}>
            {String(hour).padStart(2, "0")}:00
          </text>
        ))}
        <polygon points={`42,190 ${line} ${x(readings.length - 1)},190`} fill="url(#demand-area)" />
        <polyline points={line} fill="none" stroke="var(--sc-blue)" strokeWidth="3" strokeLinejoin="round" />
        <path d={`M${x(peakIndex)} ${y(peak)}V190`} stroke="var(--sc-blue)" strokeWidth="1.5" strokeDasharray="5 4" />
        <circle cx={x(peakIndex)} cy={y(peak)} r="6" fill="var(--sc-blue)" stroke="var(--background)" strokeWidth="2" />
      </svg>
      <figcaption>Illustrative day of 15-minute readings. Demand peaks in the afternoon, well above the overnight load.</figcaption>
    </figure>
  );
}
