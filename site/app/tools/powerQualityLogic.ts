export type PqUtility = 'ladwp' | 'sce' | 'sdge' | 'pge' | 'smud';
export type PqFacility = 'cnc-vfd' | 'studio' | 'medical' | 'ev-bess' | 'kitchen-cold' | 'office-it';
export type PqSymptom = 'nuisance-trips' | 'voltage-sags' | 'hot-neutral' | 'pf-penalty' | 'ieee-519-check';

export interface PowerQualityInput {
  utility: PqUtility;
  facility: PqFacility;
  symptom: PqSymptom;
  peakKw: number;
  powerFactor: number;
  thdVoltagePct: number;
  phaseVoltage: '208' | '480';
}

export interface PowerQualityResult {
  apparentKva: number;
  wastedKva: number;
  reactiveKvar: number;
  pfStatus: 'Good' | 'Watch' | 'Penalty risk';
  estMonthlyPfPenaltyLow: number;
  estMonthlyPfPenaltyHigh: number;
  ieee519Status: 'Compliant (≤ 5%)' | 'Borderline (5–8%)' | 'Exceeds IEEE 519 (> 8%)';
  recommendedDays: string;
  severity: 'High priority' | 'Moderate priority' | 'Baseline verification';
  verdict: string;
  summary: string;
  likelyCulprits: string[];
  pel103Checks: string[];
  utilityNote: string;
}

const UTILITY_PF_NOTES: Record<PqUtility, string> = {
  ladwp:
    'LADWP commercial schedules (A-2 / A-3) apply power-factor adjustments when monthly average or peak power factor drops below 0.85–0.90 and require clean IEEE 519 compliance at the service point.',
  sce:
    'Southern California Edison (SCE) TOU-GS-2, TOU-GS-3 and TOU-8 tariffs assess monthly power factor / kVAR charges below ~0.85–0.90 PF and scrutinize VFD/inverter harmonic injection.',
  sdge:
    'SDG&E commercial demand tariffs (AL-TOU / DG-R) penalize low power factor via elevated kVA/kVAR charges and require voltage/harmonic verification for large VFDs, chillers and EV/BESS interconnects.',
  pge:
    'PG&E B-19 / B-20 commercial tariffs adjust billing when power factor falls below 0.85 and review harmonic distortion under Rule 2 / IEEE 519 on industrial and EV/solar sites.',
  smud:
    'SMUD commercial demand schedules charge for excess reactive demand (kVAR) when power factor slips below 0.90–0.95, making a 7–14 day PEL 103 power-factor audit fast to pay back.',
};

const FACILITY_CULPRITS: Record<PqFacility, string[]> = {
  'cnc-vfd': [
    '6-pulse Variable Frequency Drives (VFDs) on CNC spindles, compressors and conveyors injecting 5th, 7th, 11th and 13th harmonic currents.',
    'Motor inrush and regenerative braking causing local 480V bus sags and nuisance electronic trip faults.',
    'Unbalanced single-phase auxiliary loads shifting phase voltages and inflating neutral or ground currents.',
  ],
  studio: [
    'LED walls, stage dimmers and switch-mode power supplies generating heavy 3rd, 9th and 15th (triplen) harmonics that add up on the shared neutral conductor.',
    'Neutral-to-ground voltage rise or loose panel lugs causing audio hum, camera/server resets or rack UPS transfers.',
    'Intermittent HVAC chiller starts dragging down 208V studio feeders during shoots or renders.',
  ],
  medical: [
    'MRI, CT, CBCT and X-ray pulse loads requiring tight voltage-drop and IEEE 519 harmonic limits for OEM commissioning and warranty compliance.',
    'Shared building HVAC or elevator starts introducing momentary voltage sags on sensitive imaging feeders.',
    'Harmonic distortion from UPS units and lab power supplies heating isolation transformers.',
  ],
  'ev-bess': [
    'DC fast charger rectifiers and solar/BESS inverters injecting high-order harmonics or driving local bus voltage above inverter trip thresholds.',
    'Asymmetric Level 2 EV charger banks causing severe phase-to-phase imbalance on 208V/480V switchboards.',
    'Utility interconnection requests requiring baseline IEEE 519 THD and 30-day NEC 220.87 demand proof.',
  ],
  'kitchen-cold': [
    'Walk-in refrigeration compressors, variable-speed exhaust hoods and induction cooktops cycling simultaneously and tripping main or feeder breakers.',
    'Poor inductive power factor from continuous compressor motors inflating apparent kVA and utility PF surcharges.',
    'Overloaded 208V/120V subpanel phases causing hot breaker lugs and premature thermal tripping.',
  ],
  'office-it': [
    'Dense server racks, UPS rectifiers and LED driver arrays producing elevated 3rd/5th harmonics and overheating shared neutrals.',
    'Unexpected UPS battery transfers triggered by utility or internal building voltage sags.',
    'Phase imbalance across floor distribution panels triggering nuisance electronic breaker trips.',
  ],
};

