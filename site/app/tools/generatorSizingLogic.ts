export type PelUtility = 'ladwp' | 'sce' | 'sdge' | 'pge' | 'smud';
export type PelUseCase = 'generator' | 'peak-shaving' | 'bill-audit' | 'cre-diligence';

export interface GeneratorSizingInput {
  utility: PelUtility;
  useCase: PelUseCase;
  peakKw: number;
  powerFactor: number;
  largestMotorHp: number;
  demandChargePerKw: number;
}

export interface GeneratorSizingResult {
  runningKva: number;
  nec702DesignKw: number;
  motorStartKvaAllowance: number;
  recommendedGenKw: number;
  recommendedGenKva: number;
  annualDemandChargeCost: number;
  estShavingSavingsLow: number;
  estShavingSavingsHigh: number;
  recommendedDays: string;
  recommendedChannels: string;
  verdict: string;
  summary: string;
  deliverables: string[];
  utilityContext: string;
}

const STANDARD_GEN_SIZES_KW = [
  20, 25, 30, 35, 45, 60, 80, 100, 125, 150, 175, 200, 250, 300, 350, 400, 500, 600, 750, 800, 1000, 1250, 1500, 2000,
];

const UTILITY_DEMAND_NOTES: Record<PelUtility, string> = {
  ladwp:
    'LADWP commercial schedules (A-2 / A-3) bill monthly peak 15-minute demand charges across high-peak and low-peak windows—a single 15-minute spike sets your demand charge for the whole billing cycle.',
  sce:
    'SCE TOU-GS-2, TOU-GS-3 and TOU-8 commercial tariffs stack facilities-related demand ($/kW) plus summer on-peak time-related demand charges, making 15-minute PEL 103 load profiling essential for BESS ROI.',
  sdge:
    'SDG&E AL-TOU / DG-R commercial rates carry some of California’s highest monthly peak demand charges—meaning shaving even 15%–25% of a 15-minute peak pays back fast.',
  pge:
    'PG&E B-19 / B-20 commercial tariffs assess maximum demand plus peak-period demand charges, and solar/BESS developers rely on true 15-minute sub-panel logging when NEM 3.0/NBT meters mask real load.',
  smud:
    'SMUD commercial demand rates combine site infrastructure and summer super-peak demand charges—measured 14–30 day PEL 103 logging verifies exact generator and battery dispatch sizing.',
};

function nextStandardGenKw(targetKw: number): number {
  for (const sz of STANDARD_GEN_SIZES_KW) {
    if (sz >= targetKw) return sz;
  }
  return Math.ceil(targetKw / 250) * 250;
}

