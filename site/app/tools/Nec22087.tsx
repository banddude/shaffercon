import Link from 'next/link';
import { Phone } from 'lucide-react';
import { useFields, Split, Fields, Stat, Rows, Gauge, Note, fmt } from './Fields';
import {
  evaluateNec22087,
  type DemandDataState,
  type LoadUnit,
  type NewLoadType,
  type PhaseId,
  type PropertyType,
  type UtilityId,
} from './nec22087Logic';

export function Nec22087Checker() {
  const { v, n, pick, field, put } = useFields({
    propertyType: 'commercial',
    utility: 'ladwp',
    serviceAmps: '400',
    phase: '3p-208',
    newLoadType: 'ev',
    loadUnit: 'kw',
    newLoadValue: '28.8',
    hasDemandData: 'need-30d',
    existingPeakKw: '',
  });

  const peakTrimmed = v.existingPeakKw.trim();
  const parsedPeak = peakTrimmed === '' ? null : Number(peakTrimmed);
  const peakValid = parsedPeak === null || (Number.isFinite(parsedPeak) && parsedPeak >= 0 && parsedPeak <= 5000);

  const result = peakValid
    ? evaluateNec22087({
        propertyType: v.propertyType as PropertyType,
        utility: v.utility as UtilityId,
        serviceAmps: n('serviceAmps'),
        phase: v.phase as PhaseId,
        newLoadType: v.newLoadType as NewLoadType,
        loadUnit: v.loadUnit as LoadUnit,
        newLoadValue: n('newLoadValue'),
        hasDemandData: v.hasDemandData as DemandDataState,
        existingPeakKw: parsedPeak,
      })
    : null;

  return (
    <Split
      result={
        result ? (
          <>
            <Stat label="NEC 220.87 eligibility verdict" value={result.verdict} detail={result.summary} />
            <Gauge
              percent={result.projectedPct}
              label={
                result.projectedTotalKw !== null
                  ? 'Projected 125% existing plus new load relative to service capacity'
                  : 'New planned load share of existing service capacity'
              }
            />
            <h3>125% headroom breakdown (NEC 220.87)</h3>
            <Rows
              rows={[
                ['Existing service capacity', fmt(result.serviceCapacityKw) + ' kVA / kW (' + v.serviceAmps + ' A)'],
                ['Planned new load', fmt(result.newLoadKw) + ' kW (' + fmt(result.newLoadAmps) + ' A)'],
                [
                  'Max allowable existing peak (÷ 1.25)',
                  fmt(result.maxAllowableExistingKw) + ' kW (' + fmt(result.maxAllowableExistingAmps) + ' A)',
                ],
                ...(result.projectedTotalKw !== null
                  ? ([
                      ['125% × entered existing peak', fmt(result.factoredExistingKw!) + ' kW'],
                      [
                        'Projected total (125% peak + new)',
                        fmt(result.projectedTotalKw) + ' kW (' + fmt(result.projectedPct) + '%)',
                      ],
                      [
                        result.headroomKw! >= 0 ? 'Remaining service headroom' : 'Service shortfall',
                        (result.headroomKw! >= 0 ? '+' : '−') + fmt(Math.abs(result.headroomKw!)) + ' kW',
                      ],
                    ] as [string, string][])
                  : []),
                ['Typical service upgrade avoided', result.avoidedUpgradeRange],
                ['Typical 30-day single-point study', '~$2,100 (recent LA switchboard jobs)'],
              ]}
            />
            <Note>
              <strong>NEC 220.87 formula:</strong> {result.formulaText}. {result.loadNote}
            </Note>
            <h3>{result.ahjLabel} submittal checklist</h3>
            <ul>
              {result.checklist.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <h3>Estimated load study timeline</h3>
            <Rows rows={result.timeline} />
            <p>
              <a href="tel:+13236428509">
                <Phone size={15} aria-hidden="true" /> Call (323) 642-8509 for a same-day NEC 220.87 scope check
              </a>
            </p>
            <p>
              <Link prefetch={false} href="/electrical-load-studies/30-day-planner/">
                Plan your 30-day recording calendar
              </Link>{' '}
              ·{' '}
              <Link prefetch={false} href="/tools/interval-data-analyzer/">
                Analyze a 15-min utility CSV
              </Link>
            </p>
          </>
        ) : (
          <Stat
            label="NEC 220.87 eligibility verdict"
            value="Check inputs"
            detail="Enter valid positive load values to calculate NEC 220.87 headroom."
          />
        )
      }
    >
      <h2>Building &amp; existing service</h2>
      <p>
        Check whether a 30-day NEC 220.87 physical load study can clear your existing California switchgear for new
        loads—before paying $30k–$250k+ for a main service upgrade.
      </p>
      <Fields>
        {pick('propertyType', 'Property type', [
          ['commercial', 'Commercial / Industrial'],
          ['restaurant', 'Restaurant / Commercial Kitchen'],
          ['medical', 'Medical / Dental'],
          ['warehouse', 'Warehouse / EV Fleet'],
          ['multifamily', 'Multifamily / HOA'],
          ['residential', 'Residential / ADU'],
        ])}
        {pick('utility', 'California utility', [
          ['ladwp', 'LADWP (Los Angeles)'],
          ['sce', 'SCE (Southern California Edison)'],
          ['sdge', 'SDG&E (San Diego)'],
          ['pasadena', 'Pasadena Water & Power'],
          ['glendale', 'Glendale Water & Power'],
          ['burbank', 'Burbank Water & Power'],
          ['pge', 'PG&E (Central / Northern CA)'],
          ['other', 'Other CA Utility'],
        ])}
        {pick('serviceAmps', 'Existing main service (A)', [
          ['100', '100 A'],
          ['200', '200 A'],
          ['400', '400 A'],
          ['600', '600 A'],
          ['800', '800 A'],
          ['1200', '1200 A+'],
        ])}
        {pick('phase', 'Service voltage & phase', [
          ['1p-240', '120/240V Single-Phase'],
          ['3p-208', '120/208V 3-Phase'],
          ['3p-480', '277/480V 3-Phase'],
        ])}
      </Fields>
      <h2>Planned new load &amp; demand records</h2>
      <Fields>
        {pick('newLoadType', 'Planned new load type', [
          ['ev', 'EV Chargers / Fleet'],
          ['kitchen', 'Commercial Kitchen'],
          ['adu', 'ADU / Electrification'],
          ['hvac', 'HVAC / Heat Pump'],
          ['medical', 'Medical / X-Ray / MRI'],
          ['machinery', 'TI / Machinery'],
        ])}
        {pick('loadUnit', 'Enter new load in', [
          ['kw', 'Kilowatts (kW)'],
          ['amps', 'Amps (A)'],
        ])}
        {field(
          'newLoadValue',
          v.loadUnit === 'kw' ? 'Estimated new load (kW)' : 'Estimated new load (A)',
          0.1,
          2500,
          'any',
          v.loadUnit === 'kw' ? 'Example: four 7.2 kW Level 2 EV chargers = 28.8 kW.' : 'Line amps at service voltage.',
        )}
        {pick('hasDemandData', '12-month utility peak demand data', [
          ['need-30d', 'No — Need 30-day C-10 continuous metering'],
          ['interval-12m', 'Yes — 15-min interval kW available'],
        ])}
      </Fields>
      <label data-field>
        <span>Known 12-month peak demand in kW (optional)</span>
        <input
          type="number"
          inputMode="decimal"
          min={0}
          max={5000}
          step="any"
          placeholder="Leave blank to calculate max allowable peak"
          value={v.existingPeakKw}
          onChange={(e) => put('existingPeakKw', e.target.value)}
        />
        <small>
          If you have a 15-minute utility peak or prior recording in kW, enter it here to test the 1.25× rule directly.
        </small>
      </label>
      <Note>
        NEC 220.87 Exception: Utility net-meter data alone cannot be used if solar PV or battery storage masks true
        building load without separate generation metering. Always confirm code edition and PE stamp needs with your
        AHJ.
      </Note>
    </Split>
  );
}