const SYMPTOM_CHECKS: Record<PqSymptom, { days: string; checks: string[] }> = {
  'nuisance-trips': {
    days: '7–14 days continuous (1-min & 15-min intervals)',
    checks: [
      'Correlate exact trip timestamps against RMS current spikes, phase-by-phase L1/L2/L3 load imbalance and voltage dips.',
      'Measure H1–H50 current harmonics (THD-F / THD-R) to spot non-linear distortion confusing electronic trip units.',
      'Verify neutral current magnitude and panelboard thermal/lug integrity before replacing breakers.',
    ],
  },
  'voltage-sags': {
    days: '7–14 days continuous across full shift cycles',
    checks: [
      'Log continuous L-L and L-N RMS voltage across all three phases to isolate utility-side sags vs. internal motor-start drops.',
      'Compare simultaneous current surges against voltage dips to pinpoint the exact offending chiller, VFD or compressor.',
      'Export timestamped CSV/PDF evidence for utility (LADWP/SCE/PG&E/SDG&E/SMUD) voltage complaints or UPS sizing.',
    ],
  },
  'hot-neutral': {
    days: '7 days continuous during peak lighting/IT load',
    checks: [
      'Measure neutral conductor RMS current directly alongside phase currents to catch neutral loads exceeding 100% of phase ampacity.',
      'Break out 3rd, 9th and 15th triplen harmonic orders (H1–H50) responsible for zero-sequence neutral stacking.',
      'Document transformer kVA loading and harmonic derating for K-factor transformer or harmonic-filter sizing.',
    ],
  },
  'pf-penalty': {
    days: '14–30 days across representative billing load',
    checks: [
      'Record True Power Factor (PF), Displacement Power Factor (DPF), kW, kVA and reactive kVAR across every shift.',
      'Separate inductive lag (solvable with capacitor banks) from harmonic distortion PF (which requires detuned or active filters).',
      'Quantify reclaimed switchboard kVA capacity and estimated monthly utility bill savings.',
    ],
  },
  'ieee-519-check': {
    days: '7–30 days continuous (pair with NEC 220.87 if expanding)',
    checks: [
      'Capture continuous H1–H50 individual voltage and current harmonics plus THD-V and THD-I across operating cycles.',
      'Compare measured voltage THD against IEEE 519-2022 limits (8.0% total / 5.0% individual harmonic at ≤1 kV).',
      'Deliver clean CSV/PDF datasets directly to your electrical PE for stamped IEEE 519 / ETAP / SKM mitigation design if needed.',
    ],
  },
};

