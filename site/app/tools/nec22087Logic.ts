export type PropertyType =
  | 'commercial'
  | 'restaurant'
  | 'medical'
  | 'warehouse'
  | 'multifamily'
  | 'residential';

export type UtilityId =
  | 'ladwp'
  | 'sce'
  | 'sdge'
  | 'pasadena'
  | 'glendale'
  | 'burbank'
  | 'pge'
  | 'other';

export type PhaseId = '1p-240' | '3p-208' | '3p-480';

export type NewLoadType = 'ev' | 'kitchen' | 'adu' | 'hvac' | 'medical' | 'machinery';

export type DemandDataState = 'need-30d' | 'interval-12m';

export type LoadUnit = 'kw' | 'amps';

export interface Nec22087Input {
  propertyType: PropertyType;
  utility: UtilityId;
  serviceAmps: number;
  phase: PhaseId;
  newLoadType: NewLoadType;
  loadUnit: LoadUnit;
  newLoadValue: number;
  hasDemandData: DemandDataState;
  existingPeakKw: number | null;
}

export interface Nec22087Result {
  verdict: string;
  summary: string;
  qualifiesForStudy: boolean;
  serviceCapacityKw: number;
  newLoadKw: number;
  newLoadAmps: number;
  maxAllowableExistingKw: number;
  maxAllowableExistingAmps: number;
  factoredExistingKw: number | null;
  projectedTotalKw: number | null;
  projectedPct: number;
  headroomKw: number | null;
  formulaText: string;
  avoidedUpgradeRange: string;
  checklist: string[];
  timeline: [string, string][];
  ahjLabel: string;
  loadNote: string;
}

const SQRT3 = Math.sqrt(3);

export const phaseConfigs: Record<PhaseId, { label: string; volts: number; multiplier: number }> = {
  '1p-240': { label: '120/240V Single-Phase', volts: 240, multiplier: 1 },
  '3p-208': { label: '120/208V 3-Phase', volts: 208, multiplier: SQRT3 },
  '3p-480': { label: '277/480V 3-Phase', volts: 480, multiplier: SQRT3 },
};

