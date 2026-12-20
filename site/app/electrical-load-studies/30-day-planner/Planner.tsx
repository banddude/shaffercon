"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, CalendarDays } from "lucide-react";
import { STUDY_QUOTE } from "@/app/config";
import { planWindow } from "./window";
import styles from "./Planner.module.css";

export default function Planner() {
  const [points, setPoints] = useState("1");
  const [start, setStart] = useState("");
  const plan = planWindow(points, start);
  const quote = STUDY_QUOTE + "&points=" + points + (start ? "&start=" + start : "");

  return (
    <div className={styles.planner} data-study-tool="planner">
      <div className={styles.fields}>
        <label>Monitoring points
          <input type="number" min="1" max="100" inputMode="numeric" value={points}
            aria-describedby="points-hint" onChange={e => setPoints(e.target.value)} />
        </label>
        <label><span>Start date (optional)</span>
          <input type="date" min="2000-01-01" max="2099-12-31" value={start}
            onChange={e => setStart(e.target.value)} />
        </label>
      </div>
      <p id="points-hint">Count each main, feeder or panel recorded at the same time.</p>
      <div className={styles.results} aria-live="polite" aria-atomic="true">
        {plan ? <>
          <strong>{plan.intervals.toLocaleString("en-US")}</strong> <b>15-minute readings</b>
          <p>2,880 per point over 720 hours of continuous recording.</p>
          <div className={styles.dates}>
            <CalendarDays size={22} aria-hidden="true" />
            {plan.start ? <div>Start <b>{plan.start}</b><br />End <b>{plan.end}</b></div>
              : <span>Choose a date to see when recording would finish.</span>}
          </div>
        </> : <p>Enter 1 to 100 whole monitoring points and a valid date, or clear the date.</p>}
      </div>
      {plan && <Link className="sc-button" href={quote} prefetch={false}>
        Use this scope for a quote <ArrowRight size={17} aria-hidden="true" />
      </Link>}
      <p>You can edit the request before sending. Dates are estimates. Allow extra time for removal and reporting.</p>
    </div>
  );
}