export function evaluatePowerQuality(input: PowerQualityInput): PowerQualityResult | null {
  if (!Number.isFinite(input.peakKw) || input.peakKw <= 0 || input.peakKw > 50000) return null;
  if (!Number.isFinite(input.powerFactor) || input.powerFactor < 0.3 || input.powerFactor > 1.0) return null;
  if (!Number.isFinite(input.thdVoltagePct) || input.thdVoltagePct < 0 || input.thdVoltagePct > 50) return null;

  const pf = input.powerFactor;
  const apparentKva = input.peakKw / pf;
  const targetKva = input.peakKw / 0.95;
  const wastedKva = Math.max(0, apparentKva - targetKva);
  const reactiveKvar = Math.sqrt(Math.max(0, apparentKva * apparentKva - input.peakKw * input.peakKw));

  const pfStatus: PowerQualityResult['pfStatus'] =
    pf < 0.85 ? 'Penalty risk' : pf < 0.92 ? 'Watch' : 'Good';

  // Conservative commercial California utility PF surcharge estimate ($/kVAR or % demand adjustment)
  const excessKvar = Math.max(0, reactiveKvar - input.peakKw * Math.tan(Math.acos(0.9)));
  const estMonthlyPfPenaltyLow = pf < 0.88 ? Math.round(excessKvar * 0.45) : 0;
  const estMonthlyPfPenaltyHigh = pf < 0.88 ? Math.round(excessKvar * 1.35) : 0;

  const ieee519Status: PowerQualityResult['ieee519Status'] =
    input.thdVoltagePct > 8.0
      ? 'Exceeds IEEE 519 (> 8%)'
      : input.thdVoltagePct > 5.0
        ? 'Borderline (5–8%)'
        : 'Compliant (≤ 5%)';

  const symptomInfo = SYMPTOM_CHECKS[input.symptom];

  const isHigh =
    input.thdVoltagePct > 8.0 ||
    pf < 0.82 ||
    input.symptom === 'hot-neutral' ||
    input.symptom === 'nuisance-trips';
  const isMod = !isHigh && (input.thdVoltagePct > 5.0 || pf < 0.9 || input.symptom === 'voltage-sags' || input.symptom === 'pf-penalty');

  const severity: PowerQualityResult['severity'] = isHigh
    ? 'High priority'
    : isMod
      ? 'Moderate priority'
      : 'Baseline verification';

  let verdict: string;
  let summary: string;

  if (input.thdVoltagePct > 8.0) {
    verdict = 'Exceeds IEEE 519-2022 voltage THD limit — diagnostic study needed';
    summary = `Voltage THD of ${input.thdVoltagePct.toFixed(1)}% exceeds the 8.0% IEEE 519-2022 threshold for ≤1 kV systems, risking transformer overheating, nuisance breaker trips and equipment faults. Deploy a 7–14 day calibrated AEMC PEL 103 harmonic study to isolate the offending orders (H1–H50).`;
  } else if (pf < 0.85) {
    verdict = 'Low power factor — switchboard kVA waste & utility penalty risk';
    summary = `Running ${input.peakKw.toFixed(0)} kW at ${pf.toFixed(2)} PF draws ${apparentKva.toFixed(1)} kVA (wasting ~${wastedKva.toFixed(1)} kVA of capacity vs. 0.95 PF). A calibrated PEL 103 study separates inductive lag from harmonic distortion before you buy capacitors or filters.`;
  } else if (input.symptom === 'hot-neutral' || input.symptom === 'nuisance-trips' || input.symptom === 'voltage-sags') {
    verdict = 'Active power-quality fault symptoms — 7–14 day PEL 103 logging recommended';
    summary = `Intermittent trips, voltage sags and hot neutrals rarely show up during a 10-minute spot check. Continuous 7–14 day 3-phase PEL 103 recording captures exact timestamps, phase balance and H1–H50 harmonics across every shift.`;
  } else {
    verdict = 'Baseline IEEE 519 & power-quality verification';
    summary = `Entered values (${input.thdVoltagePct.toFixed(1)}% THD-V, ${pf.toFixed(2)} PF on ${input.phaseVoltage}V 3-phase) look within typical limits—confirm with a 7–30 day calibrated PEL 103 recording if commissioning sensitive medical/CNC/EV gear or validating utility compliance.`;
  }

  return {
    apparentKva,
    wastedKva,
    reactiveKvar,
    pfStatus,
    estMonthlyPfPenaltyLow,
    estMonthlyPfPenaltyHigh,
    ieee519Status,
    recommendedDays: symptomInfo.days,
    severity,
    verdict,
    summary,
    likelyCulprits: FACILITY_CULPRITS[input.facility],
    pel103Checks: symptomInfo.checks,
    utilityNote: UTILITY_PF_NOTES[input.utility],
  };
}