const utilityChecklists: Record<UtilityId, { ahj: string; items: string[] }> = {
  ladwp: {
    ahj: 'LADBS Plan Check & LADWP',
    items: [
      'LADBS Electrical Plan Check package citing LAEC / NEC 220.87 existing load verification.',
      'Continuous 30-day 15-minute peak demand recording (2,880 intervals) or verified 12-month LADWP 15-minute interval export.',
      'California C-10 contractor certification letter (CSLB #994593) with recorder serial, CT locations and calibration dates.',
      'Updated single-line diagram showing main switchgear rating, bus/breaker size, existing demand × 1.25 and proposed new load.',
      'If modifying service equipment or adding commercial EV metering, check LADWP EVSD / Electric Service Requirements (ESR).',
    ],
  },
  sce: {
    ahj: 'Local City / County AHJ & SCE',
    items: [
      'Local city or county Building & Safety plan check submittal under California Electrical Code (CEC) §220.87.',
      '12-month SCE 15-minute Green Button interval CSV (if meter matches target service) or 30-day C-10 continuous recording.',
      'Per-phase amperage and kW peak log verifying no single phase exceeds switchgear rating at 125% existing + new load.',
      'Single-line diagram and equipment load schedule; confirm whether local AHJ requires a California PE stamp above 400A.',
      'SCE Electric Service Requirements (Green Book) check only if service size or meter configuration changes.',
    ],
  },
  sdge: {
    ahj: 'San Diego DSD / Local AHJ & SDG&E',
    items: [
      'City/County of San Diego Development Services (or local AHJ) submittal referencing CEC / NEC 220.87.',
      'SDG&E 15-minute interval demand history or 30-day C-10 continuous metering report with timestamped CSV.',
      'Load calculation sheet showing (1.25 × existing max demand) + proposed new load within rated service capacity.',
      'Verify solar PV or battery storage is excluded or metered separately per NEC 220.87 Exception.',
    ],
  },
  pasadena: {
    ahj: 'City of Pasadena Building & Safety / PWP',
    items: [
      'Pasadena Building & Safety electrical plan check citing CEC 220.87 existing demand method.',
      '30-day continuous 15-minute peak demand study by a licensed C-10 contractor (or verified PWP 15-minute demand log).',
      'Pasadena Water & Power (PWP) Regulation 21 / ESR review if touching the utility service or main meter.',
      'Single-line diagram, panel schedule and per-phase peak demand summary.',
    ],
  },
  glendale: {
    ahj: 'City of Glendale Building & Safety / GWP',
    items: [
      'Glendale Permit Services electrical plan check submittal under CEC / NEC 220.87.',
      '30-day continuous 15-minute load study report with raw CSV intervals and C-10 contractor letter.',
      'Glendale Water & Power (GWP) customer engineering coordination if modifying meter or service equipment.',
      'Load summary proving (1.25 × existing max demand) + new load stays below main breaker and bus rating.',
    ],
  },
  burbank: {
    ahj: 'City of Burbank Building & Safety / BWP',
    items: [
      'Burbank Building & Safety plan check submittal under CEC / NEC 220.87.',
      '30-day continuous 15-minute peak demand log from calibrated power recorder (or verified BWP interval data).',
      'Burbank Water & Power (BWP) electrical engineering review if service switchgear or metering changes.',
      'Updated single-line diagram and equipment load schedule showing 125% headroom.',
    ],
  },
  pge: {
    ahj: 'Local CA AHJ & PG&E',
    items: [
      'Local Building Department electrical plan check package referencing CEC §220.87.',
      'PG&E 15-minute interval data verification (Share My Data / Green Button) or 30-day C-10 continuous field recording.',
      'Confirm no solar PV or battery storage masks true building demand on the utility meter (NEC 220.87 Exception).',
      'Single-line diagram, per-phase load balance and C-10 / PE calculation sheet per local jurisdiction rules.',
    ],
  },
  other: {
    ahj: 'Local California AHJ & Serving Utility',
    items: [
      'Local Building & Safety electrical plan check submittal citing California Electrical Code (Title 24 Part 3) §220.87.',
      '30-day continuous 15-minute peak demand study by a California C-10 contractor or verified 12-month 15-minute utility records.',
      'Single-line diagram and load summary documenting (1.25 × existing max demand) + new load within service capacity.',
      'Confirm whether the AHJ requires a California PE stamp for commercial services over 400A or complex switchgear.',
    ],
  },
};

const loadTypeNotes: Record<NewLoadType, string> = {
  ev: 'EV chargers are continuous loads (125% branch sizing). Pairing a 30-day NEC 220.87 study with UL-listed EV Energy Management Systems (EMS / dynamic load sharing) can multiply port count without upgrading switchgear.',
  kitchen: 'Commercial kitchens carry high intermittent heating, hood and refrigeration peaks. Record across your busiest weekend service and warm HVAC afternoons so the 30-day peak is defensible at plan check.',
  adu: 'Adding an ADU or whole-home electrification often triggers service upgrade quotes. Verify whether the dwelling optional method (§220.82) or a 30-day §220.87 study clears the existing 100A–200A service.',
  hvac: 'NEC 220.87 requires capturing the higher of heating or cooling seasonal peaks—or applying an AHJ-approved seasonal HVAC adjustment if recording outside peak summer/winter weather.',
  medical: 'Imaging (X-Ray, CT, MRI) includes momentary inrush and dedicated feeder voltage-drop limits. Confirm both 15-minute peak demand and equipment momentary kVA requirements with your MEP engineer.',
  machinery: 'Tenant improvements and production machinery should be evaluated on both the main service and the specific sub-feeder supplying the suite—one building meter rarely proves subpanel headroom.',
};

function avoidedUpgradeRange(serviceAmps: number, propertyType: PropertyType): string {
  if (serviceAmps >= 1200) return '$150,000 – $250,000+';
  if (serviceAmps >= 600) return '$75,000 – $165,000+';
  if (serviceAmps >= 400) return propertyType === 'residential' ? '$18,000 – $45,000' : '$35,000 – $95,000';
  if (serviceAmps >= 200) return propertyType === 'residential' ? '$12,000 – $35,000' : '$30,000 – $75,000';
  return '$8,500 – $25,000';
}

