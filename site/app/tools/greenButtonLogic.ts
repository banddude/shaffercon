export type CaUtility = 'pge' | 'sce' | 'ladwp' | 'sdge' | 'smud' | 'municipal';
export type ServicePhase = '1p-240' | '3p-208' | '3p-480';
export type NewLoadUnit = 'kw' | 'amps';

export interface GreenButtonCsvSummary {
  rowsParsed: number;
  intervalMinutes: number | null;
  valueMode: 'kw' | 'kwh-converted' | 'unknown';
  peakKw: number;
  peakTimestamp: string;
  firstTimestamp: string;
  lastTimestamp: string;
  spanDays: number;
  missingIntervals: number;
  warnings: string[];
}

export interface GreenButtonEvalInput {
  utility: CaUtility;
  serviceAmps: number;
  phase: ServicePhase;
  peakKw: number;
  newLoadValue: number;
  newLoadUnit: NewLoadUnit;
  hasSolarOrBess: boolean;
  csvSummary: GreenButtonCsvSummary | null;
}

export interface GreenButtonEvalResult {
  serviceCapacityKw: number;
  peakKw: number;
  peakAmps: number;
  factoredExistingKw: number;
  newLoadKw: number;
  newLoadAmps: number;
  projectedTotalKw: number;
  headroomKw: number;
  headroomAmps: number;
  projectedPct: number;
  passesMath: boolean;
  needsPhysicalStudy: boolean;
  verdict: string;
  summary: string;
  rejectionFlags: string[];
  utilityNotes: string[];
}

const UTILITY_LABELS: Record<CaUtility, string> = {
  pge: 'PG&E (Bay Area / Northern & Central CA)',
  sce: 'SCE (Southern California Edison)',
  ladwp: 'LADWP (Los Angeles)',
  sdge: 'SDG&E (San Diego & South OC)',
  smud: 'SMUD (Sacramento)',
  municipal: 'CA Municipal Utility (PWP / GWP / BWP / APU / RPU / IID)',
};

const UTILITY_GUIDANCE: Record<CaUtility, string[]> = {
  pge: [
    'PG&E Green Button exports often deliver 15-minute kWh for commercial meters and 60-minute kWh for residential accounts—60-minute files do not prove 15-minute peak demand under NEC 220.87.',
    'Confirm the PG&E Service Agreement ID (SAID) matches the exact main switchboard or feeder being permitted; multi-meter commercial buildings often require physical C-10 logging on the house or tenant panel.',
    'Under the 2025 California Electrical Code (Title 24, Part 3 / 2023 NEC 220.87), a full 12-month utility record or 30-day continuous recording is required.',
  ],
  sce: [
    'SCE Green Button downloads typically report 15-minute kWh (multiplied by 4 to obtain average 15-minute kW demand) on commercial TOU meters.',
    'For SCE Electrical Service Requirements (ESR) submittals or feeder-level commercial TIs, city plan checkers frequently ask for a 30-day C-10 logger dataset showing individual phase currents (L1/L2/L3).',
    'If the space was vacant or operating under a different tenant during the past 12 months, SCE historical bills cannot substantiate NEC 220.87 existing load.',
  ],
  ladwp: [
    'LADBS plan checkers reject monthly kWh bills and require either verified 15-minute maximum demand records for 12 continuous months or a 30-day continuous C-10 recording study.',
    'Many LADWP 200A–400A commercial and multifamily meters do not provide downloadable 15-minute interval CSVs, making a 30-day AEMC PEL 103 study the fastest permit path.',
    'Always attach panelboard nameplate photos, breaker rating proof and calibration documentation with your NEC 220.87 submittal.',
  ],
  sdge: [
    'SDG&E Green Button commercial exports can be evaluated for 15-minute peak kW, but subpanels, parking-garage feeders and newly occupied spaces require a 30-day physical recording.',
    'Verify seasonal peak representation—coastal and inland San Diego HVAC peaks differ sharply across summer and winter months.',
    'Include the raw 15-minute CSV, peak timestamp and 125% NEC 220.87 calculation sheet for San Diego DSD or county plan review.',
  ],
  smud: [
    'SMUD My Account interval downloads can show 15-minute or hourly usage depending on rate class; hourly data hides short 15-minute HVAC and EV peaks.',
    'Sacramento summer cooling peaks are a primary plan-check focus—confirm your 12-month or 30-day dataset captures peak cooling conditions or includes engineering adjustment.',
    'For tenant feeders, EV depots or un-metered subpanels in SMUD territory, a 30-day calibrated C-10 logger study provides phase-by-phase proof.',
  ],
  municipal: [
    'Municipal utilities (Pasadena, Glendale, Burbank, Anaheim, Riverside, IID) often lack self-serve 15-minute Green Button CSV portals for commercial accounts.',
    'A continuous 30-day C-10 power logger study (2,880 15-minute intervals) satisfies NEC 220.87 / 2025 CEC when 12-month utility interval data is unavailable.',
    'Verify whether your municipal utility also requires a separate service-planning load sheet alongside the city building department submittal.',
  ],
};

