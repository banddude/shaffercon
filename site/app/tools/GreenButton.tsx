'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Phone, Upload } from 'lucide-react';
import { useFields, Split, Fields, Stat, Rows, Gauge, Note, fmt } from './Fields';
import {
  evaluateGreenButtonLoadStudy,
  parseGreenButtonCsv,
  type CaUtility,
  type GreenButtonCsvSummary,
  type NewLoadUnit,
  type ServicePhase,
} from './greenButtonLogic';

const SAMPLE_PGE_CSV = `TYPE,DATE,START TIME,END TIME,USAGE (kWh),UNITS
Electric usage,2026-07-01,14:00,14:14,14.5,kWh
Electric usage,2026-07-01,14:15,14:29,15.8,kWh
Electric usage,2026-07-15,15:00,15:14,18.2,kWh
Electric usage,2026-07-15,15:15,15:29,17.4,kWh
Electric usage,2026-07-31,14:45,14:59,15.1,kWh`;

export function GreenButtonCalculator() {
  const { v, n, pick, field, put } = useFields({
    utility: 'pge',
    serviceAmps: '400',
    phase: '3p-208',
    manualPeakKw: '72.8',
    newLoadValue: '28.8',
    newLoadUnit: 'kw',
    hasSolarOrBess: 'no',
  });

  const [csvSummary, setCsvSummary] = useState<GreenButtonCsvSummary | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [parseError, setParseError] = useState<string>('');

  const handleCsvText = (text: string, label: string) => {
    const parsed = parseGreenButtonCsv(text);
    if (!parsed) {
      setCsvSummary(null);
      setFileName(label);
      setParseError(
        'Could not detect timestamp and kW/kWh columns. Export your 15-minute Green Button CSV from PG&E, SCE, LADWP, SDG&E or SMUD, or type peak kW manually below.',
      );
      return;
    }
    setParseError('');
    setFileName(label);
    setCsvSummary(parsed);
    put('manualPeakKw', parsed.peakKw.toFixed(1));
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 15 * 1024 * 1024) {
      setParseError('File is larger than 15 MB. Please upload a single meter CSV export.');
      return;
    }
    const text = await file.text();
    handleCsvText(text, file.name);
  };

  const result = evaluateGreenButtonLoadStudy({
    utility: v.utility as CaUtility,
    serviceAmps: n('serviceAmps'),
    phase: v.phase as ServicePhase,
    peakKw: csvSummary ? csvSummary.peakKw : n('manualPeakKw'),
    newLoadValue: n('newLoadValue'),
    newLoadUnit: v.newLoadUnit as NewLoadUnit,
    hasSolarOrBess: v.hasSolarOrBess === 'yes',
    csvSummary,
  });

  return (
    <Split
      result={
        result ? (
          <>
            <Stat label="Green Button / NEC 220.87 verdict" value={result.verdict} detail={result.summary} />
            <Gauge
              percent={result.projectedPct}
              label="Projected 125% existing demand plus planned new load vs. service rating"
            />
            <h3>2025 CEC / NEC 220.87 calculation breakdown</h3>
            <Rows
              rows={[
                ['Existing service rating', fmt(result.serviceCapacityKw) + ' kVA / kW (' + v.serviceAmps + ' A)'],
                [
                  'Verified 15-min peak demand',
                  fmt(result.peakKw) +
                    ' kW (' +
                    fmt(result.peakAmps) +
                    ' A)' +
                    (csvSummary?.peakTimestamp ? ' · ' + csvSummary.peakTimestamp : ''),
                ],
                ['125% × existing peak (NEC 220.87)', fmt(result.factoredExistingKw) + ' kW'],
                ['Planned new load', fmt(result.newLoadKw) + ' kW (' + fmt(result.newLoadAmps) + ' A)'],
                [
                  'Combined total (125% peak + new)',
                  fmt(result.projectedTotalKw) + ' kW (' + fmt(result.projectedPct) + '%)',
                ],
                [
                  result.headroomKw >= 0 ? 'Spare service headroom' : 'Service shortfall',
                  (result.headroomKw >= 0 ? '+' : '−') +
                    fmt(Math.abs(result.headroomKw)) +
                    ' kW (' +
                    (result.headroomAmps >= 0 ? '+' : '−') +
                    fmt(Math.abs(result.headroomAmps)) +
                    ' A)',
                ],
                ...(csvSummary
                  ? ([
                      [
                        'CSV audit',
                        `${csvSummary.rowsParsed.toLocaleString()} rows · ${csvSummary.intervalMinutes ? csvSummary.intervalMinutes + '-min' : 'variable'} intervals · ${csvSummary.spanDays.toFixed(0)} days`,
                      ],
                    ] as [string, string][])
                  : []),
              ]}
            />
            {result.rejectionFlags.length > 0 && (
              <>
                <h3>California plan-check risk flags</h3>
                <ul>
                  {result.rejectionFlags.map((flag) => (
                    <li key={flag}>{flag}</li>
                  ))}
                </ul>
              </>
            )}
            <h3>Utility-specific submittal guidance</h3>
            <ul>
              {result.utilityNotes.map((note) => (
                <li key={note}>{note}</li>
              ))}
            </ul>
            <Note>
              <strong>Statewide California 30-day field metering:</strong> Shaffer Construction (CSLB #994593 — Class A,
              B &amp; C-10) deploys calibrated AEMC PEL 103 loggers statewide across California—from Los Angeles, Orange
              County, Inland Empire and San Diego to Santa Barbara, Bakersfield, Bay Area and Sacramento—when Green
              Button records are missing, hourly-only, or masked by solar/BESS.
            </Note>
            <p>
              <a href="tel:+13236428509">
                <Phone size={15} aria-hidden="true" /> Call (323) 642-8509 for statewide 30-day load study pricing
              </a>
            </p>
            <p>
              <Link prefetch={false} href="/tools/interval-data-analyzer/">
                Full 24-hour EV start-time CSV analyzer
              </Link>{' '}
              ·{' '}
              <Link prefetch={false} href="/downloads/shaffer-sample-30-day-nec-220-87-load-study-report.pdf">
                Sample 30-day load study PDF
              </Link>
            </p>
          </>
        ) : (
          <Stat
            label="Green Button / NEC 220.87 verdict"
            value="Check inputs"
            detail="Enter valid positive service amps, peak kW and planned load values."
          />
        )
      }
    >
      <h2>1. Drop a California utility Green Button CSV (optional)</h2>
      <p>
        Runs 100% locally in your browser—your utility file never leaves your device. Supports PG&amp;E, SCE, LADWP,
        SDG&amp;E and SMUD 15-minute CSV downloads (both kW and kWh columns).
      </p>
      <div className="sc-actions">
        <label className="sc-button sc-button--outline" htmlFor="gb-csv-input">
          <Upload size={16} aria-hidden="true" /> Choose utility CSV file
        </label>
        <input id="gb-csv-input" type="file" accept=".csv,text/csv" onChange={onFileChange} hidden />
        <button
          type="button"
          className="sc-button sc-button--outline"
          onClick={() => handleCsvText(SAMPLE_PGE_CSV, 'sample-pge-15min.csv')}
        >
          Load sample PG&amp;E 15-min CSV
        </button>
      </div>
      {fileName && <p>Loaded: {fileName}</p>}
      {parseError && <p role="alert">{parseError}</p>}

      <h2>2. Service size &amp; planned new load</h2>
      <Fields>
        {pick('utility', 'California utility', [
          ['pge', 'PG&E (Bay Area / NorCal / Central Valley)'],
          ['sce', 'SCE (Southern California Edison)'],
          ['ladwp', 'LADWP (Los Angeles)'],
          ['sdge', 'SDG&E (San Diego / South OC)'],
          ['smud', 'SMUD (Sacramento)'],
          ['municipal', 'Municipal Utility (PWP / GWP / BWP / APU / RPU / IID)'],
        ])}
        {pick('serviceAmps', 'Existing main service (A)', [
          ['100', '100 A'],
          ['200', '200 A'],
          ['400', '400 A'],
          ['600', '600 A'],
          ['800', '800 A'],
          ['1000', '1000 A'],
          ['1200', '1200 A'],
          ['1600', '1600 A'],
          ['2000', '2000 A'],
        ])}
        {pick('phase', 'Service voltage & phase', [
          ['1p-240', '120/240V Single-Phase'],
          ['3p-208', '120/208V 3-Phase'],
          ['3p-480', '277/480V 3-Phase'],
        ])}
        {field('manualPeakKw', 'Peak 15-min demand (kW)', 0, 10000, 'any')}
        {field('newLoadValue', v.newLoadUnit === 'kw' ? 'Planned new load (kW)' : 'Planned new load (A)', 0, 10000, 'any')}
        {pick('newLoadUnit', 'New load unit', [
          ['kw', 'Kilowatts (kW)'],
          ['amps', 'Amperes (A)'],
        ])}
        {pick('hasSolarOrBess', 'Solar PV or battery storage behind meter?', [
          ['no', 'No solar or battery export on this meter'],
          ['yes', 'Yes — solar PV or BESS is behind this utility meter'],
        ])}
      </Fields>
    </Split>
  );
}