export function evaluateGeneratorAndDemand(input: GeneratorSizingInput): GeneratorSizingResult | null {
  if (!Number.isFinite(input.peakKw) || input.peakKw <= 0 || input.peakKw > 20000) return null;
  if (!Number.isFinite(input.powerFactor) || input.powerFactor < 0.5 || input.powerFactor > 1.0) return null;
  if (!Number.isFinite(input.largestMotorHp) || input.largestMotorHp < 0 || input.largestMotorHp > 2000) return null;
  if (!Number.isFinite(input.demandChargePerKw) || input.demandChargePerKw < 0 || input.demandChargePerKw > 200) return null;

  const runningKva = input.peakKw / input.powerFactor;
  // NEC 702 / commercial standby rule-of-thumb: 1.25x verified peak + conservative starting allowance for largest motor/chiller
  const nec702DesignKw = input.peakKw * 1.25;
  const motorStartKvaAllowance = input.largestMotorHp > 0 ? input.largestMotorHp * 2.2 : 0;
  const requiredKva = Math.max(nec702DesignKw / 0.8, runningKva + motorStartKvaAllowance * 0.45);
  const recommendedGenKw = nextStandardGenKw(Math.max(nec702DesignKw, requiredKva * 0.8));
  const recommendedGenKva = Math.round(recommendedGenKw / 0.8);

  const annualDemandChargeCost = Math.round(input.peakKw * input.demandChargePerKw * 12);
  const estShavingSavingsLow = Math.round(annualDemandChargeCost * 0.15);
  const estShavingSavingsHigh = Math.round(annualDemandChargeCost * 0.25);

  let recommendedDays: string;
  let recommendedChannels: string;
  let verdict: string;
  let summary: string;
  let deliverables: string[];

  if (input.useCase === 'generator') {
    recommendedDays = '14–30 days continuous (1-min & 15-min intervals)';
    recommendedChannels = 'Main service + largest chiller / elevator / critical-loads feeder';
    verdict = `Estimated standby generator class: ~${recommendedGenKw} kW (${recommendedGenKva} kVA)`;
    summary = `Based on ${input.peakKw.toFixed(0)} kW peak demand (${input.powerFactor.toFixed(2)} PF) and ${input.largestMotorHp} HP largest motor, nameplate guesswork often oversizes generators by 30%–100%. Verify actual 14–30 day peak kW, kVA and starting surge with a calibrated PEL 103 study before purchasing switchgear or a genset.`;
    deliverables = [
      'NEC 702 measured peak kW, kVA & power factor profile across every operating shift.',
      'Step-load starting surge & phase-imbalance capture so generators do not stall on chiller/A/C startup.',
      'Clean 15-minute CSV & PDF sizing summary ready for your generator dealer or electrical PE.',
    ];
  } else if (input.useCase === 'peak-shaving') {
    recommendedDays = '14–30 days continuous across TOU peak hours';
    recommendedChannels = 'Main service + solar/BESS or heavy process subpanel';
    verdict = `~$${estShavingSavingsLow.toLocaleString()}–$${estShavingSavingsHigh.toLocaleString()}/yr potential demand-shaving opportunity`;
    summary = `At ${input.peakKw.toFixed(0)} kW and $${input.demandChargePerKw.toFixed(0)}/kW/mo, your facility pays ~$${annualDemandChargeCost.toLocaleString()}/yr in demand charges alone. A 14–30 day calibrated PEL 103 study isolates exact 15-minute spike duration so solar/BESS developers right-size battery kW & kWh.`;
    deliverables = [
      'Timestamped 15-minute kW & kVA load shape showing exact TOU peak duration (15 min vs. 4 hr spikes).',
      'True behind-the-meter building demand independent of existing solar PV export.',
      'Direct CSV export formatted for BESS financial modeling and NEC 220.87 permit submittals.',
    ];
  } else if (input.useCase === 'bill-audit') {
    recommendedDays = '14–30 days synchronized across main & tenant feeders';
    recommendedChannels = 'Main distribution + 1 to 3 disputed tenant or equipment feeders';
    verdict = 'Multi-feeder PEL 103 cost-allocation & bill-spike audit recommended';
    summary = `Master-metered utility bills cannot prove which tenant, kitchen line or stuck HVAC compressor is driving peak charges (~$${annualDemandChargeCost.toLocaleString()}/yr demand exposure). Synchronized 14–30 day PEL 103 logging delivers indisputable kWh & peak kW cost-split data.`;
    deliverables = [
      'Exact kWh consumption and coincident 15-minute peak kW share per monitored tenant feeder.',
      'Overnight & weekend baseload trace catching stuck compressors, heaters or rogue lighting schedules.',
      'Independent licensed California C-10 CSV/PDF audit package for lease reconciliation or utility disputes.',
    ];
  } else {
    recommendedDays = '7–30 days continuous during normal occupancy';
    recommendedChannels = 'Main switchboard + primary tenant/HVAC/EV feeders';
    verdict = 'CRE pre-purchase / pre-lease electrical due diligence study recommended';
    summary = `Before closing on a commercial property or signing a heavy-power lease (${input.peakKw.toFixed(0)} kW operating load), a 7–30 day PEL 103 due-diligence study proves real switchboard headroom, phase balance and H1–H50 harmonic health—preventing surprise $100K–$250K switchgear capex.`;
    deliverables = [
      'Verified NEC 220.87 spare switchboard amperage and headroom margin for future tenants or EV charging.',
      'Phase-by-phase L1/L2/L3 balance, neutral load and IEEE 519 H1–H50 harmonic health screening.',
      'Executive PDF + raw CSV deliverable packaged for buyers, lenders, CRE brokers and PCA consultants.',
    ];
  }

  return {
    runningKva,
    nec702DesignKw,
    motorStartKvaAllowance,
    recommendedGenKw,
    recommendedGenKva,
    annualDemandChargeCost,
    estShavingSavingsLow,
    estShavingSavingsHigh,
    recommendedDays,
    recommendedChannels,
    verdict,
    summary,
    deliverables,
    utilityContext: UTILITY_DEMAND_NOTES[input.utility],
  };
}
