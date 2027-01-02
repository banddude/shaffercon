'use client';

import Link from 'next/link';
import { Phone } from 'lucide-react';
import { useFields, Split, Fields, Stat, Rows, Gauge, Note, fmt, money } from './Fields';
import {
  evaluatePowerQuality,
  type PqFacility,
  type PqSymptom,
  type PqUtility,
} from './powerQualityLogic';

export function PowerQualityChecker() {
  const { v, n, pick, field } = useFields({
    utility: 'ladwp',
    facility: 'cnc-vfd',
    symptom: 'nuisance-trips',
    peakKw: '180',
    powerFactor: '0.81',
    thdVoltagePct: '6.4',
    phaseVoltage: '480',
  });

  const result = evaluatePowerQuality({
    utility: v.utility as PqUtility,
    facility: v.facility as PqFacility,
    symptom: v.symptom as PqSymptom,
    peakKw: n('peakKw'),
    powerFactor: n('powerFactor'),
    thdVoltagePct: n('thdVoltagePct'),
    phaseVoltage: v.phaseVoltage as '208' | '480',
  });

  const riskPercent = result
    ? result.severity === 'High priority'
      ? 92
      : result.severity === 'Moderate priority'
        ? 64
        : 28
    : 0;

  return (
    <Split
      result={
        result ? (
          <>
            <Stat label={`Power quality diagnostic (${result.severity})`} value={result.verdict} detail={result.summary} />
            <Gauge percent={riskPercent} label="Power quality & harmonic diagnostic urgency score" />
            <h3>IEEE 519 &amp; power factor breakdown</h3>
            <Rows
              rows={[
                ['IEEE 519-2022 voltage THD (≤1 kV limit: 8.0%)', `${fmt(n('thdVoltagePct'))}% · ${result.ieee519Status}`],
                ['Apparent demand (kVA) vs. real power (kW)', `${fmt(result.apparentKva)} kVA (${fmt(n('peakKw'))} kW at ${v.powerFactor} PF)`],
                ['Reactive demand (kVAR)', `${fmt(result.reactiveKvar)} kVAR`],
                ['Switchboard kVA wasted vs. 0.95 PF', `${fmt(result.wastedKva)} kVA · ${result.pfStatus}`],
                [
                  'Est. monthly utility PF surcharge exposure',
                  result.estMonthlyPfPenaltyHigh > 0
                    ? `${money(result.estMonthlyPfPenaltyLow)}–${money(result.estMonthlyPfPenaltyHigh)} / mo (tariff-dependent)`
                    : '$0 (within typical utility PF threshold)',
                ],
                ['Recommended AEMC PEL 103 logging window', result.recommendedDays],
              ]}
            />
            <h3>Most likely California facility culprits</h3>
            <ul>
              {result.likelyCulprits.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <h3>What our C-10 PEL 103 diagnostic study captures</h3>
            <ul>
              {result.pel103Checks.map((c) => (
                <li key={c}>{c}</li>
              ))}
            </ul>
            <Note>
              <strong>Utility context:</strong> {result.utilityNote}
            </Note>
            <p>
              <a href="tel:+13236428509">
                <Phone size={15} aria-hidden="true" /> Call (323) 642-8509 for statewide California power quality monitoring
              </a>
            </p>
            <p>
              <Link prefetch={false} href="/power-quality-harmonic-studies/">
                California Power Quality &amp; Harmonic Studies overview
              </Link>{' '}
              ·{' '}
              <Link prefetch={false} href="/pel-control/">
                See our PEL Control iOS app (phasors &amp; H1–H50)
              </Link>
            </p>
          </>
        ) : (
          <Stat
            label="Power quality diagnostic"
            value="Check inputs"
            detail="Enter peak kW (1–50,000), power factor (0.30–1.00), and voltage THD (0–50%)."
          />
        )
      }
    >
      <h2>Facility profile &amp; primary symptom</h2>
      <p>
        Check IEEE 519-2022 voltage harmonic thresholds, switchboard kVA lost to poor power factor, and what a 7–30 day
        calibrated AEMC PEL 103 power quality study will isolate across California.
      </p>
      <Fields>
        {pick('utility', 'California utility', [
          ['ladwp', 'LADWP (Los Angeles)'],
          ['sce', 'SCE (Southern California Edison)'],
          ['sdge', 'SDG&E (San Diego)'],
          ['pge', 'PG&E (Bay Area / NorCal / Central Valley)'],
          ['smud', 'SMUD (Sacramento)'],
        ])}
        {pick('facility', 'Facility type', [
          ['cnc-vfd', 'CNC Machine Shop / Aerospace / VFDs'],
          ['studio', 'Film, Soundstage, LED Wall or Recording Studio'],
          ['medical', 'Medical / Dental Imaging (MRI / CT / CBCT)'],
          ['ev-bess', 'Commercial EV Fast Charging / Solar / BESS'],
          ['kitchen-cold', 'Commercial Kitchen / Cold Storage'],
          ['office-it', 'Commercial Office / Data & Server Room'],
        ])}
        {pick('symptom', 'Primary power quality symptom', [
          ['nuisance-trips', 'Nuisance breaker tripping / VFD faults'],
          ['voltage-sags', 'Voltage sags / unexplained equipment resets'],
          ['hot-neutral', 'Hot neutral conductor / transformer hum'],
          ['pf-penalty', 'Utility low power-factor penalty / kVA limit'],
          ['ieee-519-check', 'Pre-commissioning IEEE 519 harmonic check'],
        ])}
        {pick('phaseVoltage', '3-phase system voltage', [
          ['480', '277/480V 3-Phase'],
          ['208', '120/208V 3-Phase'],
        ])}
        {field('peakKw', 'Typical facility peak demand (kW)', 1, 50000, 'any')}
        {field('powerFactor', 'Measured or estimated Power Factor (0.30–1.00)', 0.3, 1, 0.01)}
        {field('thdVoltagePct', 'Measured or estimated Voltage THD (%)', 0, 50, 0.1)}
      </Fields>
    </Split>
  );
}