function phaseFactor(phase: ServicePhase): number {
  if (phase === '1p-240') return 240 / 1000;
  if (phase === '3p-208') return (208 * Math.sqrt(3)) / 1000;
  return (480 * Math.sqrt(3)) / 1000;
}

function splitCsvLine(line: string): string[] {
  const out: string[] = [];
  let cur = '';
  let inQuotes = false;
  for (let i = 0; i < line.length; i++) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        cur += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === ',' && !inQuotes) {
      out.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  out.push(cur.trim());
  return out;
}

function parseTimestampMs(raw: string): number {
  const clean = raw.trim().replace(/^"(.*)"$/, '$1');
  if (!clean) return NaN;
  const direct = Date.parse(clean);
  if (Number.isFinite(direct)) return direct;
  // Support MM/DD/YYYY HH:MM
  const m = clean.match(/^(\d{1,2})\/(\d{1,2})\/(\d{2,4})(?:\s+(\d{1,2}):(\d{2})(?::(\d{2}))?(?:\s*(AM|PM))?)?$/i);
  if (!m) return NaN;
  let year = Number(m[3]);
  if (year < 100) year += 2000;
  let hour = m[4] ? Number(m[4]) : 0;
  const min = m[5] ? Number(m[5]) : 0;
  const sec = m[6] ? Number(m[6]) : 0;
  const ampm = m[7]?.toUpperCase();
  if (ampm === 'PM' && hour < 12) hour += 12;
  if (ampm === 'AM' && hour === 12) hour = 0;
  return Date.UTC(year, Number(m[1]) - 1, Number(m[2]), hour, min, sec);
}