export function evaluateNec22087(input: Nec22087Input): Nec22087Result | null {
  const cfg = phaseConfigs[input.phase];
  if (!cfg) return null;
  if (!Number.isFinite(input.serviceAmps) || input.serviceAmps <= 0) return null;
  if (!Number.isFinite(input.newLoadValue) || input.newLoadValue < 0) return null;
  if (input.existingPeakKw !== null && (!Number.isFinite(input.existingPeakKw) || input.existingPeakKw < 0)) {
    return null;
  }

  const serviceCapacityKw = (cfg.volts * input.serviceAmps * cfg.multiplier) / 1000;
  const kwPerAmp = (cfg.volts * cfg.multiplier) / 1000;
  const newLoadKw = input.loadUnit === 'kw' ? input.newLoadValue : input.newLoadValue * kwPerAmp;
  const newLoadAmps = input.loadUnit === 'amps' ? input.newLoadValue : input.newLoadValue / kwPerAmp;

  const maxAllowableExistingKw = Math.max(0, (serviceCapacityKw - newLoadKw) / 1.25);
  const maxAllowableExistingAmps = Math.max(0, (input.serviceAmps - newLoadAmps) / 1.25);

  const hasPeak = input.existingPeakKw !== null;
  const factoredExistingKw = hasPeak ? input.existingPeakKw! * 1.25 : null;
  const projectedTotalKw = factoredExistingKw !== null ? factoredExistingKw + newLoadKw : null;
  const headroomKw = projectedTotalKw !== null ? serviceCapacityKw - projectedTotalKw : null;

  const newLoadShare = (newLoadKw / serviceCapacityKw) * 100;
  const projectedPct = projectedTotalKw !== null ? (projectedTotalKw / serviceCapacityKw) * 100 : newLoadShare;

  let verdict: string;
  let summary: string;
  let qualifiesForStudy = true;

  if (newLoadKw >= serviceCapacityKw) {
    qualifiesForStudy = false;
    verdict = 'Main service upgrade or EMS required';
    summary =
      'The planned new load alone meets or exceeds the rated capacity of your existing service. A 30-day load study cannot create room above the main breaker rating—either reduce/manage the new load with an Energy Management System (EMS) or plan a main service upgrade.';
  } else if (projectedTotalKw !== null && projectedTotalKw > serviceCapacityKw) {
    qualifiesForStudy = false;
    verdict = 'Exceeds 125% limit — EMS or upgrade needed';
    summary = `Using 1.25 × your entered existing peak plus the planned load exceeds the service rating by ${Math.abs(headroomKw!).toFixed(1)} kW. Consider dynamic load management (EMS), load shedding, phasing the installation or budgeting a service upgrade.`;
  } else if (projectedTotalKw !== null && projectedTotalKw <= serviceCapacityKw) {
    if (input.hasDemandData === 'interval-12m') {
      verdict = 'Likely qualifies with 12-month utility data';
      summary = `Projected demand (${projectedTotalKw.toFixed(1)} kW, or ${projectedPct.toFixed(1)}% of capacity) fits inside your service with ${headroomKw!.toFixed(1)} kW of headroom. Verify 15-minute interval continuity, absence of unmeasured solar/BESS and exact feeder coverage before filing—if any gap exists, run a 30-day C-10 study.`;
    } else {
      verdict = 'Strong candidate for 30-day NEC 220.87 study';
      summary = `Projected demand stays within your service with ${headroomKw!.toFixed(1)} kW of headroom. A 30-day C-10 continuous recording verifies actual peak demand for plan check and can help avoid a ${avoidedUpgradeRange(input.serviceAmps, input.propertyType)} main service upgrade.`;
    }
  } else if (newLoadShare > 75) {
    verdict = 'Tight headroom — load study + EMS recommended';
    summary = `The new load uses ${newLoadShare.toFixed(0)}% of your service rating, leaving room for at most ${maxAllowableExistingKw.toFixed(1)} kW (${maxAllowableExistingAmps.toFixed(0)} A) of existing peak demand under the 125% rule. Pair a 30-day load study with load management (EMS) or prepare a service upgrade budget.`;
  } else if (input.hasDemandData === 'interval-12m') {
    verdict = 'Check 12-month 15-min peak against limit';
    summary = `If your verified 12-month 15-minute peak stayed at or below ${maxAllowableExistingKw.toFixed(1)} kW (${maxAllowableExistingAmps.toFixed(0)} A) with no solar/BESS distortion and covers the target panel, you may qualify under NEC 220.87 without field logging. Otherwise schedule a 30-day C-10 study.`;
  } else {
    verdict = 'Eligible for 30-day NEC 220.87 load study';
    summary = `As long as your 30-day measured peak demand stays at or below ${maxAllowableExistingKw.toFixed(1)} kW (${maxAllowableExistingAmps.toFixed(0)} A), your planned load fits under NEC 220.87—potentially avoiding a ${avoidedUpgradeRange(input.serviceAmps, input.propertyType)} service upgrade.`;
  }

  const formulaText =
    projectedTotalKw !== null
      ? `1.25 × ${input.existingPeakKw!.toFixed(1)} kW (${factoredExistingKw!.toFixed(1)} kW) + ${newLoadKw.toFixed(1)} kW new = ${projectedTotalKw.toFixed(1)} kW vs. ${serviceCapacityKw.toFixed(1)} kW service rating`
      : `(${serviceCapacityKw.toFixed(1)} kW service − ${newLoadKw.toFixed(1)} kW new) ÷ 1.25 = ${maxAllowableExistingKw.toFixed(1)} kW max existing peak`;

  const util = utilityChecklists[input.utility];
  const checklist = [...util.items];
  if (input.propertyType === 'multifamily') {
    checklist.push(
      'Confirm whether the meter serves the house/garage common panel only or includes residential tenant units.',
    );
  } else if (input.propertyType === 'commercial' || input.propertyType === 'warehouse') {
    checklist.push(
      'Verify whether the new load taps the main switchboard or a downstream subpanel (downstream feeders need feeder-level metering).',
    );
  } else if (input.propertyType === 'residential') {
    checklist.push(
      'Compare NEC 220.82 residential optional calculation first—some cities clear 200A dwellings without a 30-day recorder.',
    );
  }

  const timeline: [string, string][] =
    input.hasDemandData === 'interval-12m'
      ? [
          ['Days 1–3', 'Download 12-month 15-min utility CSV & verify meter/feeder match (or confirm if PV/BESS requires field logging).'],
          ['Days 4–7', 'Run 125% NEC 220.87 peak calculation, update single-line diagram & prepare AHJ submittal package.'],
          ['Fallback (if gaps)', 'If utility data is hourly-only, incomplete or net-metered with solar, install C-10 logger for 30-day continuous study.'],
        ]
      : [
          ['Day 1 · Logger install', 'C-10 electrician installs calibrated AEMC PEL 103 or Hioki 3169-20 CT clamps at target switchboard/feeder (typically no shutdown).'],
          ['Days 1–30 · Recording', 'Continuous 15-minute interval logging (2,880 intervals) capturing peak weekday, weekend and HVAC/operating cycles.'],
          ['Days 31–33 · Report', 'Remove recorder, validate CSV intervals, compute 125% NEC 220.87 headroom and deliver certified C-10 PDF + CSV for plan check or PE stamp.'],
        ];

  return {
    verdict,
    summary,
    qualifiesForStudy,
    serviceCapacityKw,
    newLoadKw,
    newLoadAmps,
    maxAllowableExistingKw,
    maxAllowableExistingAmps,
    factoredExistingKw,
    projectedTotalKw,
    projectedPct,
    headroomKw,
    formulaText,
    avoidedUpgradeRange: avoidedUpgradeRange(input.serviceAmps, input.propertyType),
    checklist,
    timeline,
    ahjLabel: util.ahj,
    loadNote: loadTypeNotes[input.newLoadType],
  };
}