export function parseGreenButtonCsv(csvText: string): GreenButtonCsvSummary | null {
  const lines = csvText
    .replace(/^\uFEFF/, '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length < 2) return null;

  // Locate header row (PG&E / SCE Green Button CSVs include 4-6 metadata rows above the header)
  let headerIdx = -1;
  let headers: string[] = [];
  for (let i = 0; i < Math.min(lines.length, 25); i++) {
    const cols = splitCsvLine(lines[i]).map((c) => c.toLowerCase());
    const hasTime = cols.some((c) => /(date|time|start|interval|timestamp)/.test(c));
    const hasVal = cols.some((c) => /(kw|kwh|usage|demand|value|consumption|energy)/.test(c));
    if (cols.length >= 2 && hasTime && hasVal) {
      headerIdx = i;
      headers = cols;
      break;
    }
  }
  if (headerIdx === -1) return null;

  const dateCol = headers.findIndex((h) => /^date$|\bdate\b|interval_start|timestamp|start_time/.test(h));
  const startTimeCol = headers.findIndex(
    (h, idx) => idx !== dateCol && /(start\s*time|time|start)/.test(h) && !/end/.test(h),
  );
  const kwCol = headers.findIndex((h) => /\bkw\b|demand_kw|demand\s*\(kw\)|avg\s*kw|power/.test(h) && !/kwh/.test(h));
  const kwhCol = headers.findIndex((h) => /kwh|usage|consumption|energy/.test(h));
  const unitsCol = headers.findIndex((h) => /^units?$/.test(h));

  const valCol = kwCol !== -1 ? kwCol : kwhCol;
  if (valCol === -1) return null;

  const parsed: Array<{ tsMs: number; tsLabel: string; rawVal: number; unitHint: string }> = [];
  for (let i = headerIdx + 1; i < lines.length; i++) {
    const cols = splitCsvLine(lines[i]);
    if (cols.length <= valCol) continue;
    const rawNumStr = cols[valCol].replace(/[$,\s]/g, '').replace(/[^0-9.\-+eE]/g, '');
    const rawVal = Number(rawNumStr);
    if (!Number.isFinite(rawVal) || rawVal < 0) continue;

    let tsLabel = '';
    if (dateCol !== -1 && startTimeCol !== -1 && cols[dateCol] && cols[startTimeCol]) {
      tsLabel = `${cols[dateCol]} ${cols[startTimeCol]}`;
    } else if (dateCol !== -1 && cols[dateCol]) {
      tsLabel = cols[dateCol];
    } else if (startTimeCol !== -1 && cols[startTimeCol]) {
      tsLabel = cols[startTimeCol];
    } else {
      tsLabel = cols[0] || `Row ${i}`;
    }
    const tsMs = parseTimestampMs(tsLabel);
    const unitHint = unitsCol !== -1 && cols[unitsCol] ? cols[unitsCol].toLowerCase() : '';
    parsed.push({ tsMs, tsLabel, rawVal, unitHint });
  }

  if (parsed.length === 0) return null;

  const validTimes = parsed.filter((p) => Number.isFinite(p.tsMs)).sort((a, b) => a.tsMs - b.tsMs);
  let intervalMinutes: number | null = null;
  let missingIntervals = 0;
  let spanDays = 0;

  if (validTimes.length >= 2) {
    const diffs: number[] = [];
    for (let i = 1; i < Math.min(validTimes.length, 400); i++) {
      const dMin = Math.round((validTimes[i].tsMs - validTimes[i - 1].tsMs) / 60000);
      if (dMin > 0 && dMin <= 1440) diffs.push(dMin);
    }
    if (diffs.length > 0) {
      diffs.sort((a, b) => a - b);
      intervalMinutes = diffs[Math.floor(diffs.length / 2)];
    }
    spanDays = (validTimes[validTimes.length - 1].tsMs - validTimes[0].tsMs) / 86400000;
    if (intervalMinutes && intervalMinutes > 0) {
      for (let i = 1; i < validTimes.length; i++) {
        const gapMin = (validTimes[i].tsMs - validTimes[i - 1].tsMs) / 60000;
        if (gapMin > intervalMinutes * 1.5) {
          missingIntervals += Math.max(1, Math.round(gapMin / intervalMinutes) - 1);
        }
      }
    }
  }

  const headerSaysKwh = kwCol === -1 && (kwhCol !== -1 || parsed.some((p) => p.unitHint.includes('kwh')));
  const effectiveMinutes = intervalMinutes || 15;
  const kwhToKwMultiplier = headerSaysKwh ? 60 / effectiveMinutes : 1;
  const valueMode: GreenButtonCsvSummary['valueMode'] = headerSaysKwh
    ? 'kwh-converted'
    : kwCol !== -1
      ? 'kw'
      : 'unknown';

  let peakKw = -1;
  let peakTimestamp = '';
  for (const row of parsed) {
    const kw = row.rawVal * kwhToKwMultiplier;
    if (kw > peakKw) {
      peakKw = kw;
      peakTimestamp = row.tsLabel;
    }
  }

  const warnings: string[] = [];
  if (intervalMinutes && intervalMinutes > 15) {
    warnings.push(
      `Detected ${intervalMinutes}-minute intervals instead of 15-minute intervals. California AHJs routinely reject hourly utility exports under NEC 220.87 because 60-minute averages hide 15-minute peaks.`,
    );
  }
  if (spanDays > 0 && spanDays < 29.5) {
    warnings.push(
      `File spans only ${spanDays.toFixed(1)} days—less than the 30-day minimum continuous recording exception (or 365-day utility history) required by NEC 220.87.`,
    );
  } else if (spanDays >= 29.5 && spanDays < 360) {
    warnings.push(
      `File spans ${spanDays.toFixed(0)} days (under 12 months). For a 30-day NEC 220.87 submittal, verify the window captures peak seasonal heating/cooling demand or pair with a C-10 field study.`,
    );
  }
  if (missingIntervals > 0) {
    warnings.push(
      `Detected approximately ${missingIntervals} missing interval gap(s). Plan checkers may question discontinuous utility exports.`,
    );
  }
  if (valueMode === 'kwh-converted') {
    warnings.push(
      `Values were labeled in kWh and converted to average demand kW using ×${kwhToKwMultiplier.toFixed(2)} for ${effectiveMinutes}-minute intervals.`,
    );
  }

  return {
    rowsParsed: parsed.length,
    intervalMinutes,
    valueMode,
    peakKw: Math.max(0, peakKw),
    peakTimestamp,
    firstTimestamp: validTimes.length ? validTimes[0].tsLabel : parsed[0].tsLabel,
    lastTimestamp: validTimes.length ? validTimes[validTimes.length - 1].tsLabel : parsed[parsed.length - 1].tsLabel,
    spanDays,
    missingIntervals,
    warnings,
  };
}

export function evaluateGreenButtonLoadStudy(input: GreenButtonEvalInput): GreenButtonEvalResult | null {
  if (!Number.isFinite(input.serviceAmps) || input.serviceAmps <= 0) return null;
  if (!Number.isFinite(input.peakKw) || input.peakKw < 0) return null;
  if (!Number.isFinite(input.newLoadValue) || input.newLoadValue < 0) return null;

  const factor = phaseFactor(input.phase);
  const serviceCapacityKw = input.serviceAmps * factor;
  const peakKw = input.peakKw;
  const peakAmps = peakKw / factor;
  const factoredExistingKw = peakKw * 1.25;
  const newLoadKw = input.newLoadUnit === 'kw' ? input.newLoadValue : input.newLoadValue * factor;
  const newLoadAmps = newLoadKw / factor;
  const projectedTotalKw = factoredExistingKw + newLoadKw;
  const headroomKw = serviceCapacityKw - projectedTotalKw;
  const headroomAmps = headroomKw / factor;
  const projectedPct = serviceCapacityKw > 0 ? Math.min(150, Math.round((projectedTotalKw / serviceCapacityKw) * 100)) : 0;
  const passesMath = headroomKw >= 0;

  const rejectionFlags: string[] = [];
  if (input.hasSolarOrBess) {
    rejectionFlags.push(
      'Behind-the-meter solar PV or battery storage masks true building demand on utility Green Button meters—NEC 220.87 requires measuring actual load independent of PV/BESS export with a physical 30-day logger.',
    );
  }
  if (input.csvSummary) {
    for (const w of input.csvSummary.warnings) {
      if (!w.startsWith('Values were labeled in kWh')) {
        rejectionFlags.push(w);
      }
    }
  } else {
    rejectionFlags.push(
      'No 15-minute utility CSV loaded yet—verify you have 12 continuous months of 15-minute interval data (not monthly kWh bills) or schedule a 30-day calibrated C-10 logger study.',
    );
  }

  const needsPhysicalStudy =
    input.hasSolarOrBess ||
    !input.csvSummary ||
    (input.csvSummary.intervalMinutes !== null && input.csvSummary.intervalMinutes > 15) ||
    input.csvSummary.spanDays < 29.5 ||
    input.csvSummary.missingIntervals > 8;

  let verdict: string;
  let summary: string;

  if (!passesMath) {
    verdict = 'Exceeds 125% NEC 220.87 service capacity';
    summary = `At ${peakKw.toFixed(1)} kW existing peak, 125% existing (${factoredExistingKw.toFixed(1)} kW) plus ${newLoadKw.toFixed(1)} kW new load exceeds your ${input.serviceAmps}A rating by ${Math.abs(headroomKw).toFixed(1)} kW. Consider NEC 625.42 EV load management, phasing, or verifying true phase-by-phase demand with a 30-day C-10 study.`;
  } else if (needsPhysicalStudy) {
    verdict = 'Headroom math passes — 30-day C-10 study recommended';
    summary = `Your numbers leave +${headroomKw.toFixed(1)} kW (+${headroomAmps.toFixed(0)} A) of spare NEC 220.87 headroom on ${UTILITY_LABELS[input.utility]}, but plan-check flags below mean a calibrated 30-day AEMC PEL 103 field study is the safest way to clear your AHJ without a switchgear upgrade.`;
  } else {
    verdict = 'Passes NEC 220.87 125% headroom check';
    summary = `Your 15-minute dataset leaves +${headroomKw.toFixed(1)} kW (+${headroomAmps.toFixed(0)} A) of verified capacity on your ${input.serviceAmps}A service (${projectedPct}% utilized under 2025 CEC / NEC 220.87). Confirm meter-to-panel match and seasonal representation before submitting to plan check.`;
  }

  return {
    serviceCapacityKw,
    peakKw,
    peakAmps,
    factoredExistingKw,
    newLoadKw,
    newLoadAmps,
    projectedTotalKw,
    headroomKw,
    headroomAmps,
    projectedPct,
    passesMath,
    needsPhysicalStudy,
    verdict,
    summary,
    rejectionFlags,
    utilityNotes: UTILITY_GUIDANCE[input.utility],
  };
}
